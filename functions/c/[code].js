const headers = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex",
};

function boardPage({ kind, species }) {
  if (kind === "weight") return "/puppy-weight-challenge/";
  if (species === "dog" || species === "cat") return `/${species}-birthday-card/`;
  return "/pet-birthday-card/";
}

export async function onRequest({ request, env, params }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { ...headers, Allow: "GET, HEAD" } });
  }
  const code = params.code;
  if (typeof code !== "string" || !/^[A-Za-z0-9_-]{10}$/.test(code)) {
    return new Response("This invitation link is invalid.", { status: 404, headers });
  }
  const board = await env.PET_BOARDS.prepare("SELECT id, kind, species FROM pet_boards WHERE share_code = ?")
    .bind(code).first();
  if (!board) return new Response("This board could not be found. Ask the host for a fresh link.", { status: 404, headers });

  const asset = await env.ASSETS.fetch(new URL(boardPage(board), request.url));
  const response = new Response(request.method === "HEAD" ? null : asset.body, asset);
  for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
  if (!asset.ok || request.method === "HEAD") return response;
  return new HTMLRewriter()
    .on("html", {
      element(element) { element.setAttribute("data-invitation", ""); },
    })
    .on("body", {
      element(element) {
        element.setAttribute("data-board-id", board.id);
        element.setAttribute("data-share-code", code);
      },
    })
    .transform(response);
}
