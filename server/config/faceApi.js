import * as faceapi from "face-api.js";
import { Canvas, Image, ImageData, loadImage, createCanvas } from "canvas";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Monkey-patch face-api environment to work with node-canvas
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

let modelsLoaded = false;

export const getCanvasFromImageBuffer = async (imageBuffer) => {
  const img = await loadImage(imageBuffer);
  const canvas = createCanvas(img.width, img.height);
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0, img.width, img.height);
  return canvas;
};

export const loadFaceApiModels = async (modelsPathFromEnv) => {
  if (modelsLoaded) return;

  const modelsPath = path.resolve(__dirname, "..", modelsPathFromEnv || "./face-models");

  try {
    await Promise.all([
      faceapi.nets.ssdMobilenetv1.loadFromDisk(modelsPath), // ssdMobilenetv1 :  ✅ Detects where the face is in image
      faceapi.nets.faceLandmark68Net.loadFromDisk(modelsPath), // faceLandmark68Net :  ✅ Finds eyes, nose, mouth positions
      faceapi.nets.faceRecognitionNet.loadFromDisk(modelsPath), // faceRecognitionNet :  ✅ Converts face → unique 128D vector
    ]);
    modelsLoaded = true;
    console.log("✅ face-api.js models loaded from:", modelsPath);
  } catch (error) {
    console.error("❌ Error loading face-api.js models:", error.message);
    throw error;
  }
};

export const getFaceDescriptor = async (imageBuffer) => {
  if (!modelsLoaded) {
    throw new Error("Face-api models not loaded yet");
  }

  const canvas = await getCanvasFromImageBuffer(imageBuffer);

  const detection = await faceapi
    .detectSingleFace(canvas) // 👉 Uses ssdMobilenetv1 ➡ Finds face bounding box
    .withFaceLandmarks() // 👉 Uses faceLandmark68Net ➡ Finds 68 facial points (eyes, nose, lips)
    .withFaceDescriptor(); /* 👉 Uses faceRecognitionNet ➡ Converts face → 128-number vector
        Example: [0.12, -0.98, 0.45, ..., 0.33]  // 128 values
        👉 This is your face fingerprint!
    */

  if (!detection) {
    throw new Error("No face detected in the image");
  }

  // descriptor is a Float32Array; convert to a regular array for storage
  return Array.from(detection.descriptor);
};

export const euclideanDistance = (descriptor1, descriptor2) => {
  if (!descriptor1 || !descriptor2 || descriptor1.length !== descriptor2.length) return Infinity;
  let sum = 0;
  for (let i = 0; i < descriptor1.length; i += 1) {
    const diff = descriptor1[i] - descriptor2[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
};

