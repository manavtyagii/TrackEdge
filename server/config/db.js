
import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI missing in .env");
  }

  const connection = await mongoose.connect(
    process.env.MONGODB_URI,
    { dbName: "trackedge" }
  );

  console.log(`MongoDB connected: ${connection.connection.host}`);
  console.log(`Database selected: ${connection.connection.name}`);
};

export default connectDB;
