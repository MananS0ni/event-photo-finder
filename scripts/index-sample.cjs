// Detects faces in public/sample/*.jpg and writes lib/sample-faces.json.
// Run once after changing the sample photos: npm run index-sample
const fs = require("fs");
const path = require("path");
const tf = require("@tensorflow/tfjs");
const wasm = require("@tensorflow/tfjs-backend-wasm");
const faceapi = require("@vladmandic/face-api/dist/face-api.node-wasm.js");
const jpeg = require("jpeg-js");

const root = path.join(__dirname, "..");
const dir = path.join(root, "public/sample");

(async () => {
  wasm.setWasmPaths(path.join(root, "node_modules/@tensorflow/tfjs-backend-wasm/dist/"));
  await tf.setBackend("wasm");
  await tf.ready();
  const models = path.join(root, "public/models");
  await faceapi.nets.ssdMobilenetv1.loadFromDisk(models);
  await faceapi.nets.faceLandmark68Net.loadFromDisk(models);
  await faceapi.nets.faceRecognitionNet.loadFromDisk(models);

  const out = {};
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort()) {
    const { width: w, height: h, data } = jpeg.decode(fs.readFileSync(path.join(dir, f)), { useTArray: true });
    const rgb = new Uint8Array(w * h * 3);
    for (let i = 0, j = 0; i < data.length; i += 4) { rgb[j++] = data[i]; rgb[j++] = data[i + 1]; rgb[j++] = data[i + 2]; }
    const t = tf.tensor3d(rgb, [h, w, 3]);
    const faces = await faceapi.detectAllFaces(t, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 })).withFaceLandmarks().withFaceDescriptors();
    t.dispose();
    out[f] = { w, h, faces: faces.map((x) => ({ box: ["x", "y", "width", "height"].map((k) => Math.round(x.detection.box[k])), d: Array.from(x.descriptor, (v) => +v.toFixed(4)) })) };
    console.log(f, w, h, faces.length);
  }
  fs.writeFileSync(path.join(root, "lib/sample-faces.json"), JSON.stringify(out));
})();
