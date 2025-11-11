const mongoose = require('mongoose');

const connectDB = async (retries = 5, delay = 5000) => {
  let attempt = 0;

  while (attempt < retries) {
    try {
      attempt++;
      console.log(`Attempting to connect to MongoDB (Attempt ${attempt}/${retries})...`);

      const conn = await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      console.log(`MongoDB Connected: ${conn.connection.host}`);
      
      // Handle connection events
      mongoose.connection.on('error', (err) => {
        console.error('MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('MongoDB disconnected. Attempting to reconnect...');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('MongoDB reconnected');
      });

      return conn;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt} failed:`, error.message);

      if (attempt >= retries) {
        console.error('Max retry attempts reached. Could not connect to MongoDB.');
        throw new Error(`Failed to connect to MongoDB after ${retries} attempts: ${error.message}`);
      }

      console.log(`Retrying in ${delay / 1000} seconds...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

module.exports = connectDB;
