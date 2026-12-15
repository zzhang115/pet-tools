const pages = new Set(["/pet-birthday-card/", "/dog-birthday-card/", "/cat-birthday-card/", "/puppy-weight-challenge/"]);

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (!pages.has(url.pathname) || !url.searchParams.has("board")) return next();
  const response = await next();
  if (!response.headers.get("Content-Type")?.includes("text/html")) return response;
  const privatePage = new Response(response.body, response);
  privatePage.headers.set("X-Robots-Tag", "noindex");
  privatePage.headers.set("Cache-Control", "private, no-store");
  return privatePage;
}
