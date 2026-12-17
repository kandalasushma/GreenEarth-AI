import { useState } from "react";

function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });

    setSubmitted(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Check empty fields
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.message.trim()
    ) {
      alert("Please fill all the fields.");
      return;
    }

    try {
      // Send data to Node.js backend
      const response = await fetch("http://localhost:5000/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitted(true);

        // Clear form after successful submission
        setFormData({
          name: "",
          email: "",
          message: "",
        });
      } else {
        setSubmitted(false);
        alert(data.message || "Failed to submit your message.");
      }
    } catch (error) {
      console.error("Contact form error:", error);

      setSubmitted(false);

      alert(
        "Unable to connect to the backend. Please make sure the server is running."
      );
    }
  };

  return (
    <div className="contact-page">
      {/* Header */}
      <div className="contact-header">
        <div className="contact-icon">📩</div>

        <h1>Contact GreenEarth AI</h1>

        <p>
          Have questions, suggestions, or want to report a waste management
          issue? We are here to help.
        </p>
      </div>

      {/* Contact Section */}
      <div className="contact-container">

        {/* Contact Information */}
        <div className="contact-info">
          <h2>Get in Touch</h2>

          <p>📧 greenearthai@gmail.com</p>
          <p>📞 +91 98765 43210</p>
          <p>📍 Chennai, India</p>

          <h3>🌱 Together for a Cleaner Future</h3>

          <p>
            Your suggestions and complaints help us improve smart waste
            management and recycling.
          </p>
        </div>

        {/* Contact Form */}
        <form className="contact-form" onSubmit={handleSubmit}>

          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
          />

          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={formData.email}
            onChange={handleChange}
          />

          <textarea
            name="message"
            placeholder="Your Message"
            value={formData.message}
            onChange={handleChange}
            rows="5"
          ></textarea>

          <button type="submit">
            Send Message
          </button>

          {/* Success Message */}
          {submitted && (
            <p className="success-message">
              ✅ Message submitted successfully!
            </p>
          )}

        </form>
      </div>
    </div>
  );
}

export default Contact;