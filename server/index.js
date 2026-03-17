import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

import { connectDB } from "./config/db.js";
import { loadFaceApiModels } from "./config/faceApi.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

/* Basic logging

  👉 "I use Morgan middleware for request logging during development 
      to monitor API performance and debug request flows."
*/
app.use(morgan("dev"));

// JSON body parsing
app.use(express.json({ limit: "5mb" }));

// CORS
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
app.use(
  cors({
    origin: clientOrigin,
  })
);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Routes
app.use("/api/auth", authRoutes);

// Global error handler (fallback)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/face_auth_db";
const FACE_MODELS_PATH = process.env.FACE_MODELS_PATH || "./face-models";

const startServer = async () => {
  try {
    await connectDB(MONGODB_URI);
    await loadFaceApiModels(FACE_MODELS_PATH);

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`Expected client origin: ${clientOrigin}`);
      console.log(`Face models path: ${path.resolve(__dirname, FACE_MODELS_PATH)}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();

