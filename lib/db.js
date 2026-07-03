import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI;

/**
 * Global cache so that we don't create a new connection on every
 * hot-reload (dev) or every serverless invocation (production).
 * `global` survives module reloads in dev, which a plain module-level
 * variable would not.
 */
let cached = global._mongoose;

if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  // Already connected — reuse it.
  if (cached.conn) {
    return cached.conn;
  }

  // A connection attempt is already in flight — wait for it instead
  // of starting a second one.
  if (!cached.promise) {
    const opts = {
      bufferCommands: false, // fail fast instead of silently queuing queries
    };

    if (!MONGODB_URI) {
      throw new Error(
        "Missing MONGODB_URI environment variable. Add it to .env.local"
      );
    }

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null; // reset so the next call can retry
    throw err;
  }

  return cached.conn;
}

export default connectDB;
