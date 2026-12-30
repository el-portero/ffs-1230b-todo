import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("health answers ok", async () => {
  const res = await worker.fetch(new Request("https://example.test/health"));
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "ok");
});

test("ping answers pong", async () => {
  const res = await worker.fetch(new Request("https://example.test/ping"));
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "pong");
});

test("unknown path answers 404", async () => {
  const res = await worker.fetch(new Request("https://example.test/nope"));
  assert.equal(res.status, 404);
});
