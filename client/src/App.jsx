import React, { useState } from "react";
import RegisterPage from "./components/RegisterPage.jsx";
import LoginPage from "./components/LoginPage.jsx";

const App = () => {
  const [activeTab, setActiveTab] = useState("register");

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Face Recognition Auth</h1>
        <p>Register and login using your face only.</p>
      </header>

      <div className="tabs">
        <button
          className={activeTab === "register" ? "tab active" : "tab"}
          onClick={() => setActiveTab("register")}
        >
          Register
        </button>
        <button
          className={activeTab === "login" ? "tab active" : "tab"}
          onClick={() => setActiveTab("login")}
        >
          Login
        </button>
      </div>

      <main className="card">
        {activeTab === "register" ? <RegisterPage /> : <LoginPage />}
      </main>
    </div>
  );
};

export default App;

