export function onRequestGet({ request }) {
  const country = request.cf?.country;
  const locale = country === "CA" ? "fr-CA" : country === "IN" ? "hi-IN" : null;

  return Response.json({ locale }, {
    headers: {
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
