// Boots the real server against an in-memory MongoDB (dev/test helper).
// Usage: node scripts/dev-memory.js
import { MongoMemoryServer } from 'mongodb-memory-server';

const mongod = await MongoMemoryServer.create();
process.env.MONGODB_URI = mongod.getUri('portfolio');
process.env.SESSION_SECRET ||= 'dev-secret-change-me';
process.env.ADMIN_EMAIL ||= 'you@gmail.com';
process.env.ADMIN_PASSWORD ||= 'admin123';
process.env.PORT ||= '5001';
process.env.CLIENT_URL ||= 'http://localhost:5173';

console.log('In-memory MongoDB at', process.env.MONGODB_URI);
await import('../src/server.js');
