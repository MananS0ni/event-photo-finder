# Event Photo Finder

For wedding and event photographers: upload the event gallery once, share one QR, and every guest takes a selfie to get only the photos they appear in.

Portfolio demo. Golden Hour Studio, Ahmedabad, "Riya & Kabir" and "Ishita & Arjun" are fictional; data resets every day (IST), visitor uploads included.

## Screens

| URL | Screen |
|---|---|
| `/` | Landing page with one-click "Try the demo" |
| `/login` → `/dashboard` | Photographer (demo studio has 4 galleries: the wedding, plus Haldi and pre-wedding galleries cut from the same shoot, and an upcoming engagement with no photos yet): events (photos, faces, guest searches), new event (name, date, cover), branding (studio name, city, logo) |
| `/dashboard/sample` | Event: upload many photos, face detection with progress, face boxes on each photo, set cover / remove, share link + QR, stats |
| `/e/riya-kabir` | Guest (mobile-first): take a selfie or upload one, "N photos found", full-screen viewer, download one or all (zip). The sample event has "Try as Riya / Kabir" buttons |

Demo login: `studio@goldenhour.demo` / `demo1234` (or the one-click button).

## How the face matching works

- [face-api.js](https://github.com/vladmandic/face-api) (`@vladmandic/face-api`, MIT) runs in the browser. Models are in `public/models` (~12.6 MB, loaded once and cached). No paid API.
- Upload: the photographer's browser resizes each photo to 1600 px, finds faces (SSD MobileNet) and computes a 128-number face code per face. The photo and the codes go to the server.
- Guest: the selfie is read in the guest's browser (tiny face detector, SSD as fallback). Only the 128-number code is sent; the server compares it with the event's faces and returns the matching photos. Guests never receive other people's face codes.
- Match threshold: face distance below **0.55** (`MATCH` in `lib/events.js`). Tuned on the sample set: same person ≤ 0.52, different people ≥ 0.59.
- No face in the selfie, or several similar-sized faces, gives a clear message. A much bigger face (the person holding the phone) is used even if people stand behind.

## Run locally

```
npm install
npm run dev      # http://localhost:3003
npm test         # event + matching self-check
```

No database needed locally: without `MONGODB_URI` the data lives in memory and resets when the server restarts.

Sample face data (`lib/sample-faces.json`) is pre-computed from `public/sample/*.jpg`. After changing the sample photos run `node scripts/index-sample.cjs` (same models, run in Node).

## Design

Dark "darkroom" look, like a film contact sheet: near-black base, thin Cormorant Garamond, Geist Mono for frame numbers and counts, one amber safelight accent. No cards, gradients or blur: hairlines and the photos do the work. The selfie step is a camera viewfinder (focus box hunts, then locks); matches develop in like prints. Colours and motion are in `app/globals.css` (CSS only, off with reduced motion).

## Sample photos

`public/sample/` and `public/guests/` are photos by **Camera Treasure** on Pexels (https://www.pexels.com/@camera-treasure-928922/, IDs 12153929–12153969), used under the free Pexels licence. The two "demo guest" selfies are crops of shots that are not in the gallery, so the match is genuine. Couple and studio names are fictional.

## Deploy on Vercel

1. Push this folder to a GitHub repo.
2. MongoDB Atlas (free M0): create a cluster, a database user, and allow access from `0.0.0.0/0`. Copy the connection string.
3. vercel.com → Add New → Project → import the repo.
4. Environment variables: `MONGODB_URI`. Optional: `OWNER_EMAIL`, `OWNER_PASSWORD`.
5. Deploy. Open `/e/riya-kabir` on your phone and try a selfie.

Set `MONGODB_URI` on Vercel: without it each serverless instance keeps its own in-memory data and uploads get lost.

## Notes for a real studio

- Photographer login is a demo cookie. A real client needs proper accounts (hashed passwords, signed session) and one studio per account.
- Uploaded JPEGs are stored in MongoDB (free tier 512 MB; the demo caps 12 events × 80 photos and wipes daily). For real galleries move photos to object storage (Cloudflare R2 has a free tier) and keep only face codes in the database.
- Face indexing happens in the photographer's browser, one photo at a time (~1–2 s each on a laptop). Thousands of photos would want a background job.
- Add a rate limit on guest searches before launch, and a consent line for guests (face data is personal data under GDPR / India's DPDP Act).
- Guest selfie on phones uses the camera through the file picker (`capture="user"`); there is no live webcam view on desktop.
