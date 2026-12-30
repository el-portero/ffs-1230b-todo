import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("health answers ok", async () => {
  const res = await worker.fetch(new Request("https://example.test/health"));
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "ok");
});

const get = (path, init) => worker.fetch(new Request(`https://example.test${path}`, init));

test("GET /version returns the version as JSON", async () => {
  const res = await get("/version");
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /application\/json/);
  assert.deepEqual(await res.json(), { version: "0.1.0" });
});

test("GET /ping answers pong", async () => {
  const res = await get("/ping");
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "pong");
});

test("GET /time returns an ISO 8601 UTC timestamp", async () => {
  const res = await get("/time");
  assert.equal(res.status, 200);
  const { now } = await res.json();
  assert.match(now, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/);
  assert.ok(Number.isFinite(Date.parse(now)));
});

test("GET /echo returns msg, or 400 without it", async () => {
  const ok = await get("/echo?msg=hello");
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), "hello");
  const bad = await get("/echo");
  assert.equal(bad.status, 400);
});

test("HEAD /health returns 200 with an empty body", async () => {
  const res = await get("/health", { method: "HEAD" });
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "");
});

test("unknown path returns 404 not found", async () => {
  const res = await get("/no-such-path");
  assert.equal(res.status, 404);
  assert.equal(await res.text(), "not found");
});

test("OPTIONS on any path returns 204 with allow header", async () => {
  for (const path of ["/", "/anything"]) {
    const res = await get(path, { method: "OPTIONS" });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get("allow"), "GET, HEAD, OPTIONS");
  }
});

test("every response carries x-api-version", async () => {
  const responses = [
    await get("/health"),
    await get("/version"),
    await get("/echo"),
    await get("/nope"),
    await get("/", { method: "OPTIONS" }),
  ];
  for (const res of responses) assert.equal(res.headers.get("x-api-version"), "0.1.0");
});
