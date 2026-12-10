import mongoose from 'mongoose';

const DocumentationDraftSchema = new mongoose.Schema({
  organization: { type: String, required: true, default: 'Rexillar', index: true },
  repository: { type: String, required: true, trim: true, index: true },
  filePath: { type: String, required: true, trim: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  content: { type: String, default: '', maxlength: 200000 },
  baseSha: { type: String, default: '', trim: true },
  status: {
    type: String,
    enum: ['DRAFT', 'IN_REVIEW', 'CHANGES_REQUESTED', 'APPROVED', 'PUBLISHED', 'ARCHIVED'],
    default: 'DRAFT',
    index: true,
  },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  ownerGithubLogin: { type: String, default: '', trim: true, lowercase: true },
  reviewers: { type: [String], default: [] },
  branchName: { type: String, default: '' },
  prNumber: { type: Number, default: null },
  prUrl: { type: String, default: '' },
  publishedSha: { type: String, default: '' },
  lastApprovedAt: { type: Date, default: null },
}, { timestamps: true });

DocumentationDraftSchema.index({ organization: 1, repository: 1, filePath: 1 }, { unique: true });

export default mongoose.models.DocumentationDraft ||
  mongoose.model('DocumentationDraft', DocumentationDraftSchema);
