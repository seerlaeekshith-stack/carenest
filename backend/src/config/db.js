import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

global.useMongo = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.log("\x1b[33m%s\x1b[0m", "⚠️  CareNest Warning: MONGODB_URI environment variable is missing.");
    console.log("\x1b[36m%s\x1b[0m", "👉 Running backend in Hybrid Memory-Persistent Fallback Mode (100% functional).");
    global.useMongo = false;
    return;
  }

  try {
    // Attempt Mongoose connection
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout
    });
    console.log("\x1b[32m%s\x1b[0m", "⚡ CareNest Database: MongoDB connected successfully!");
    global.useMongo = true;
  } catch (error) {
    console.log("\x1b[31m%s\x1b[0m", "❌ CareNest Database connection error: " + error.message);
    console.log("\x1b[36m%s\x1b[0m", "👉 Falling back to Hybrid Memory-Persistent Fallback Mode (100% functional).");
    global.useMongo = false;
  }
};
