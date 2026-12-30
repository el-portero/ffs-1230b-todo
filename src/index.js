// A Cloudflare Worker: a tiny todo API with an in-memory list (a real deployment would bind a D1 database).
export const todos = [];

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/health") return new Response("ok");
    if (url.pathname === "/ping") return new Response("pong");
    return new Response("not found", { status: 404 });
  },
};
