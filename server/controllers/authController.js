import { registerUserWithFace, authenticateUserByFace } from "../services/faceService.js";

export const register = async (req, res) => {
  try {
    const { name, email, image } = req.body;

    if (!name || !email || !image) {
      return res.status(400).json({ message: "name, email and image are required" });
    }

    const user = await registerUserWithFace({ name, email, base64Image: image });

    return res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    console.error("Register error:", error.message);
    const status = error.statusCode || 500;
    return res.status(status).json({
      message: error.message || "Internal server error",
    });
  }
};

export const login = async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({ message: "image is required" });
    }

    const result = await authenticateUserByFace({ base64Image: image });
    console.log('Authentication successful: ', result);

    return res.status(200).json({
      message: "Authentication successful",
      user: {
        id: result.id,
        name: result.name,
        email: result.email,
      },
      distance: result.distance,
    });
  } catch (error) {
    console.error("Login error:", error.message);
    const status = error.statusCode || 500;
    return res.status(status).json({
      message: error.message || "Internal server error",
    });
  }
};

