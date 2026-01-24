import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import corsMiddleware from "./middleware/cors.js";
import jwtRoutes from "./routes/jwt.js";
import jobsRoutes from "./routes/jobs.js";
import bidsRoutes from "./routes/bids.js";
import aiRoutes from "./routes/ai.js";

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(corsMiddleware);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use("/api", jwtRoutes);
app.use("/api", jobsRoutes);
app.use("/api", bidsRoutes);
app.use("/api", aiRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res
    .status(500)
    .json({ message: "Something went wrong!", error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
