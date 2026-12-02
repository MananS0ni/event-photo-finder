import { test } from "node:test";
import assert from "node:assert/strict";
import { apply, eventView, match, publicEvent, seed } from "./events.js";

test("sample event, face match, owner actions", () => {
  const s = seed();
  const ev = s.events[0];
  assert.equal(eventView(ev).stats.photos, 34);
  assert.equal(publicEvent(s, ev).event.photos, undefined); // guests never get face data

  // Bride's face from one photo finds her other photos, not the groom-only close-up
  const bride = ev.photos.find((p) => p.id === "12153933").faces[0].d;
  const found = match(ev, bride).map((p) => p.id);
  assert.equal(found[0], "12153933");
  assert.ok(found.length >= 15, `found ${found.length}`);
  assert.ok(!found.includes("12153943"));
  assert.deepEqual(match(ev, Array(128).fill(0.5)), []);

  const b = { name: "Sharma Sangeet", date: "2026-12-20" };
  assert.equal(apply(s, "create", b), null);
  assert.equal(b.event.slug, "sharma-sangeet");
  assert.equal(apply(s, "create", { name: "", date: "2026-12-20" }), "Event name is required");

  const face = { box: [1, 2, 3, 4], d: Array(128).fill(0.1) };
  assert.equal(apply(s, "photo", { eventId: b.event.id, photo: { id: "x1", w: 10, h: 10, faces: [face] } }), null);
  assert.equal(apply(s, "photo", { eventId: b.event.id, photo: { id: "x2", w: 10, h: 10, faces: [{ box: [1, 2, 3, 4], d: [1] }] } }), "Bad face data");
  assert.equal(match(b.event, face.d).length, 1);

  const r = { eventId: b.event.id };
  assert.equal(apply(s, "removeEvent", r), null);
  assert.deepEqual(r.removed, ["x1"]);
  assert.equal(apply(s, "studio", { name: "X", logo: "javascript:alert(1)" }), "Logo must be a PNG or JPG under 200 KB");
});
