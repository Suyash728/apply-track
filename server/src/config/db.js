const mongoose = require('mongoose');

async function connectDB() {
  if (!process.env.MONGO_URI) {
    console.error('MongoDB connection failed. Set MONGO_URI in the server environment.');
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected to MongoDB.');
  } catch (error) {
    console.error('MongoDB connection failed (%s). Check the server and MONGO_URI.', error.name);
    process.exit(1);
  }
}

module.exports = connectDB;
