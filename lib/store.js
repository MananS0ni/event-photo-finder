import { MongoClient } from "mongodb";
import { seed, today } from "./events";

// MongoDB when MONGODB_URI is set, otherwise in-memory (resets on server restart).
// One studio document (events + face data) and a photos collection with the uploaded JPEGs.
// shortcut: read-modify-write without locking; the dashboard uploads one photo at a time. Use $push per photo for several uploaders.
// shortcut: JPEGs live in MongoDB (free tier 512 MB, wiped daily for the demo); move them to object storage (R2/S3) for a real studio.
const g = globalThis;
g._blobs ??= new Map();
let db;
async function mongo() {
  if (!process.env.MONGODB_URI) return null;
  g._mongo ??= new MongoClient(process.env.MONGODB_URI).connect();
  return (db ??= (await g._mongo).db("event_photo_finder"));
}

export async function load() {
  const d = await mongo();
  let s = d ? await d.collection("studios").findOne({ _id: "golden-hour" }) : g._studio;
  if (!s || s.date !== today()) s = await reset(); // new day = fresh demo, visitor uploads deleted
  return s;
}

export async function reset() {
  const d = await mongo();
  if (d) await d.collection("photos").deleteMany({});
  else g._blobs.clear();
  const s = seed();
  await save(s);
  return s;
}

export async function save(s) {
  const d = await mongo();
  if (d) await d.collection("studios").replaceOne({ _id: s._id }, s, { upsert: true });
  else g._studio = s;
}

export async function putBlob(id, buf) {
  const d = await mongo();
  if (d) await d.collection("photos").insertOne({ _id: id, data: buf });
  else g._blobs.set(id, buf);
}

export async function getBlob(id) {
  const d = await mongo();
  if (!d) return g._blobs.get(id) ?? null;
  const doc = await d.collection("photos").findOne({ _id: id });
  return doc ? Buffer.from(doc.data.buffer) : null;
}

export async function dropBlobs(ids) {
  if (!ids?.length) return;
  const d = await mongo();
  if (d) await d.collection("photos").deleteMany({ _id: { $in: ids } });
  else ids.forEach((id) => g._blobs.delete(id));
}
