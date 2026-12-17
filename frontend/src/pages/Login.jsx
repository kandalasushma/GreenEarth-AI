import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleLogin = (event) => {
    event.preventDefault();

    if (username === "admin" && password === "admin123") {
      sessionStorage.setItem("adminLoggedIn", "true");
      navigate("/admin");
    } else {
      setMessage("Invalid username or password.");
    }
  };

  return (
    <main className="login-page">
      <form className="login-form" onSubmit={handleLogin}>
        <h1>🌱 GreenEarth AI</h1>
        <h2>Admin Login</h2>

        <label>Username</label>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {message && <p>{message}</p>}

        <button type="submit">Login</button>
      </form>
    </main>
  );
}

export default Login;