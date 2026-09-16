
import dotenv from "dotenv";
dotenv.config();

import { createServer } from "http";
import cors from "cors";
import express from "express";
import path from "path"; 
import cookieParser from "cookie-parser";
import { fileURLToPath } from "url";

import {router as authRoutes} from "./routes/authRoutes.js";
import {router as protectedRoutes} from "./routes/protectedRoutes.js"; 
import {router as deboardingRoutes} from "./routes/deboardingRoutes.js";
//import passwordChangeRoutes from "./routes/changePasswordRoutes.js"; 
import ticketRoutes from "./routes/ticketRoutes.js";
import logRoutes from "./routes/logRoutes.js";
import deviceRoutes from "./routes/deviceRoutes.js";
import onboardRoutes from "./routes/onboardingRoutes.js";
import learningCenterRoutes from "./routes/LearningCenterRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js"; // ← Import the new employee routes


import { initializeSocket } from "./socket/socket.server.js";
import { connectDB } from "./config/database.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, "../.env")
});

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;


//Connect to MongoDB and initialize sockets
connectDB();
initializeSocket(httpServer);


//Single CORS configuration — allow only your Vue dev origin, and allow credentials
app.use(
  cors({
    origin: "?", 
    credentials: true              
  })
); 

//JSON body parser
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true })); 

// Serve uploaded files
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/onboard", onboardRoutes);
app.use("/api/deboard", deboardingRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/learning", learningCenterRoutes);
app.use("/api/employees", employeeRoutes); // ← Mount the GET /api/employees endpoint


// Serve frontend in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../client/dist")));
  app.get(/.*/, (req, res) =>
    res.sendFile(path.resolve(__dirname, "../client/dist/index.html"))
  );
}

app.use((req, res) => {
  res.status(404).send(`Route not found: ${req.originalUrl}`);
});

httpServer.listen(PORT, () => {
  console.log(` Server running at ?:${PORT}`);
});
