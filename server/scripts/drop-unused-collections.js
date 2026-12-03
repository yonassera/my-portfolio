/**
 * Run once to drop Experience, Achievement, LearningItem collections.
 * Usage: node scripts/drop-unused-collections.js
 */
import 'dotenv/config';
import mongoose from 'mongoose';

const MONGO_URI = process.env.MONGODB_URI;
if (!MONGO_URI) { console.error('MONGODB_URI not set'); process.exit(1); }

await mongoose.connect(MONGO_URI);
const db = mongoose.connection.db;

const KEEP = new Set(['profiles', 'projects', 'skills', 'messages']);
const cols = await db.listCollections().toArray();
for (const { name } of cols) {
  if (!KEEP.has(name) && !name.startsWith('system.')) {
    await db.dropCollection(name);
    console.log(`Dropped unused collection: ${name}`);
  } else {
    console.log(`Kept: ${name}`);
  }
}

await mongoose.disconnect();
console.log('Done.');
