// Tests for visits.js, the footer's visitor count: `npm test` (Node's built-in runner).
// The script runs against a fake page and a fake fetch, so nothing reaches the live counter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("./visits.js", import.meta.url), "utf8");
const API = "https://visits.apoorvdarshan.com/v1/abysm";
const today = () => new Date().toISOString().slice(0, 10);

// Runs visits.js once and resolves to the requests it sent, the footer line and the stored day.
async function load({ href = "https://abysm.apoorvdarshan.com/", day, blocked = false, reply = { visits: 1234 }, status = 200 } = {}) {
  const storage = new Map(day === undefined ? [] : [["visit-day", day]]);
  const requests = [];
  const out = { hidden: true, textContent: "", appendChild(node) { this.textContent += node.textContent; } };
  vm.runInNewContext(source, {
    location: new URL(href),
    localStorage: {
      getItem(key) { if (blocked) throw new Error("blocked"); return storage.get(key) ?? null; },
      setItem(key, value) { if (blocked) throw new Error("blocked"); storage.set(key, value); },
    },
    document: {
      getElementById: (id) => (id === "visitCount" ? out : null),
      createElement: () => ({ textContent: "" }),
      createTextNode: (text) => ({ textContent: text }),
    },
    fetch: async (url, init) => {
      requests.push(`${init.method} ${url}`);
      if (reply instanceof Error) throw reply;
      return { ok: status === 200, json: async () => reply };
    },
  });
  await new Promise((resolve) => setImmediate(resolve));
  return { requests, out, day: storage.get("visit-day") };
}

test("counts a browser's first visit of the day and shows the total", async () => {
  for (const day of [undefined, "2000-01-01"]) {
    const { requests, out, day: stored } = await load({ day });
    assert.deepEqual(requests, [`POST ${API}`]);
    assert.equal(out.textContent, "1,234 visitors");
    assert.equal(out.hidden, false);
    assert.equal(stored, today());
  }
});

test("only reads the total once this browser was counted today, or when storage is blocked", async () => {
  for (const options of [{ day: today() }, { blocked: true }]) {
    const { requests, out } = await load(options);
    assert.deepEqual(requests, [`GET ${API}`]);
    assert.equal(out.textContent, "1,234 visitors");
  }
});

test("says 1 visitor", async () => {
  assert.equal((await load({ reply: { visits: 1 } })).out.textContent, "1 visitor");
});

test("stays hidden and remembers nothing when the total can't be loaded", async () => {
  const failures = [
    { status: 404, reply: { error: "unknown site" } },
    { reply: new TypeError("Failed to fetch") },
    { reply: null },
    { reply: { visits: 0 } },
    { reply: { visits: "1234" } },
    { reply: { visits: Number.NaN } },
  ];
  for (const failure of failures) {
    const { out, day } = await load(failure);
    assert.equal(out.hidden, true);
    assert.equal(out.textContent, "");
    assert.equal(day, undefined);
  }
});

test("never calls the counter outside the deployed site", async () => {
  for (const href of ["http://abysm.apoorvdarshan.com/", "https://localhost:8787/", "https://127.0.0.1/", "https://[::1]/"]) {
    const { requests, out } = await load({ href });
    assert.deepEqual(requests, []);
    assert.equal(out.hidden, true);
  }
});
