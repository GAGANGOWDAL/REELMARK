import mongoose from 'mongoose';

/**
 * MongoDB Connection Helper (MERN "M" Layer)
 * -----------------------------------------
 * Connects to MongoDB when process.env.MONGODB_URI is a valid
 * "mongodb://" or "mongodb+srv://" connection string.
 * Otherwise, cleanly uses the local JSON datastore (server/data/local-db.json)
 * so the app runs out of the box without requiring a local MongoDB daemon.
 */
let mongoConnected = false;

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim() || '';

  const isValidMongoScheme =
    uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');

  if (!isValidMongoScheme) {
    console.log(
      '[DB] Using local JSON datastore (server/data/local-db.json). Set a valid MONGODB_URI in .env to use MongoDB.'
    );
    mongoConnected = false;
    return false;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 4000,
    });
    mongoConnected = true;
    console.log('[DB] Connected to MongoDB via Mongoose.');
    return true;
  } catch (error) {
    console.log(
      '[DB] Could not reach MongoDB; using local JSON datastore:',
      (error as Error).message
    );
    mongoConnected = false;
    return false;
  }
}

export function isMongoReady(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}
