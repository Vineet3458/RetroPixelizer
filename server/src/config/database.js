import mongoose from 'mongoose';
import { config } from './env.js';

let isConnected = false;

function sanitizeErrorMessage(msg) {
  if (!msg) return 'Unknown error';
  // Redact any mongodb:// or mongodb+srv:// connection strings and password patterns
  return msg
    .replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, '[REDACTED_URI]')
    .replace(/(password|pass|pwd)=[^&\s]+/gi, '$1=[REDACTED]');
}

export async function connectDB() {
  const uri = config.mongoUri;

  if (!uri || uri === 'PASTE_YOUR_ATLAS_CONNECTION_STRING_HERE') {
    console.warn('[MongoDB] Notice: MONGODB_URI is set to placeholder.');
    console.warn('[MongoDB] Please paste your MongoDB Atlas connection string into server/.env to enable persistent database storage.');
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log('[MongoDB] Connected successfully to database.');
    return true;
  } catch (error) {
    isConnected = false;
    console.error('[MongoDB] Connection failed.');
    console.error('[MongoDB] Diagnosis & common causes:');
    console.error('  1. Password in connection string is still the placeholder <password> or incorrect.');
    console.error('  2. Atlas Network Access does not include your current IP address (add 0.0.0.0/0 or current IP in Atlas).');
    console.error('  3. Special characters in the database password must be URL-encoded (e.g., %40 for @).');
    console.error('  4. Missing database name in the connection string.');
    console.error(`  Sanitized error details: ${sanitizeErrorMessage(error.message)}`);
    return false;
  }
}

export function isDbConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

export { sanitizeErrorMessage };
