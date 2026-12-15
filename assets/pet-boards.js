import { challengeAgeUnits } from "./challenge-age.mjs";

(() => {
  const byId = id => document.getElementById(id);
  const kind = document.body.dataset.boardKind;
  const birthday = kind === "birthday";
  const card = window.pawBirthdayCard;
  const createForm = byId("create-form");
  const guestForm = byId("guest-form");
  const revealForm = byId("reveal-form");
  const invitation = byId("invitation");
  const originalTitle = document.title;
  const pageQuery = new URLSearchParams(location.search);
  const pagePath = new URL(document.querySelector('link[rel="canonical"]').href).pathname;
  const state = {
    id: document.body.dataset.boardId || pageQuery.get("board"),
    shareCode: document.body.dataset.shareCode,
    ownerKey: readOwnerKey(),
    guest: null,
    board: null,
    draft: null,
  };
  let statusTimer;

  function storage(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch {
      return null;
    }
  }

  function guestKey() {
    if (!state.guest) {
      const key = `paw-board-entry-${state.id}`;
      state.guest = storage(key) || crypto.randomUUID();
      storage(key, state.guest);
    }
    return state.guest;
  }

  function shortOwnerKey(key) {
    if (/[A-F]/.test(key)) return `host=${key}`;
    const bytes = key.match(/.{2}/g).map(pair => parseInt(pair, 16));
    return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  }

  function readOwnerKey() {
    const fragment = location.hash.slice(1);
    const legacy = new URLSearchParams(fragment).get("host");
    if (legacy && /^[a-f0-9]{64}$/i.test(legacy)) return legacy;
    if (!/^[A-Za-z0-9_-]{43}$/.test(fragment)) return null;
    const bytes = atob(fragment.replaceAll("-", "+").replaceAll("_", "/"));
    return Array.from(bytes, byte => byte.charCodeAt(0).toString(16).padStart(2, "0")).join("");
  }

  function boardUrl(owner = false) {
    const url = new URL(`/c/${state.shareCode}`, location.origin);
    if (owner) url.hash = shortOwnerKey(state.ownerKey);
    return url.href;
  }

  function rememberShortLink(board) {
    state.shareCode = board.shareCode;
    const url = boardUrl(board.owner);
    history.replaceState(null, "", url);
    if (board.owner) storage(`paw-board-recent-${kind}`, url);
  }

  function showStatus(message, error = false) {
    const status = byId("board-status");
    clearTimeout(statusTimer);
    status.hidden = false;
    status.toggleAttribute("data-error", error);
    status.textContent = message;
    if (!error) statusTimer = setTimeout(() => { status.hidden = true; }, 4200);
  }

  async function api(body = null) {
    const url = new URL("/api/pet-boards", location.origin);
    if (state.id) url.searchParams.set("board", state.id);
    const headers = {};
    if (state.ownerKey) headers.Authorization = `Bearer ${state.ownerKey}`;
    if (state.id && !body) headers["X-Guest-Key"] = guestKey();
    if (body) headers["Content-Type"] = "application/json";
    const response = await fetch(url, {
      method: body ? "POST" : "GET",
      headers,
      body: body ? JSON.stringify(body) : undefined,
      credentials: "omit",
      cache: "no-store",
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "Try again in a moment.");
    return payload;
  }

  async function during(control, fn) {
    control.disabled = true;
    try {
      await fn();
    } catch (error) {
      showStatus(error.message === "Failed to fetch" ? "The connection was interrupted. Try again." : error.message, true);
    } finally {
      control.disabled = false;
    }
  }

  function text(tag, value) {
    const element = document.createElement(tag);
    element.textContent = value;
    return element;
  }

  function prettyWeight(tenths) {
    return `${new Intl.NumberFormat("en", { maximumFractionDigits: 1 }).format(tenths / 10)} ${state.board.unit}`;
  }

  function prettyAge(board) {
    const value = board.ageValue ?? board.age;
    if (!value) return null;
    const unit = board.ageUnit ?? "weeks";
    const label = value === 1 ? unit.slice(0, -1) : unit;
    return `${new Intl.NumberFormat("en").format(value)} ${label} old`;
  }

  function patternDate(value) {
    return new Intl.DateTimeFormat("en", {
      dateStyle: "long", timeZone: "UTC",
    }).format(new Date(`${value}T00:00:00Z`));
  }

  function entryWord(count) {
    return birthday ? (count === 1 ? "wish" : "wishes") : (count === 1 ? "guess" : "guesses");
  }

  function renderEntry(entry) {
    const item = document.createElement("li");
    const title = entry.rank ? `#${entry.rank} · ${entry.name}` : entry.name;
    item.append(text("strong", title));
    if (entry.rank === 1) item.toggleAttribute("data-winner", true);
    const detail = birthday ? entry.message : prettyWeight(entry.guess);
    item.append(text("p", entry.rank ? `${detail} · ${entry.difference ? `${prettyWeight(entry.difference)} away` : "Exact match"}` : detail));
    if (state.board.owner) {
      const remove = text("button", "Remove");
      remove.className = "board-text-link";
      remove.type = "button";
      remove.setAttribute("aria-label", `Remove entry by ${entry.name}`);
      remove.addEventListener("click", () => during(remove, async () => {
        if (!confirm("Remove this entry?")) return;
        render(await api({ action: "remove", entry: entry.id }));
      }));
      item.append(remove);
    }
    return item;
  }

  function render(board, focus = false) {
    state.board = board;
    const celebration = board.occasion === "gotcha" ? "Gotcha Day" : "Birthday";
    const title = birthday ? `${board.name}’s ${celebration} Card`
      : board.open ? `${board.name}’s Weight Reveal` : `How big will ${board.name} get?`;
    const isNew = invitation.hidden;
    const heading = byId("board-title");
    heading.textContent = title;
    byId("board-context").before(heading);
    document.title = `${title} | PawSmartMate`;
    document.documentElement.dataset.invitation = "";
    invitation.hidden = false;
    const count = `${board.count} ${entryWord(board.count)}`;
    byId("board-context").textContent = birthday
      ? (board.open ? `${count} for ${board.name}` : `Opens ${patternDate(board.date)} · ${count} so far`)
      : (board.open ? `Measured adult weight: ${prettyWeight(board.actualWeight)}` : `${count} so far · Results open when the host weighs ${board.name}`);

    const clues = [board.breed, prettyAge(board),
      board.currentWeight !== null && `${prettyWeight(board.currentWeight)} at the start`].filter(Boolean);
    byId("board-clues").replaceChildren(...clues.map(clue => text("li", clue)));
    byId("board-clues").hidden = !clues.length;

    const submitted = byId("submission-status");
    submitted.hidden = !board.submitted || (!birthday && board.open);
    if (board.submitted) submitted.textContent = birthday
      ? "Your wish is on the card."
      : "Your guess is in. Reopen this link for the results.";

    guestForm.hidden = board.owner || board.submitted || board.count >= 100 || (!birthday && board.open);
    byId("board-content").hidden = !board.open && !board.owner;
    byId("entries-title").textContent = birthday
      ? (board.owner && !board.open ? "Wishes so far" : `${celebration} wishes`)
      : (board.open ? "Closest guesses" : "Guesses so far");
    byId("entries-list").replaceChildren(...board.entries.map(renderEntry));
    const empty = byId("empty-board");
    empty.textContent = birthday ? "The first wish will appear here." : "The first guess will appear here.";
    empty.hidden = !!board.entries.length;

    byId("share-panel").hidden = !board.owner && !board.submitted && !board.open;
    byId("host-details").hidden = !board.owner;
    byId("delete-board").hidden = !board.owner;
    if (revealForm) revealForm.hidden = !board.owner || board.open;
    if (!birthday) {
      for (const element of document.querySelectorAll("[data-unit]")) element.textContent = board.unit;
      for (const form of [guestForm, revealForm]) form.elements.weight.max = board.unit === "lb" ? "400" : "180";
    }
    const share = byId("share-board");
    share.hidden = !navigator.share;
    byId("invite-link").value = boardUrl();
    if (board.owner) byId("owner-link").value = boardUrl(true);
    card?.render(board);
    if (focus && isNew) byId("board-title").focus();
  }

  async function copyLink(id, message) {
    const field = byId(id);
    try {
      await navigator.clipboard.writeText(field.value);
      showStatus(message);
    } catch {
      field.hidden = false;
      field.focus();
      field.select();
      showStatus("Select and copy the link.");
    }
  }

  function fields(form) {
    const { breedOther, ...data } = Object.fromEntries(new FormData(form));
    if (data.breed === "__other__") data.breed = breedOther;
    return data;
  }

  function createOwnerKey() {
    return Array.from(crypto.getRandomValues(new Uint8Array(32)), v => v.toString(16).padStart(2, "0")).join("");
  }

  createForm.addEventListener("submit", event => {
    event.preventDefault();
    during(event.submitter, async () => {
      state.draft ??= { id: crypto.randomUUID(), ownerKey: createOwnerKey() };
      const design = card ? await card.createFields() : {};
      const board = await api({
        ...fields(createForm), ...design, ...state.draft, kind, action: "create",
        zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      });
      state.id = board.id;
      state.ownerKey = state.draft.ownerKey;
      rememberShortLink(board);
      render(board, true);
      if (!card) byId("share-panel").scrollIntoView({ block: "nearest" });
    });
  });

  guestForm.addEventListener("submit", event => {
    event.preventDefault();
    during(event.submitter, async () => {
      render(await api({ ...fields(guestForm), action: "contribute", guest: guestKey() }));
      showStatus(birthday ? "Wish added." : "Guess submitted.");
    });
  });

  revealForm?.addEventListener("submit", event => {
    event.preventDefault();
    during(event.submitter, async () => {
      if (!confirm("Publish the result and close guessing?")) return;
      render(await api({ ...fields(revealForm), action: "reveal" }));
      byId("board-content").scrollIntoView({ block: "nearest" });
    });
  });

  byId("share-board").addEventListener("click", () => {
    navigator.share({ title: document.title, url: boardUrl() }).catch(error => {
      if (error.name !== "AbortError") copyLink("invite-link", "Invite link copied.");
    });
  });
  byId("copy-board").addEventListener("click", () => copyLink("invite-link", "Invite link copied."));
  byId("copy-owner").addEventListener("click", () => copyLink("owner-link", "Private host link copied."));
  byId("delete-board").addEventListener("click", event => during(event.currentTarget, async () => {
    if (!confirm("Delete this board and all its entries?")) return;
    await api({ action: "delete" });
    if (storage(`paw-board-recent-${kind}`) === boardUrl(true)) storage(`paw-board-recent-${kind}`, "");
    location.replace(pagePath);
  }));

  function setupCreator() {
    const recent = storage(`paw-board-recent-${kind}`);
    if (recent) {
      byId("recent-board").href = recent;
      byId("recent-board").hidden = false;
    }
    if (birthday) {
      card?.paintDraft();
      return;
    }
    const { age, ageUnit, breed, breedOther, currentWeight, unit } = createForm.elements;
    function updateAgeBounds() {
      const { max, step, example } = challengeAgeUnits[ageUnit.value];
      age.min = step;
      age.max = max;
      age.step = step;
      age.inputMode = step === 1 ? "numeric" : "decimal";
      age.placeholder = `e.g. ${example}`;
    }
    if (pageQuery.has("age")) {
      const requestedUnit = pageQuery.get("ageUnit");
      ageUnit.value = Object.hasOwn(challengeAgeUnits, requestedUnit) ? requestedUnit : "weeks";
      age.value = pageQuery.get("age");
    }
    ageUnit.addEventListener("change", updateAgeBounds);
    updateAgeBounds();

    function updateCustomBreed() {
      const custom = breed.value === "__other__";
      byId("custom-breed").hidden = !custom;
      breedOther.disabled = !custom;
      breedOther.required = custom;
    }
    const requestedBreed = pageQuery.get("breed");
    if (requestedBreed && requestedBreed !== "__other__") {
      breed.value = requestedBreed;
      if (!breed.value) {
        breed.value = "__other__";
        breedOther.value = requestedBreed.slice(0, 60);
      }
    }
    updateCustomBreed();
    breed.addEventListener("change", () => {
      updateCustomBreed();
      if (!breedOther.disabled) breedOther.focus();
    });

    if (pageQuery.has("currentWeight")) currentWeight.value = pageQuery.get("currentWeight");
    unit.addEventListener("change", () => {
      currentWeight.max = unit.value === "lb" ? "400" : "180";
    });
  }

  card?.start(async body => render(await api(body)), showStatus);

  if (state.id) {
    showStatus("Loading your board…");
    api().then(board => {
      state.shareCode = board.shareCode;
      if (board.kind !== kind) {
        location.replace(boardUrl(board.owner));
        return;
      }
      rememberShortLink(board);
      byId("board-status").hidden = true;
      render(board);
    }).catch(error => {
      document.title = originalTitle;
      document.documentElement.removeAttribute("data-invitation");
      state.id = null;
      state.ownerKey = null;
      history.replaceState(null, "", pagePath);
      setupCreator();
      showStatus(error.message, true);
    });
  } else {
    setupCreator();
  }
})();
