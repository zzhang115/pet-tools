import { validateShareSummary } from "../../assets/dog-personality/share-format.mjs";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };

async function readSummary(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let byteLength = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      byteLength += value.byteLength;
      if (byteLength > 768) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    return validateShareSummary(JSON.parse(text + decoder.decode()));
  } catch {
    await reader.cancel().catch(() => {});
    return null;
  }
}

export async function onRequestPost({ request, env }) {
  const origin = new URL(request.url).origin;
  const contentType = request.headers.get("Content-Type")?.split(";")[0].trim();
  if (request.headers.get("Origin") !== origin || contentType !== "application/json") {
    return Response.json({ error: "Open the test on PawSmartMate to share it." }, { status: 400, headers });
  }
  const data = await readSummary(request);
  if (!data) return Response.json({ error: "This report could not be read." }, { status: 400, headers });
  const summary = JSON.stringify(data);

  for (let attempt = 0; attempt < 3; attempt++) {
    const random = crypto.getRandomValues(new Uint8Array(6));
    const candidate = btoa(String.fromCharCode(...random)).replaceAll("+", "-").replaceAll("/", "_");
    await env.PET_BOARDS.prepare("INSERT OR IGNORE INTO dog_personality_shares (code, summary) VALUES (?, ?)")
      .bind(candidate, summary).run();
    const code = await env.PET_BOARDS.prepare("SELECT code FROM dog_personality_shares WHERE summary = ?")
      .bind(summary).first("code");
    if (code) return Response.json({ path: "/s/" + code }, { headers });
  }
  return Response.json({ error: "A short link could not be created. Try again." }, { status: 503, headers });
}
