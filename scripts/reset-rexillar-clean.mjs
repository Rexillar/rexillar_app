/* Clean legacy OPS collections from MongoDB so only Rexillar HQ remains.
   Dry-run by default (performs zero writes).
   Pass --apply to delete legacy OPS collections.
   Pass --apply --full to also wipe Rexillar HQ workspace records (projects, tasks, cache, messages). */
import mongoose from 'mongoose';

const apply = process.argv.includes('--apply');
const full = process.argv.includes('--full');

if (!process.env.MONGODB_URI) {
  throw new Error('MONGODB_URI is required. Run with: node --env-file-if-exists=.env.local ./scripts/reset-rexillar-clean.mjs');
}

const LEGACY_COLLECTIONS = [
  'tasks',
  'personalnotes',
  'meetings',
  'people',
  'projects',
  'notes',
  'reviews',
  'goals',
  'decisions',
  'books',
  'colleges',
  'competitors',
  'connections',
  'forges',
  'gates',
  'calendars',
  'calendarplans',
  'gsoccommunities',
  'gsoccontributions',
  'gsocdatasets',
  'gsocevidences',
  'gsocexperiments',
  'gsocorganizations',
  'gsocprojectideas',
  'gsocprojects',
  'gsocproposals',
  'gsocskills',
];

const HQ_WORKSPACE_COLLECTIONS = [
  'organizationprojects',
  'organizationtasks',
  'organizationdecisions',
  'githubrecords',
  'githubaudits',
  'webhookdeliveries',
  'teammessages',
  'workspaceintegrations',
];

await mongoose.connect(process.env.MONGODB_URI);

const existing = new Set(
  (await mongoose.connection.db.listCollections().toArray()).map(c => c.name),
);

const targets = full ? [...LEGACY_COLLECTIONS, ...HQ_WORKSPACE_COLLECTIONS] : LEGACY_COLLECTIONS;
const summary = {};

for (const name of targets) {
  if (!existing.has(name)) continue;
  const col = mongoose.connection.collection(name);
  const count = await col.countDocuments();
  if (count > 0) {
    if (apply) {
      const res = await col.deleteMany({});
      summary[name] = { deleted: res.deletedCount };
    } else {
      summary[name] = { wouldDelete: count };
    }
  }
}

console.log(JSON.stringify({ mode: apply ? (full ? 'apply-full' : 'apply-legacy') : 'dry-run', summary }, null, 2));
await mongoose.disconnect();
