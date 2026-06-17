import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/interviewhub');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.log('Ensure MongoDB is installed and running locally, or verify your MONGODB_URI in the backend .env file.');
    // Don't crash the server immediately; let it run so mock data/connections can be verified if needed, or exit
    process.exit(1);
  }
};

export default connectDB;
