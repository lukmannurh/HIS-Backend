import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import path from "path";

import logger from "./middlewares/loggingMiddleware.js";
import setupSwagger from "./swagger/swagger.js";

import authRoutes from "./routes/authRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import archiveRoutes from "./routes/archiveRoutes.js";

dotenv.config();

const app = express();

// — Security headers
app.use(helmet());

// — CORS (hanya izinkan front-end Anda)
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3001";
app.use(
  cors({
    origin: FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Range"],
    exposedHeaders: ["Content-Range", "Accept-Ranges"],
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    credentials: true,
  })
);

// — Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// — Static uploads dengan jaminan header CORS di semua response
//    (ini harus sebelum routes)
app.use(
  "/uploads",
  // tambahkan kembali header CORS agar juga disertakan pada 206 Partial Content
  (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", FRONTEND_URL);
    res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
    next();
  },
  express.static(path.resolve(process.cwd(), "uploads"))
);

// — HTTP request logging
app.use(
  morgan("combined", {
    stream: { write: (msg) => logger.info(msg.trim()) },
  })
);

// — Swagger/OpenAPI
setupSwagger(app);

// — Routes
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/users", userRoutes);
app.use("/api/archives", archiveRoutes);

// — 404 handler
app.use((req, res) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan" });
});

// — Global error handler
app.use((err, req, res, next) => {
  logger.error(`${req.method} ${req.url} – ${err.stack}`);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
