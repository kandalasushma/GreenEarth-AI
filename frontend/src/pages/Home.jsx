import { Link } from "react-router-dom";

function Home() {
  return (
    <div>
      <section className="hero">
        <div className="hero-content">
          <p className="small-title">
            SMART WASTE MANAGEMENT
          </p>

          <h1>
            Making Waste Management
            <span> Smarter & Greener</span>
          </h1>

          <p className="hero-text">
            GreenEarth AI uses Artificial Intelligence
            to identify waste and provides simple
            recycling guidance and waste collection services.
          </p>

          <div className="hero-buttons">
            <Link
              to="/waste-classification"
              className="primary-btn"
            >
              Detect Waste
            </Link>

            <Link
              to="/pickup"
              className="secondary-btn"
            >
              Request Pickup
            </Link>
          </div>
        </div>

        <div className="hero-card">
          <div className="waste-icon">
            ♻️
          </div>

          <h3>AI Waste Detection</h3>

          <p>
            Upload a waste image and let our AI
            identify the waste category.
          </p>

          <div className="detection-result">
            <span>Detected Waste</span>
            <strong>Plastic ♻️</strong>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;