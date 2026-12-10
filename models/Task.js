import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  project: { type: String, default: '' },
  area: { type: String, enum: ['Academic', 'Entrepreneur', 'Personal', 'GATE', 'College', 'anyrise', 'Learning', 'Health', 'Communication', ''], default: '' },
  priority: { type: String, enum: ['P0', 'P1', 'P2', 'P3'], default: 'P1' },
  starred: { type: Boolean, default: false },
  deadline: { type: Date },
  // A work session is intentionally separate from a real deadline. Moving a
  // session must never silently move the commitment it supports.
  scheduledFor: { type: Date, default: null, index: true },
  todayPriority: { type: Number, min: 1, max: 3, default: null },
  inbox: { type: Boolean, default: true, index: true },
  workspaceLink: { type: String, default: '' },
  // A client-generated capture key makes retried widget creates idempotent.
  captureId: { type: String, default: null },
  estimatedDuration: { type: Number, default: 30 }, // minutes
  energyLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' },
  status: { type: String, enum: ['TODO', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'CANCELLED'], default: 'TODO' },
  owner: { type: String, default: 'Me' },
  dependencies: [{ type: String }],
  recurrence: { type: String, enum: ['none', 'daily', 'weekly', 'monthly', 'custom'], default: 'none' },
  recurrenceCustom: { type: String, default: '' },
  tags: [{ type: String }],
  notes: { type: String, default: '' },
  blockedReason: { type: String, default: '' },
  blockedBy: { type: String, default: '' },
  followUpDate: { type: Date },
  completedAt: { type: Date },
  sourceEmailLinkId: { type: mongoose.Schema.Types.ObjectId, ref: 'EmailTaskLink', default: null },
  notificationIds: [{ type: Number, default: [] }],
  deletedAt: { type: Date, default: null },
}, { timestamps: true });

TaskSchema.index({ userId: 1, captureId: 1 }, { unique: true, sparse: true });

export default mongoose.models.Task || mongoose.model('Task', TaskSchema);
