import test from "node:test";
import assert from "node:assert/strict";
import worker, { todos } from "../src/index.js";

const base = "https://example.test";
const post = (body) =>
  worker.fetch(
    new Request(`${base}/todos`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

test("health answers ok", async () => {
  const res = await worker.fetch(new Request(`${base}/health`));
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "ok");
});

test("POST /todos creates a todo", async () => {
  todos.length = 0;
  const res = await post({ title: "buy milk" });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(typeof body.id, "number");
  assert.equal(body.title, "buy milk");
  assert.equal(body.done, false);
});

test("GET /todos lists todos in creation order", async () => {
  todos.length = 0;
  const a = await (await post({ title: "buy milk" })).json();
  const b = await (await post({ title: "walk dog" })).json();
  const res = await worker.fetch(new Request(`${base}/todos`));
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), [a, b]);
});

test("DELETE /todos/:id removes a todo, unknown id is 404", async () => {
  todos.length = 0;
  const a = await (await post({ title: "buy milk" })).json();
  const del = await worker.fetch(new Request(`${base}/todos/${a.id}`, { method: "DELETE" }));
  assert.equal(del.status, 204);
  const list = await (await worker.fetch(new Request(`${base}/todos`))).json();
  assert.deepEqual(list, []);
  const again = await worker.fetch(new Request(`${base}/todos/${a.id}`, { method: "DELETE" }));
  assert.equal(again.status, 404);
});

test("POST /todos with an invalid title returns 400 and adds nothing", async () => {
  todos.length = 0;
  for (const body of [{}, { title: "" }, { title: 5 }, "not json"]) {
    const res = await post(body);
    assert.equal(res.status, 400);
  }
  assert.equal(todos.length, 0);
});

test("unknown paths return 404", async () => {
  const res = await worker.fetch(new Request(`${base}/nope`));
  assert.equal(res.status, 404);
});
