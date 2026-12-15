import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { unstable_dev } from "wrangler";

function meal() {
  return {
    schema: 1,
    id: "mam-1",
    tray: "metal",
    date: "2026-12-14T00:00:00Z",
    seats: [1, null, null, null],
    title: "Cơm nhà",
    message: "Mời cả nhà!",
    plates: [
      {
        key: "plate-1",
        dish: 1,
        radius: 0.275,
        rotation: 0.1,
        x: 0.0,
        z: 0.0,
        toppings: [{ kind: "chili", x: 0.1, z: -0.1 }],
      },
    ],
  };
}

let worker;

async function call(method, path, cookie = "", body = undefined, expected = 200) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await worker.fetch(path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get("set-cookie");
  const sessionCookie = setCookie ? setCookie.split(";")[0] : "";
  const data = await res.json();
  assert.equal(res.status, expected, `${method} ${path} returned ${res.status}: ${JSON.stringify(data)}`);
  return { cookie: sessionCookie, data, headers: res.headers };
}

before(async () => {
  worker = await unstable_dev("src/index.ts", {
    config: "wrangler.jsonc",
    experimental: { disableExperimentalWarning: true },
  });
});

after(async () => {
  if (worker) await worker.stop();
});

test("seeds and public endpoints", async () => {
  const catalog = await call("GET", "/api/catalog");
  assert.equal(catalog.data.length, 40);
  assert.equal(catalog.cookie, "");

  const presets = await call("GET", "/api/presets");
  assert.equal(presets.data.length, 9);

  const health = await call("GET", "/health");
  assert.deepEqual(health.data, { status: "ok" });

  const home = await worker.fetch("/");
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /<!doctype html>/i);
});

test("draft is versioned and scoped", async () => {
  const empty = await call("GET", "/api/draft");
  assert.deepEqual(empty.data, { meal: null, version: 0 });
  assert.match(empty.cookie, /^comviet_session=/);

  const draft = { meal: meal(), version: 0 };
  const saved = await call("PUT", "/api/draft", empty.cookie, draft, 200);
  assert.equal(saved.data.version, 1);

  const conflict = await call("PUT", "/api/draft", empty.cookie, draft, 409);
  assert.deepEqual(conflict.data, saved.data);

  const other = await call("GET", "/api/draft");
  assert.deepEqual(other.data, { meal: null, version: 0 });
});

test("completed meals persist and deduplicate retries", async () => {
  const saved = await call("POST", "/api/meals", "", meal(), 200);
  assert.deepEqual(saved.data, meal());

  const retry = meal();
  retry.title = "Edited";
  const duplicate = await call("POST", "/api/meals", saved.cookie, retry, 200);
  assert.deepEqual(duplicate.data, saved.data);

  const list = await call("GET", "/api/meals", saved.cookie);
  assert.deepEqual(list.data, [saved.data]);

  await call("GET", "/api/meals/mam-1", saved.cookie, undefined, 200);
  await call("GET", "/api/meals/mam-1", "", undefined, 404);
});

test("invalid state rejected before writing", async () => {
  const { cookie } = await call("GET", "/api/draft");

  const badCases = [
    (m) => { m.seats = [null]; },
    (m) => { m.plates[0].dish = 9999; },
    (m) => { m.plates[0].x = 1.0; },
    (m) => { m.plates[0].toppings[0].x = 1.2; },
    (m) => { m.message = "á".repeat(81); },
  ];

  for (const mutate of badCases) {
    const data = meal();
    mutate(data);
    await call("POST", "/api/meals", cookie, data, 422);
  }

  const list = await call("GET", "/api/meals", cookie);
  assert.deepEqual(list.data, []);
});
