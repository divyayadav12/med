const mongoose = require('mongoose');

let lastError = '';
async function connectDB() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    lastError = 'MONGO_URI env var is not set';
    console.warn('[db] MONGO_URI not set — running in demo/memory mode. Set it in server/.env for Mongoose persistence.');
    return false;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log('[db] MongoDB connected via Mongoose');
    return true;
  } catch (err) {
    lastError = String(err.message || err).replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[uri hidden]').slice(0, 300);
    console.error('[db] MongoDB connection failed, continuing in demo/memory mode:', err.message);
    return false;
  }
}

const dbReady = () => mongoose.connection.readyState === 1;

module.exports = { connectDB, dbReady, dbError: () => lastError };
