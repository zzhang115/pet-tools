const privateHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex",
};

export async function onRequest({ request, env, params }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { ...privateHeaders, Allow: "GET, HEAD" } });
  }
  const code = params.code;
  const summary = typeof code === "string" && /^[A-Za-z0-9_-]{8}$/.test(code)
    ? await env.PET_BOARDS.prepare("SELECT summary FROM dog_personality_shares WHERE code = ?").bind(code).first("summary")
    : null;
  if (!summary) return new Response("This result link could not be found.", { status: 404, headers: privateHeaders });
  const asset = await env.ASSETS.fetch(new URL("/dog-personality-test/", request.url));
  const response = new Response(request.method === "HEAD" ? null : asset.body, asset);
  for (const [name, value] of Object.entries(privateHeaders)) response.headers.set(name, value);
  if (!asset.ok || request.method === "HEAD") return response;
  const reportUrl = new URL("/s/" + code, request.url).href;
  return new HTMLRewriter()
    .on("link[rel=canonical], script[data-personality-canonical]", { element(element) { element.remove(); } })
    .on("meta[property='og:url']", { element(element) { element.setAttribute("content", reportUrl); } })
    .on("meta[property='og:title']", { element(element) { element.setAttribute("content", "Dog Personality Report | PawSmartMate"); } })
    .on("head", {
      element(element) {
        const content = summary.replaceAll("<", "\\u003c");
        element.append('<script type="application/json" id="shared-result">' + content + '</script>', { html: true });
      },
    })
    .transform(response);
}
