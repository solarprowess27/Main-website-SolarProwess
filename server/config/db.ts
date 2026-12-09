import mongoose, { type Mongoose } from 'mongoose';

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

declare global {
  var __solarProwessMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__solarProwessMongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.__solarProwessMongooseCache) {
  globalThis.__solarProwessMongooseCache = cached;
}

/**
 * Connects to MongoDB using a process-wide cached connection so Next.js hot reloads
 * and serverless invocations reuse the existing pool instead of leaking sockets.
 */
async function connectToDatabase(): Promise<Mongoose> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    throw new Error('MONGODB_URI environment variable is not configured.');
  }

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      })
      .catch((error: unknown) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectToDatabase;
