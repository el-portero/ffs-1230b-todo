import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

test("health answers ok", async () => {
  const res = await worker.fetch(new Request("https://example.test/health"));
  assert.equal(res.status, 200);
  assert.equal(await res.text(), "ok");
});
