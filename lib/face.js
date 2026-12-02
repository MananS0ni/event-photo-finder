// Face detection in the browser with face-api.js (@vladmandic/face-api). Models are served from /public/models.
// Photographer uploads use SSD MobileNet (better with small faces in group shots);
// guest selfies use the tiny detector first (190 KB instead of 5.6 MB on a phone).
let lib;
const nets = {};
async function load(...names) {
  lib ??= import("@vladmandic/face-api");
  const f = await lib;
  await Promise.all(names.map((n) => (nets[n] ??= f.nets[n].loadFromUri("/models"))));
  return f;
}

const pack = (r) => ({ box: ["x", "y", "width", "height"].map((k) => Math.round(r.detection.box[k])), d: Array.from(r.descriptor), area: r.detection.box.area });

// All faces in an event photo.
export async function facesInPhoto(canvas) {
  const f = await load("ssdMobilenetv1", "faceLandmark68Net", "faceRecognitionNet");
  const r = await f.detectAllFaces(canvas, new f.SsdMobilenetv1Options({ minConfidence: 0.5 })).withFaceLandmarks().withFaceDescriptors();
  return r.map(pack).map(({ box, d }) => ({ box, d }));
}

// The guest's face in a selfie. Returns { d } or { error }.
export async function selfieFace(canvas) {
  let f = await load("tinyFaceDetector", "faceLandmark68Net", "faceRecognitionNet");
  let r = await f.detectAllFaces(canvas, new f.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 })).withFaceLandmarks().withFaceDescriptors();
  if (!r.length) { // tiny detector misses some angles: retry with the bigger model before giving up
    f = await load("ssdMobilenetv1");
    r = await f.detectAllFaces(canvas, new f.SsdMobilenetv1Options({ minConfidence: 0.4 })).withFaceLandmarks().withFaceDescriptors();
  }
  const faces = r.map(pack).sort((a, b) => b.area - a.area);
  if (!faces.length) return { error: "We couldn't find a face. Face the camera in good light, without sunglasses or a mask." };
  // A clearly bigger face is the person taking the selfie; people far behind them are fine.
  if (faces.length > 1 && faces[0].area < faces[1].area * 2.5) return { error: `We see ${faces.length} faces in this photo. Take a selfie with just you in it.` };
  return { d: faces[0].d };
}

// File or URL → canvas, longest side ≤ max px, phone rotation applied.
export async function toCanvas(src, max = 1600) {
  const blob = typeof src === "string" ? await (await fetch(src)).blob() : src;
  const bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c;
}
