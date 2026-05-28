import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import authRoutes from './src/routes/authRoutes.js';
import childRoutes from './src/routes/childRoutes.js';
import healthRoutes from './src/routes/healthRoutes.js';
import notificationRoutes from './src/routes/notificationRoutes.js';
import aiRoutes from './src/routes/aiRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: '*', // allows any frontend requests
  credentials: true
}));

// Body parser
app.use(express.json());

// Connect Database
connectDB();

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/children', childRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', aiRoutes);

// Base Route
app.get('/', (req, res) => {
  res.json({
    status: "Healthy",
    service: "CareNest - Child Health & Allergy Tracker API",
    database: global.useMongo ? "MongoDB Atlas" : "In-Memory Fallback Mode (Persistent)",
    version: "1.0.0"
  });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`🚀 CareNest Server is running on port ${PORT}`);
  console.log(`📡 Health Check URL: http://localhost:${PORT}/`);
});
