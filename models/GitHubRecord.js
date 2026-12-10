import mongoose from 'mongoose';

const GitHubRecordSchema = new mongoose.Schema({
  org: { type: String, required: true, index: true },
  kind: { type: String, enum: ['issue', 'pull', 'milestone'], required: true, index: true },
  repository: { type: String, required: true, index: true },
  githubId: { type: Number, required: true },
  number: { type: Number, required: true },
  title: { type: String, required: true },
  url: { type: String, required: true },
  state: { type: String, default: 'open' },
  labels: { type: [String], default: [] },
  assignees: { type: [String], default: [] },
  milestone: { type: String, default: '' },
  requestedReviewers: { type: [String], default: [] },
  updatedAtGitHub: { type: Date, default: null },
  payload: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });
GitHubRecordSchema.index({ org: 1, kind: 1, repository: 1, githubId: 1 }, { unique: true });
export default mongoose.models.GitHubRecord || mongoose.model('GitHubRecord', GitHubRecordSchema);
