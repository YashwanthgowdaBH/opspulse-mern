import mongoose from 'mongoose';

/**
 * Establishes a Mongoose connection to MongoDB.
 * @param {string} mongoUri - MongoDB connection URI.
 * @returns {Promise<typeof mongoose>}
 */
export async function connectDatabase(mongoUri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(mongoUri);
  return mongoose;
}

/**
 * Closes the active Mongoose connection cleanly.
 * @returns {Promise<void>}
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
