const mongoose = require("mongoose");

/**
 * Connects to MongoDB using the URI from environment variables.
 * Called once when the server starts (see app.js).
 */
async function connectDB() {
  try {
    const uri = process.env.MONGO_URI || "mongodb://localhost:27017/workflow_agent";
    await mongoose.connect(uri);
    console.log(`[MongoDB] Connected: ${uri}`);
  } catch (error) {
    console.error("[MongoDB] Connection failed:", error.message);
    // Exit the process — there's no point running the server without a DB.
    process.exit(1);
  }
}

module.exports = connectDB;
