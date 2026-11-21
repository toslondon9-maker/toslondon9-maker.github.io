import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("the optional 3-Day Word Audit is absent from the homepage", async () => {
  const rsc = await readFile("index.rsc", "utf8");
  assert.equal(rsc.includes("3-Day Word Audit"), false);
  assert.equal(rsc.includes("Optional: 3-Day Word Audit"), false);
});
