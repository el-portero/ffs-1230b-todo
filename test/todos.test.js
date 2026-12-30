import test, { beforeEach } from "node:test";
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
const list = () => worker.fetch(new Request(`${base}/todos`));
const del = (id) => worker.fetch(new Request(`${base}/todos/${id}`, { method: "DELETE" }));

beforeEach(() => {
  todos.length = 0;
});

test("POST /todos creates a todo with the exact shape (AC-1)", async () => {
  const res = await post({ title: "buy milk" });
  assert.equal(res.status, 201);
  assert.match(res.headers.get("content-type"), /application\/json/);
  const body = await res.json();
  assert.equal(typeof body.id, "number");
  assert.deepEqual(body, { id: body.id, title: "buy milk", done: false });
  assert.equal(todos.length, 1);
});

test("GET /todos returns both todos in creation order (AC-2)", async () => {
  const a = await (await post({ title: "buy milk" })).json();
  const b = await (await post({ title: "walk dog" })).json();
  const res = await list();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), [a, b]);
});

test("GET /todos on an empty list returns an empty array", async () => {
  const res = await list();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), []);
});

test("DELETE /todos/:id removes an existing todo with 204 (AC-3)", async () => {
  const a = await (await post({ title: "buy milk" })).json();
  const b = await (await post({ title: "walk dog" })).json();
  const res = await del(a.id);
  assert.equal(res.status, 204);
  assert.equal(await res.text(), "");
  assert.deepEqual(await (await list()).json(), [b]);
});

test("DELETE /todos/:id returns 404 for unknown and non-numeric ids (AC-3)", async () => {
  const a = await (await post({ title: "buy milk" })).json();
  assert.equal((await del(a.id + 1000)).status, 404);
  assert.equal((await del("abc")).status, 404);
  assert.equal(todos.length, 1);
  assert.equal((await del(a.id)).status, 204);
  assert.equal((await del(a.id)).status, 404);
});

test("ids are not reused after a delete", async () => {
  const a = await (await post({ title: "one" })).json();
  await del(a.id);
  const b = await (await post({ title: "two" })).json();
  assert.notEqual(a.id, b.id);
});

test("POST /todos with a missing, empty or non-string title returns 400 and adds nothing (AC-4)", async () => {
  for (const body of [{}, { title: "" }, { title: 5 }, { title: null }, { title: ["x"] }, null]) {
    const res = await post(body);
    assert.equal(res.status, 400);
  }
  assert.equal(todos.length, 0);
});

test("POST /todos with invalid JSON returns 400 and adds nothing (AC-4)", async () => {
  const res = await post("not json");
  assert.equal(res.status, 400);
  assert.equal(todos.length, 0);
});

test("GET /health still returns 200 with body ok (AC-5)", async () => {
  const res = await worker.fetch(new Request(`${base}/health`));
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "ok");
});
