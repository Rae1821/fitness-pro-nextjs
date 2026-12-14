import mongoose from "mongoose";

let isConnected = false; // track the connection status

export const connectToDB = async () => {
  mongoose.set("strictQuery", true);

  if (isConnected) return;

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: "fitness_pro",
    });
    isConnected = true;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
};
