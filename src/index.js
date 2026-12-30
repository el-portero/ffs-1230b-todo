// A Cloudflare Worker: a tiny todo API with an in-memory list (a real deployment would bind a D1 database).
export const todos = [];

let nextId = 1;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    if (pathname === "/health") return new Response("ok");

    if (pathname === "/todos") {
      if (method === "GET") return json(todos);
      if (method === "POST") {
        let body;
        try {
          body = await request.json();
        } catch {
          return json({ error: "invalid JSON body" }, 400);
        }
        const title = body && body.title;
        if (typeof title !== "string" || title.length === 0) {
          return json({ error: "title must be a non-empty string" }, 400);
        }
        const todo = { id: nextId++, title, done: false };
        todos.push(todo);
        return json(todo, 201);
      }
    }

    const match = pathname.match(/^\/todos\/(\d+)$/);
    if (match && method === "DELETE") {
      const id = Number(match[1]);
      const index = todos.findIndex((t) => t.id === id);
      if (index === -1) return json({ error: "not found" }, 404);
      todos.splice(index, 1);
      return new Response(null, { status: 204 });
    }

    return new Response("not found", { status: 404 });
  },
};
