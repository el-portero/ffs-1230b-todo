// A Cloudflare Worker: a tiny todo API with an in-memory list (a real deployment would bind a D1 database).
export const todos = [];

// Keep in step with package.json's version.
const API_VERSION = "0.1.0";

function json(body) {
  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json" },
  });
}

function route(request) {
  const url = new URL(request.url);
  const { method } = request;

  if (method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: { allow: "GET, HEAD, OPTIONS" },
    });
  }

  if (url.pathname === "/health") {
    if (method === "HEAD") return new Response(null, { status: 200 });
    if (method === "GET") return new Response("ok");
  }
  if (method === "GET") {
    switch (url.pathname) {
      case "/version":
        return json({ version: API_VERSION });
      case "/ping":
        return new Response("pong");
      case "/time":
        return json({ now: new Date().toISOString() });
      case "/echo": {
        const msg = url.searchParams.get("msg");
        if (msg === null) return new Response("missing msg", { status: 400 });
        return new Response(msg);
      }
    }
  }
  return new Response("not found", { status: 404 });
}

export default {
  async fetch(request) {
    const response = route(request);
    response.headers.set("x-api-version", API_VERSION);
    return response;
  },
};
