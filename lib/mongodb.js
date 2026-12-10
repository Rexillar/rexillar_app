import mongoose from 'mongoose';

// Atlas SRV DNS is refused on this Windows network. Keep the secret in the normal
// MONGODB_URI variable, but use the cluster's direct replica hosts at runtime.
function toDirectAtlasUri(uri) {
  if (!uri.startsWith('mongodb+srv://')) return uri;

  const match = uri.match(/^mongodb\+srv:\/\/([^@]+)@[^/]+(\/[^?]*)?(?:\?.*)?$/);
  if (!match) return uri;

  const credentials = match[1];
  const databasePath = match[2] || '/';
  const hosts = [
    'ac-zl7maal-shard-00-00.nwvcndr.mongodb.net:27017',
    'ac-zl7maal-shard-00-01.nwvcndr.mongodb.net:27017',
    'ac-zl7maal-shard-00-02.nwvcndr.mongodb.net:27017',
  ].join(',');

  return `mongodb://${credentials}@${hosts}${databasePath}?tls=true&authSource=admin&replicaSet=atlas-4n95ms-shard-0&retryWrites=true&w=majority`;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  // Do not validate configuration while Next.js is collecting route metadata.
  // Vercel builds import route modules before a request is served, and its
  // environment variables belong in the project settings, not .env.local.
  const sourceUri = process.env.MONGODB_URI;
  if (!sourceUri) {
    throw new Error('MongoDB is not configured. Set MONGODB_URI in the deployment environment.');
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = mongoose.connect(toDirectAtlasUri(sourceUri), opts).then((mongooseInstance) => {
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

export default dbConnect;
