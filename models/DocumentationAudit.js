import mongoose from 'mongoose';

const DocumentationAuditSchema = new mongoose.Schema({
  organization: { type: String, required: true, default: 'Rexillar', index: true },
  repository: { type: String, required: true, trim: true },
  filePath: { type: String, required: true, trim: true },
  actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  actorGithubLogin: { type: String, default: '', trim: true, lowercase: true },
  action: { type: String, required: true, trim: true },
  outcome: { type: String, enum: ['SUCCESS', 'CONFLICT', 'DENIED', 'ERROR'], default: 'SUCCESS' },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

DocumentationAuditSchema.index({ organization: 1, repository: 1, createdAt: -1 });

export default mongoose.models.DocumentationAudit ||
  mongoose.model('DocumentationAudit', DocumentationAuditSchema);
