import { birthdayThemes } from "../../assets/birthday-themes.mjs";
import { challengeAgeUnits } from "../../assets/challenge-age.mjs";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
const uuid = /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i;
const maxPhotoLength = 240_000;
const maxRequestLength = maxPhotoLength + 8192;
const cardThemes = birthdayThemes.map(theme => theme.id);
const ownerPattern = /^[\da-f]{64}$/i;

class InputError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function json(value, status = 200) {
  return Response.json(value, { status, headers });
}

function cleanText(value, max, label, required = false) {
  const clean = typeof value === "string" ? value.trim() : "";
  if ((required && !clean) || clean.length > max) throw new InputError(`Enter a valid ${label}.`);
  return clean;
}

function choice(value, choices, label) {
  if (!choices.includes(value)) throw new InputError(`Choose a valid ${label}.`);
  return value;
}

function weight(value, max, required = true) {
  if (!required && (value === null || value === undefined || value === "")) return null;
  const n = typeof value === "string" && /^\d+(?:\.\d)?$/.test(value.trim()) ? Number(value) : NaN;
  if (!Number.isFinite(n) || n < 0.1 || n > max) {
    throw new InputError(`Enter a weight between 0.1 and ${max}, with up to one decimal place.`);
  }
  return Math.round(n * 10);
}

function challengeAge(value, unit) {
  if (value === "" || value === undefined) return [null, null, null];
  const ageUnit = choice(unit ?? "weeks", Object.keys(challengeAgeUnits), "age unit");
  const format = ageUnit === "years" ? /^(?:\d+(?:\.\d{1,2})?|\.\d{1,2})$/ : /^\d+$/;
  const { max, step, weeks } = challengeAgeUnits[ageUnit];
  const age = Number(value);
  if ((typeof value !== "number" && typeof value !== "string") || !format.test(String(value)) || age < step || age > max) {
    throw new InputError(ageUnit === "years"
      ? `Enter an age from ${step} to ${max} years, with up to two decimal places.`
      : `Enter a whole-number age from ${step} to ${max} ${ageUnit}.`);
  }
  return [Math.max(1, Math.round(age * weeks)), age, ageUnit];
}

function validDate(value) {
  const date = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(value) : null;
  if (!date || !Number.isFinite(+date) || date.toISOString().slice(0, 10) !== value) {
    throw new InputError("Choose a valid celebration date.");
  }
  return value;
}

function localDate(timeZone) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts();
  const date = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${date.year}-${date.month}-${date.day}`;
}

function validZone(value) {
  const zone = cleanText(value, 64, "time zone", true);
  try {
    localDate(zone);
  } catch {
    throw new InputError("Choose a valid time zone.");
  }
  return zone;
}

async function hash(value) {
  const data = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(data), n => n.toString(16).padStart(2, "0")).join("");
}

async function readBody(request) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    throw new InputError("Open the page on PawSmartMate to submit.", 403);
  }
  if (!request.headers.get("Content-Type")?.startsWith("application/json")) {
    throw new InputError("Send the form as JSON.", 415);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new InputError("The form is empty.");
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxRequestLength) {
      await reader.cancel();
      throw new InputError("The form is too large.", 413);
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    const data = JSON.parse(text + decoder.decode());
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error();
    return data;
  } catch {
    throw new InputError("The form could not be read.");
  }
}

async function loadBoard(db, id) {
  if (typeof id !== "string" || !uuid.test(id)) throw new InputError("This invitation link is invalid.", 404);
  const board = await db.prepare(`SELECT id, owner_hash, kind, pet_name, species, occasion, occasion_date,
    time_zone, unit, breed, age_weeks, age_value, age_unit, current_weight, actual_weight, card_theme, share_code,
    CASE WHEN card_photo IS NOT NULL THEN photo_version END AS photo_version
    FROM pet_boards WHERE id = ?`).bind(id).first();
  if (!board) throw new InputError("This board could not be found. Ask the host for a fresh link.", 404);
  return board;
}

function cardPhoto(value) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string" || value.length > maxPhotoLength || value.length % 4 !== 0 ||
      !/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value)) {
    throw new InputError("Choose a valid photo and try again.");
  }
  return value;
}

async function servePhoto(db, id) {
  if (typeof id !== "string" || !uuid.test(id)) return new Response(null, { status: 404, headers });
  const photo = await db.prepare(
    "SELECT card_photo FROM pet_boards WHERE id = ? AND kind = 'birthday'"
  ).bind(id).first("card_photo");
  if (!photo) return new Response(null, { status: 404, headers });
  const decoded = atob(photo);
  const bytes = new Uint8Array(decoded.length);
  for (let i = 0; i < decoded.length; i++) bytes[i] = decoded.charCodeAt(i);
  return new Response(bytes, {
    headers: { ...headers, "Content-Type": "image/jpeg", "X-Content-Type-Options": "nosniff" },
  });
}

async function ownerAccess(request, board) {
  const token = request.headers.get("Authorization")?.replace(/^Bearer /, "");
  return !!token && ownerPattern.test(token) && (await hash(token)) === board.owner_hash;
}

async function getShareCode(db, board) {
  if (board.share_code) return board.share_code;

  for (let attempt = 0; attempt < 3; attempt++) {
    // Ten base64url characters carry 60 random bits.
    const random = crypto.getRandomValues(new Uint8Array(8));
    const candidate = btoa(String.fromCharCode(...random)).replaceAll("+", "-").replaceAll("/", "_").slice(0, 10);
    const assigned = await db.prepare(`UPDATE OR IGNORE pet_boards SET share_code = ?
      WHERE id = ? AND share_code IS NULL RETURNING share_code`).bind(candidate, board.id).first("share_code");
    if (assigned) return assigned;

    const existing = await db.prepare("SELECT share_code FROM pet_boards WHERE id = ?").bind(board.id).first();
    if (!existing) throw new InputError("This board could not be found. Ask the host for a fresh link.", 404);
    if (existing.share_code) return existing.share_code;
  }
  throw new InputError("The short link could not be created. Please try again.", 503);
}

async function buildResponse(db, board, owner, guestKey) {
  const birthday = board.kind === "birthday";
  const open = birthday ? localDate(board.time_zone) >= board.occasion_date : board.actual_weight !== null;
  const status = await db.prepare(
    "SELECT COUNT(*) AS total, COALESCE(MAX(guest_key = ?), 0) AS submitted FROM pet_board_entries WHERE board_id = ?"
  ).bind(guestKey ?? "", board.id).first();
  let entries = [];
  if (open || owner) {
    const { results } = await db.prepare(
      "SELECT id, guest_name AS name, message, guess_weight AS guess FROM pet_board_entries WHERE board_id = ? ORDER BY id"
    ).bind(board.id).all();
    entries = results;
  }
  if (!birthday && open) {
    entries = entries.map(entry => ({ ...entry, difference: Math.abs(entry.guess - board.actual_weight) }));
    entries.sort((a, b) => a.difference - b.difference || a.id - b.id);
    let rank = 0;
    entries.forEach((entry, index) => {
      if (index === 0 || entry.difference !== entries[index - 1].difference) rank = index + 1;
      entry.rank = rank;
    });
  }
  return {
    id: board.id, shareCode: await getShareCode(db, board), kind: board.kind, name: board.pet_name, owner, open, entries,
    count: status.total, submitted: !!status.submitted, species: board.species,
    occasion: board.occasion, date: board.occasion_date, unit: board.unit, breed: board.breed,
    age: board.age_weeks, ageValue: board.age_value, ageUnit: board.age_unit,
    currentWeight: board.current_weight, actualWeight: board.actual_weight,
    theme: board.card_theme, photoVersion: board.photo_version,
  };
}

async function createBoard(db, body) {
  if (typeof body.id !== "string" || !uuid.test(body.id) ||
      typeof body.ownerKey !== "string" || !ownerPattern.test(body.ownerKey)) {
    throw new InputError("Reload the page and try again.");
  }
  const ownerHash = await hash(body.ownerKey);
  const kind = choice(body.kind, ["birthday", "weight"], "board type");
  const name = cleanText(body.name, 40, "pet name", true);
  let fields;
  if (kind === "birthday") {
    fields = [
      choice(body.species, ["dog", "cat", "other"], "pet"),
      choice(body.occasion, ["birthday", "gotcha"], "celebration"),
      validDate(body.date), validZone(body.zone), null, null, null, null, null, null,
    ];
  } else {
    const unit = choice(body.unit, ["lb", "kg"], "unit");
    fields = [null, null, null, null, unit, cleanText(body.breed, 60, "breed"), ...challengeAge(body.age, body.ageUnit),
      weight(body.currentWeight, unit === "lb" ? 400 : 180, false)];
  }
  const isBirthday = kind === "birthday";
  const theme = isBirthday && body.theme !== undefined ? choice(body.theme, cardThemes, "design") : null;
  const photo = isBirthday ? cardPhoto(body.photo) : null;
  await db.prepare(`INSERT INTO pet_boards
    (id, owner_hash, kind, pet_name, species, occasion, occasion_date, time_zone, unit, breed, age_weeks, age_value, age_unit,
     current_weight, card_theme, card_photo, photo_version)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING`)
    .bind(body.id, ownerHash, kind, name, ...fields, theme, photo, photo ? 1 : 0).run();
  const board = await loadBoard(db, body.id);
  if (board.owner_hash !== ownerHash) throw new InputError("Reset the form and try again.", 409);
  return json(await buildResponse(db, board, true), 201);
}

async function contribute(db, board, body) {
  if (typeof body.guest !== "string" || !uuid.test(body.guest)) throw new InputError("Reload the page and try again.");
  const guestName = cleanText(body.name, 40, "display name", true);
  const birthday = board.kind === "birthday";
  const message = birthday ? cleanText(body.message, 240, "wish", true) : null;
  const guess = birthday ? null : weight(body.weight, board.unit === "lb" ? 400 : 180);
  const result = await db.prepare(`
    INSERT INTO pet_board_entries (board_id, guest_key, guest_name, message, guess_weight)
    SELECT id, ?, ?, ?, ? FROM pet_boards
    WHERE id = ? AND actual_weight IS NULL
      AND (SELECT COUNT(*) FROM pet_board_entries WHERE board_id = ?) < 100
    ON CONFLICT (board_id, guest_key) DO NOTHING
  `).bind(body.guest, guestName, message, guess, board.id, board.id).run();
  if (!result.meta.changes) {
    const existing = await db.prepare(
      "SELECT 1 FROM pet_board_entries WHERE board_id = ? AND guest_key = ?"
    ).bind(board.id, body.guest).first();
    if (!existing) throw new InputError("This board is full or closed for new entries.", 409);
  }
  return loadBoard(db, board.id);
}

async function mutate(db, board, owner, body) {
  if (body.action === "contribute") return contribute(db, board, body);
  if (!owner) throw new InputError("Open the private host link to make changes.", 403);

  if (body.action === "design" && board.kind === "birthday") {
    const theme = choice(body.theme, cardThemes, "design");
    if (body.photo === undefined) {
      await db.prepare("UPDATE pet_boards SET card_theme = ? WHERE id = ?").bind(theme, board.id).run();
    } else {
      await db.prepare(`UPDATE pet_boards SET card_theme = ?, card_photo = ?, photo_version = photo_version + 1
        WHERE id = ?`).bind(theme, cardPhoto(body.photo), board.id).run();
    }
    return loadBoard(db, board.id);
  }
  if (body.action === "reveal" && board.kind === "weight") {
    const actual = weight(body.weight, board.unit === "lb" ? 400 : 180);
    const result = await db.prepare(
      "UPDATE pet_boards SET actual_weight = ? WHERE id = ? AND actual_weight IS NULL"
    ).bind(actual, board.id).run();
    const updated = await loadBoard(db, board.id);
    if (!result.meta.changes && updated.actual_weight !== actual) {
      throw new InputError("The final result has already been posted.", 409);
    }
    return updated;
  }
  if (body.action === "remove" && Number.isSafeInteger(body.entry) && body.entry > 0) {
    await db.prepare("DELETE FROM pet_board_entries WHERE board_id = ? AND id = ?")
      .bind(board.id, body.entry).run();
    return board;
  }
  if (body.action === "delete") {
    await db.prepare("DELETE FROM pet_boards WHERE id = ?").bind(board.id).run();
    return null;
  }
  throw new InputError("Choose a valid action.");
}

export async function onRequest({ request, env }) {
  try {
    const db = env.PET_BOARDS;
    if (!db) return json({ error: "Boards are temporarily unavailable. Please try again later." }, 503);
    const query = new URL(request.url).searchParams;
    const id = query.get("board");
    if (request.method === "GET") {
      if (query.has("photo")) return await servePhoto(db, id);
      const board = await loadBoard(db, id);
      const owner = await ownerAccess(request, board);
      const guest = request.headers.get("X-Guest-Key");
      return json(await buildResponse(db, board, owner, guest?.length === 36 ? guest : null));
    }
    if (request.method !== "POST") return json({ error: "This method is not supported." }, 405);
    const body = await readBody(request);
    if (body.action === "create") return await createBoard(db, body);
    const board = await loadBoard(db, id);
    const owner = await ownerAccess(request, board);
    const updated = await mutate(db, board, owner, body);
    return updated ? json(await buildResponse(db, updated, owner, body.guest)) : json({ deleted: true });
  } catch (error) {
    if (error instanceof InputError) return json({ error: error.message }, error.status);
    console.error("Pet board request failed", error.message);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}
