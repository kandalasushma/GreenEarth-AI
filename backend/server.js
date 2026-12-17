const express = require("express");
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");
const db = require("./database");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads folder
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Please upload an image."));
    }
  },
});

// Home
app.get("/", (req, res) => {
  res.send("GreenEarth AI Backend is running!");
});

// Test route
app.get("/test-pickup", (req, res) => {
  res.send("Pickup test is working!");
});

// Waste classification
app.post("/classify", upload.single("image"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload an image.",
    });
  }

  const imagePath = req.file.path;

  try {
    const formData = new FormData();
    formData.append("image", fs.createReadStream(imagePath));

    const response = await axios.post(
      "http://127.0.0.1:8000/predict",
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 30000,
      }
    );

    res.json({ success: true, result: response.data });
  } catch (error) {
    console.error("Classification error:", error.message);
    res.status(500).json({
      success: false,
      message: "Classification failed. Check the Python AI server on port 8000.",
    });
  } finally {
    fs.unlink(imagePath, () => {});
  }
});

// Submit contact form
app.post("/contact", (req, res) => {
  const { name, email, message } = req.body;

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please enter your name, email, and message.",
    });
  }

  db.run(
    "INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)",
    [name.trim(), email.trim(), message.trim()],
    function (error) {
      if (error) {
        console.error(error.message);
        return res.status(500).json({
          success: false,
          message: "Could not save contact.",
        });
      }

      res.status(201).json({
        success: true,
        message: "Contact submitted successfully!",
        id: this.lastID,
      });
    }
  );
});

// View contacts
app.get("/contacts", (req, res) => {
  db.all(
    "SELECT * FROM contacts ORDER BY created_at DESC",
    [],
    (error, rows) => {
      if (error) {
        return res.status(500).json({
          success: false,
          message: "Could not fetch contacts.",
        });
      }

      res.json({ success: true, contacts: rows });
    }
  );
});

// Delete contact
app.delete("/contacts/:id", (req, res) => {
  db.run(
    "DELETE FROM contacts WHERE id = ?",
    [req.params.id],
    function (error) {
      if (error) {
        return res.status(500).json({
          success: false,
          message: "Could not delete contact.",
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          success: false,
          message: "Contact not found.",
        });
      }

      res.json({ success: true, message: "Contact deleted." });
    }
  );
});

// Submit pickup request
app.post("/pickup", (req, res) => {
  const { name, phone, address, waste_type, pickup_date } = req.body;

  if (
    !name?.trim() ||
    !phone?.trim() ||
    !address?.trim() ||
    !waste_type?.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, phone, address, and waste type are required.",
    });
  }

  db.run(
    `INSERT INTO pickup_requests
    (name, phone, address, waste_type, pickup_date)
    VALUES (?, ?, ?, ?, ?)`,
    [
      name.trim(),
      phone.trim(),
      address.trim(),
      waste_type.trim(),
      pickup_date || null,
    ],
    function (error) {
      if (error) {
        console.error(error.message);
        return res.status(500).json({
          success: false,
          message: "Could not save pickup request.",
        });
      }

      res.status(201).json({
        success: true,
        message: "Pickup request submitted successfully!",
        id: this.lastID,
        status: "Pending",
      });
    }
  );
});

// View all pickup requests
app.get("/pickup", (req, res) => {
  db.all(
    "SELECT * FROM pickup_requests ORDER BY created_at DESC",
    [],
    (error, rows) => {
      if (error) {
        console.error(error.message);
        return res.status(500).json({
          success: false,
          message: "Could not fetch pickup requests.",
        });
      }

      res.json({ success: true, requests: rows });
    }
  );
});

// View one pickup request
app.get("/pickup/:id", (req, res) => {
  db.get(
    "SELECT * FROM pickup_requests WHERE id = ?",
    [req.params.id],
    (error, row) => {
      if (error) {
        return res.status(500).json({
          success: false,
          message: "Could not fetch pickup request.",
        });
      }

      if (!row) {
        return res.status(404).json({
          success: false,
          message: "Pickup request not found.",
        });
      }

      res.json({ success: true, request: row });
    }
  );
});

// Update pickup status
app.patch("/pickup/:id/status", (req, res) => {
  const { status } = req.body;
  const allowedStatuses = [
    "Pending",
    "Approved",
    "Completed",
    "Cancelled",
  ];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid status.",
    });
  }

  db.run(
    "UPDATE pickup_requests SET status = ? WHERE id = ?",
    [status, req.params.id],
    function (error) {
      if (error) {
        return res.status(500).json({
          success: false,
          message: "Could not update status.",
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          success: false,
          message: "Pickup request not found.",
        });
      }

      res.json({
        success: true,
        message: "Pickup status updated.",
        status,
      });
    }
  );
});

// Delete pickup request
app.delete("/pickup/:id", (req, res) => {
  db.run(
    "DELETE FROM pickup_requests WHERE id = ?",
    [req.params.id],
    function (error) {
      if (error) {
        return res.status(500).json({
          success: false,
          message: "Could not delete pickup request.",
        });
      }

      if (this.changes === 0) {
        return res.status(404).json({
          success: false,
          message: "Pickup request not found.",
        });
      }

      res.json({
        success: true,
        message: "Pickup request deleted successfully.",
      });
    }
  );
});

// Handle errors
app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  res.status(400).json({
    success: false,
    message: error.message || "Something went wrong.",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`GreenEarth AI Backend running at http://localhost:${PORT}`);
});