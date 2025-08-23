import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || '';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
}

// Store connection state outside this module so another evaluation can reuse the active
// connection.
let cached: MongooseCache = global.mongooseCache || { conn: null, promise: null };

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

/**
 * Connect to MongoDB with connection pooling and caching.
 * If MONGODB_URI is not defined, returns null so the app can gracefully use the fallback DB.
 */
export async function connectMongo(): Promise<typeof mongoose | null> {
  if (!MONGODB_URI) {
    return null;
  }

  // Once connected, return the resolved instance without starting another server selection.
  if (cached.conn) {
    return cached.conn;
  }

  // Concurrent callers await the same connection attempt while the client starts.
  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      // The five-second limit bounds server selection. It does not impose
      // a five-second deadline on subsequent database queries.
      bufferCommands: false,
      serverSelectionTimeoutMS: 5000,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((m) => {
      console.log('Successfully connected to MongoDB database.');
      return m;
    }).catch((err) => {
      console.warn('MongoDB connection attempt failed:', err.message);
      // Clear the cached attempt so a later request can retry.
      cached.promise = null;
      return null as any;
    });
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    return null;
  }
}

export function isMongoConfigured(): boolean {
  return Boolean(MONGODB_URI && MONGODB_URI.trim().length > 0);
}
