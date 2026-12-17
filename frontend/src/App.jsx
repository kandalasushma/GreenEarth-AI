import { BrowserRouter, Routes, Route, Link, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import About from "./pages/About";
import Features from "./pages/Features";
import WasteClassification from "./pages/WasteClassification";
import Contact from "./pages/Contact";
import Pickup from "./pages/Pickup";
import Admin from "./pages/Admin";
import Login from "./pages/Login";

import "./App.css";

// Frontend demo protection only
function ProtectedAdmin() {
  const loggedIn = sessionStorage.getItem("adminLoggedIn") === "true";

  return loggedIn ? <Admin /> : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <nav className="navbar">
        <Link to="/" className="logo">
          🌱 GreenEarth <span>AI</span>
        </Link>

        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/features">Features</Link>
          <Link to="/waste-classification">Waste Classification</Link>
          <Link to="/pickup">Schedule Pickup</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/admin">Admin</Link>
        </div>

        <Link to="/login">
          <button className="login-btn">Login</button>
        </Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />

        <Route
          path="/waste-classification"
          element={<WasteClassification />}
        />

        <Route path="/pickup" element={<Pickup />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedAdmin />} />
      </Routes>

      <footer>
        <div className="footer-logo">🌱 GreenEarth AI</div>
        <p>Smart technology for a cleaner and greener future.</p>
        <p className="copyright">
          © 2026 GreenEarth AI. All Rights Reserved.
        </p>
      </footer>
    </BrowserRouter>
  );
}

export default App;