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

const toDrop = ['experiences', 'achievements', 'learningitems'];
for (const col of toDrop) {
  const exists = await db.listCollections({ name: col }).hasNext();
  if (exists) {
    await db.dropCollection(col);
    console.log(`Dropped: ${col}`);
  } else {
    console.log(`Not found (skipped): ${col}`);
  }
}

await mongoose.disconnect();
console.log('Done.');
