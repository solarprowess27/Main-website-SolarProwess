import mongoose, { type Mongoose } from 'mongoose';
import { TARGET_DATABASE_NAME } from '@/server/config/constants';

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

export class DatabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DatabaseConfigurationError';
  }
}

/**
 * Validates that MONGODB_URI is well-formed and does not point to a different database.
 * Connection strings are never echoed in error messages.
 */
export function assertValidMongoUri(mongoUri: string): void {
  if (!mongoUri.startsWith('mongodb://') && !mongoUri.startsWith('mongodb+srv://')) {
    throw new DatabaseConfigurationError(
      'MONGODB_URI must use a mongodb:// or mongodb+srv:// connection string.',
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(mongoUri);
  } catch {
    throw new DatabaseConfigurationError('MONGODB_URI is malformed.');
  }

  const pathDb = parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
  if (pathDb && pathDb !== TARGET_DATABASE_NAME) {
    throw new DatabaseConfigurationError(
      `MONGODB_URI must select the ${TARGET_DATABASE_NAME} database.`,
    );
  }
}

/**
 * Connects to MongoDB (solarprowess_db) using a process-wide cached connection so
 * Next.js hot reloads and Vercel serverless invocations reuse the existing pool.
 */
async function connectToDatabase(): Promise<Mongoose> {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    throw new DatabaseConfigurationError(
      'MONGODB_URI environment variable is not configured.',
    );
  }

  assertValidMongoUri(mongoUri);

  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (mongoose.connection.readyState === 0) {
    cached.conn = null;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoUri, {
        dbName: TARGET_DATABASE_NAME,
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10,
      })
      .catch((error: unknown) => {
        cached.promise = null;
        cached.conn = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

export default connectToDatabase;
