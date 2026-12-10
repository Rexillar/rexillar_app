import mongoose from 'mongoose';
const GitHubAuditSchema = new mongoose.Schema({
  actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  action: { type: String, required: true }, repository: String, issueNumber: Number,
  request: { type: mongoose.Schema.Types.Mixed, default: {} }, result: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });
export default mongoose.models.GitHubAudit || mongoose.model('GitHubAudit', GitHubAuditSchema);
