import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

// For testing, we'll check this when actually connecting rather than at import time
function checkMongoURI() {
  if (!MONGODB_URI) {
    throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
  }
}

/**
 * Global is used here to maintain a cached connection across hot reloads
 * in development. This prevents connections growing exponentially
 * during API Route usage.
 */
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  checkMongoURI(); // Check at connection time instead of import time
  
  if (cached.conn) {
    console.log('[Database] Using cached connection');
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    console.log('[Database] Connecting to MongoDB...');
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      console.log('[Database] Connected to MongoDB successfully');
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('[Database] Failed to connect to MongoDB:', e);
    throw e;
  }

  return cached.conn;
}

export const connectDB = dbConnect;
export default dbConnect;