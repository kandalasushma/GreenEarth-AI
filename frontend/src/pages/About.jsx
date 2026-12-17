function About() {
  return (
    <section className="page-section about-page">
      <div className="about-content">
        <p className="small-title">ABOUT GREENEARTH AI</p>

        <h1>
          Making Waste Management
          <span> Smarter & Greener</span>
        </h1>

        <p>
          GreenEarth AI is a smart waste management system
          that uses Artificial Intelligence to identify
          different types of waste.
        </p>

        <p>
          It helps users understand how to dispose of waste
          correctly, provides recycling guidance, and allows
          users to request waste collection.
        </p>

        <div className="about-points">
          <div>♻️ AI Waste Detection</div>
          <div>🌱 Recycling Guidance</div>
          <div>🚛 Waste Pickup Service</div>
          <div>📊 Smart Waste Management</div>
        </div>
      </div>
    </section>
  );
}

export default About;