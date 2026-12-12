import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connected`);
  } catch (error) {
    console.error(error);
    process.exit(1); // Database nahi connect hua toh server band kar do
  }
};

export default connectDB;
