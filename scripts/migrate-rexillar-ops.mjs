/* Preserves every existing task, date, and completion record. Run with --apply
   only after setting MONGODB_URI. Without it, the script verifies the migration
   plan and performs no writes. */
import mongoose from 'mongoose';
const apply = process.argv.includes('--apply');
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required.');
await mongoose.connect(process.env.MONGODB_URI);
const tasks = mongoose.connection.collection('tasks');
const users = mongoose.connection.collection('users');
const query = { $or: [{ inbox: { $exists: false } }, { scheduledFor: { $exists: false } }, { todayPriority: { $exists: false } }] };
const count = await tasks.countDocuments(query);
const userIndexes = await users.indexes();
const legacyGoogleIndex = userIndexes.find(index => index.name === 'primaryGoogleSubject_1' && !index.sparse);
console.log(JSON.stringify({ migration: 'rexillar-ops-v2', taskCandidates: count, requiresSparseGoogleIndex: Boolean(legacyGoogleIndex), mode: apply ? 'apply' : 'dry-run' }));
if (apply && count) await tasks.updateMany(query, { $set: { inbox: false }, $setOnInsert: {} });
if (apply && legacyGoogleIndex) {
  await users.dropIndex(legacyGoogleIndex.name);
  await users.createIndex({ primaryGoogleSubject: 1 }, { unique: true, sparse: true, name: 'primaryGoogleSubject_1' });
}
await mongoose.disconnect();
