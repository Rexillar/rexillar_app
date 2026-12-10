import mongoose from 'mongoose';

const ArchitectureSnapshotSchema = new mongoose.Schema({
  organization: { type: String, required: true, default: 'Rexillar', index: true },
  repository: { type: String, required: true, trim: true, index: true },
  commitSha: { type: String, required: true, trim: true },
  mode: { type: String, default: 'tech-stack' },
  nodeCount: { type: Number, default: 0 },
  edgeCount: { type: Number, default: 0 },
  nodes: { type: [mongoose.Schema.Types.Mixed], default: [] },
  edges: { type: [mongoose.Schema.Types.Mixed], default: [] },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

ArchitectureSnapshotSchema.index({ organization: 1, repository: 1, createdAt: -1 });

export default mongoose.models.ArchitectureSnapshot ||
  mongoose.model('ArchitectureSnapshot', ArchitectureSnapshotSchema);
