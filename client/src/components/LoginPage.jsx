import React, { useState } from "react";
import WebcamCapture from "./WebcamCapture.jsx";

const API_BASE_URL = "http://localhost:5000";

const LoginPage = () => {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    setUser(null);

    if (!image) {
      setError("Please capture an image first.");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Login failed");
      }

      setUser(data.user);
      setMessage(data.message || "Login successful");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Login</h2>
      <form onSubmit={handleSubmit} className="form">
        <label>Face capture</label>
        <WebcamCapture onCapture={setImage} />

        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? "Authenticating..." : "Login"}
        </button>
      </form>

      {message && <p className="message success">{message}</p>}
      {error && <p className="message error">{error}</p>}

      {user && (
        <div className="user-info">
          <h3>Welcome, {user.name}</h3>
          <p>{user.email}</p>
        </div>
      )}
    </div>
  );
};

export default LoginPage;

