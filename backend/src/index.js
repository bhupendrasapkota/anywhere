import express from "express";
import http from "http";
import config from "./config/config.js";
import connectDB from "./config/database.js";
import cors from "cors";

// Cloudinary
import connectCloudinary from "./config/cloudinary.js";

// Socket.IO
import { initializeSocket } from "./socket/index.js";

// Middleware
import { errorHandler, notFound } from "./middleware/errorHandler.js";

// Routes
import {
  authRoutes,
  userRoutes,
  postRoutes,
  interactionRoutes,
  checkInRoutes,
  ticketRoutes,
  chatRoutes,
  notificationRoutes,
  reportRoutes,
  staffRoutes,
  adminRoutes,
} from "./routes/index.js";

const app = express();

// Create HTTP server for Socket.IO
const server = http.createServer(app);

// Initialize Socket.IO
const io = initializeSocket(server);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connections
connectDB();
connectCloudinary();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/interactions", interactionRoutes);
app.use("/api/checkins", checkInRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/admin", adminRoutes);

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    status: "Ok",
    name: "FunCircle API",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Start server with Socket.IO support
server.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});

export { app, server, io };
