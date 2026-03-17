import { getFaceDescriptor, euclideanDistance } from "../config/faceApi.js";
import { User } from "../models/User.js";

const THRESHOLD = 0.5;

export const extractDescriptorFromBase64 = async (base64Image) => {
  if (!base64Image) {
    throw new Error("Image is required");
  }

  // Accept full data URL or raw base64
  const base64Data = base64Image.includes(",")
    ? base64Image.split(",")[1]
    : base64Image;

  const imageBuffer = Buffer.from(base64Data, "base64");
  const descriptor = await getFaceDescriptor(imageBuffer);
  return descriptor;
};

export const registerUserWithFace = async ({ name, email, base64Image }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const error = new Error("User with this email already exists");
    error.statusCode = 409;
    throw error;
  }

  const descriptor = await extractDescriptorFromBase64(base64Image);

  const user = await User.create({
    name,
    email,
    faceDescriptor: descriptor,
  });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
};

export const authenticateUserByFace = async ({ base64Image }) => {
  const loginDescriptor = await extractDescriptorFromBase64(base64Image);

  /* Fetch only needed fields 
    👉 Reduces memory + improves speed
  */
  const users = await User.find({}, { _id: 1, faceDescriptor: 1, name: 1, email: 1 });
  if (users.length === 0) {
    const error = new Error("No registered users to compare against");
    error.statusCode = 404;
    throw error;
  }

  let bestMatchUser = null;
  let bestDistance = Infinity;

  for (const user of users) {
    /* Convert stored descriptor back to Float32Array for better performance,
        because it was converted to a normal array before saving in MongoDB
    */
    const storedDescriptor = Float32Array.from(user.faceDescriptor);

    const distance = euclideanDistance(loginDescriptor, storedDescriptor);
    
    if (distance < bestDistance) {
      bestDistance = distance;
      bestMatchUser = user;
    }
  }
  /* Parallelize (Better performance): 👇

      const results = await Promise.all(
        users.map(async (user) => ({
          user,
          distance: euclideanDistance(descriptor, user.faceDescriptor),
        }))
      );

      const best = results.reduce((prev, curr) =>
        curr.distance < prev.distance ? curr : prev
      );
  */

  const isMatch = bestDistance < THRESHOLD;

  if (!isMatch || !bestMatchUser) {
    const error = new Error("Authentication failed");
    error.statusCode = 401;
    error.meta = { bestDistance };
    throw error;
  }

  return {
    id: bestMatchUser._id,
    name: bestMatchUser.name,
    email: bestMatchUser.email,
    distance: bestDistance,
  };
};

