require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const workflowRoutes = require("./routes/workflow.routes");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB before accepting requests
connectDB();

// Simple root health check
app.get("/", (req, res) => {
  res.json({ message: "Workflow Agent Backend is running." });
});

// Main API routes
app.use("/", workflowRoutes);

// Fallback 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});

// Global error handler (catches anything unexpected)
app.use((err, req, res, next) => {
  console.error("[Unhandled Error]", err.stack);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`[Server] Backend running on http://localhost:${PORT}`);
});
