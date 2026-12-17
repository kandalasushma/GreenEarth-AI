import { useState, useEffect } from "react";

function Pickup() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    waste_type: "Plastic",
    pickup_date: "",
  });

  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const API = "http://localhost:5000";

  const loadRequests = async () => {
    try {
      const response = await fetch(`${API}/pickup`);
      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Could not load requests");

      setRequests(data.requests || []);
    } catch (error) {
      setMessage("Cannot connect to backend. Start the backend server first.");
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API}/pickup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not submit pickup request");
      }

      setMessage("Pickup request submitted successfully!");
      setForm({
        name: "",
        phone: "",
        address: "",
        waste_type: "Plastic",
        pickup_date: "",
      });

      await loadRequests();
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(`${API}/pickup/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Status update failed");

      setMessage("Pickup status updated.");
      await loadRequests();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteRequest = async (id) => {
    if (!window.confirm("Are you sure you want to delete this request?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/pickup/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Delete failed");

      setMessage("Pickup request deleted.");
      await loadRequests();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="pickup-page">
      <h1>🚛 Schedule Waste Pickup</h1>
      <p>Submit a request for responsible waste collection.</p>

      <form className="pickup-form" onSubmit={handleSubmit}>
        <label htmlFor="name">Full Name</label>
        <input
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Enter your full name"
          required
        />

        <label htmlFor="phone">Phone Number</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          value={form.phone}
          onChange={handleChange}
          placeholder="Enter your phone number"
          required
        />

        <label htmlFor="address">Pickup Address</label>
        <textarea
          id="address"
          name="address"
          value={form.address}
          onChange={handleChange}
          placeholder="Enter your complete address"
          required
        />

        <label htmlFor="waste_type">Waste Type</label>
        <select
          id="waste_type"
          name="waste_type"
          value={form.waste_type}
          onChange={handleChange}
          required
        >
          <option>Plastic</option>
          <option>Paper</option>
          <option>Glass</option>
          <option>Metal</option>
          <option>Organic</option>
          <option>E-waste</option>
          <option>Mixed Waste</option>
        </select>

        <label htmlFor="pickup_date">Preferred Pickup Date</label>
        <input
          id="pickup_date"
          name="pickup_date"
          type="date"
          min={new Date().toISOString().split("T")[0]}
          value={form.pickup_date}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Pickup Request"}
        </button>
      </form>

      {message && <p role="status">{message}</p>}

      <section className="pickup-requests">
        <h2>Pickup Requests</h2>
        <button type="button" onClick={loadRequests}>
          Refresh Requests
        </button>

        {requests.length === 0 ? (
          <p>No pickup requests found.</p>
        ) : (
          requests.map((request) => (
            <div className="pickup-card" key={request.id}>
              <h3>{request.name}</h3>
              <p><strong>Phone:</strong> {request.phone}</p>
              <p><strong>Address:</strong> {request.address}</p>
              <p><strong>Waste:</strong> {request.waste_type}</p>
              <p><strong>Date:</strong> {request.pickup_date || "Not selected"}</p>
              <p><strong>Status:</strong> {request.status}</p>

              <label htmlFor={`status-${request.id}`}>
                Update Status
              </label>
              <select
                id={`status-${request.id}`}
                value={request.status}
                onChange={(event) =>
                  updateStatus(request.id, event.target.value)
                }
              >
                <option>Pending</option>
                <option>Approved</option>
                <option>Completed</option>
                <option>Cancelled</option>
              </select>

              <button
                type="button"
                onClick={() => deleteRequest(request.id)}
              >
                Delete Request
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Pickup;