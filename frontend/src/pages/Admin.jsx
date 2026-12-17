import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Admin() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const API = "http://localhost:5000";

  const handleLogout = () => {
    sessionStorage.removeItem("adminLoggedIn");
    navigate("/login", { replace: true });
  };

  const loadDashboard = async () => {
    setLoading(true);

    try {
      const [pickupResponse, contactResponse] = await Promise.all([
        fetch(`${API}/pickup`),
        fetch(`${API}/contacts`),
      ]);

      if (!pickupResponse.ok || !contactResponse.ok) {
        throw new Error("Could not load dashboard data.");
      }

      const pickupData = await pickupResponse.json();
      const contactData = await contactResponse.json();

      setRequests(
        Array.isArray(pickupData)
          ? pickupData
          : pickupData.requests || []
      );

      setContacts(
        Array.isArray(contactData)
          ? contactData
          : contactData.contacts || []
      );

      setMessage("");
    } catch (error) {
      setMessage(
        "Cannot connect to backend. Make sure node server.js is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const counts = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "Pending").length,
    approved: requests.filter((r) => r.status === "Approved").length,
    completed: requests.filter((r) => r.status === "Completed").length,
    cancelled: requests.filter((r) => r.status === "Cancelled").length,
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(`${API}/pickup/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update status.");
      }

      await loadDashboard();
    } catch (error) {
      setMessage(error.message || "Could not update status.");
    }
  };

  const deleteRequest = async (id) => {
    if (!window.confirm("Delete this pickup request?")) return;

    try {
      const response = await fetch(`${API}/pickup/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete request.");
      }

      await loadDashboard();
    } catch (error) {
      setMessage(error.message || "Could not delete request.");
    }
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <p className="admin-eyebrow">GREENEARTH AI</p>
          <h1>Admin Dashboard</h1>
          <p>Monitor waste collection and manage pickup requests.</p>
        </div>

        <div className="admin-header-actions">
          <button onClick={loadDashboard} disabled={loading}>
            ↻ Refresh Data
          </button>

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {message && (
        <p role="alert" className="admin-message">
          {message}
        </p>
      )}

      <section className="admin-stats">
        <article className="admin-stat">
          <span>Total Requests</span>
          <strong>{counts.total}</strong>
        </article>

        <article className="admin-stat">
          <span>Pending</span>
          <strong>{counts.pending}</strong>
        </article>

        <article className="admin-stat">
          <span>Approved</span>
          <strong>{counts.approved}</strong>
        </article>

        <article className="admin-stat">
          <span>Completed</span>
          <strong>{counts.completed}</strong>
        </article>

        <article className="admin-stat">
          <span>Cancelled</span>
          <strong>{counts.cancelled}</strong>
        </article>

        <article className="admin-stat">
          <span>Contact Messages</span>
          <strong>{contacts.length}</strong>
        </article>
      </section>

      <section className="admin-table-section">
        <h2>Waste Pickup Requests</h2>

        {loading ? (
          <p>Loading requests...</p>
        ) : requests.length === 0 ? (
          <p>No pickup requests found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Address</th>
                  <th>Waste</th>
                  <th>Pickup Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.id}</td>
                    <td>{request.name}</td>
                    <td>{request.phone}</td>
                    <td>{request.address}</td>
                    <td>{request.waste_type}</td>
                    <td>{request.pickup_date || "Not selected"}</td>

                    <td>
                      <select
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
                    </td>

                    <td>
                      <button
                        className="admin-delete"
                        onClick={() => deleteRequest(request.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-table-section">
        <h2>Recent Contact Messages</h2>

        {contacts.length === 0 ? (
          <p>No contact messages found.</p>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Message</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {contacts.map((contact) => (
                  <tr key={contact.id}>
                    <td>{contact.name}</td>
                    <td>{contact.email}</td>
                    <td>{contact.message}</td>
                    <td>{contact.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default Admin;