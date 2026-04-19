import mongoose from 'mongoose';

export let dbConnectionError: string | null = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  dbConnectionError = null;

  if (!uri) {
    dbConnectionError = 'MONGODB_URI is not defined in Secrets.';
    console.warn(dbConnectionError);
    return;
  }

  if (uri.includes('<db_password>')) {
    dbConnectionError = 'Your MONGODB_URI still contains the <db_password> placeholder. Please replace it with your actual password.';
    console.warn(dbConnectionError);
    return;
  }

  // Disable buffering so we get immediate errors if not connected
  mongoose.set('bufferCommands', false);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error: any) {
    dbConnectionError = error.message;
    console.error(`MongoDB Connection Error: ${dbConnectionError}`);
  }
};

export default connectDB;
