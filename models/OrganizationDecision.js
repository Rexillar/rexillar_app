import mongoose from 'mongoose';

const OrganizationDecisionSchema = new mongoose.Schema({
  organization: { type: String, required: true, default: 'Rexillar', index: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'OrganizationProject', default: null, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  context: { type: String, default: '', trim: true, maxlength: 4000 },
  alternatives: { type: String, default: '', trim: true, maxlength: 4000 },
  decision: { type: String, required: true, trim: true, maxlength: 4000 },
  rationale: { type: String, default: '', trim: true, maxlength: 4000 },
  status: { type: String, enum: ['PROPOSED', 'ACCEPTED', 'SUPERSEDED'], default: 'PROPOSED', index: true },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  ownerGithubLogin: { type: String, default: '', trim: true, lowercase: true, maxlength: 100 },
  linkedGitHubUrl: { type: String, default: '', trim: true, maxlength: 500 },
}, { timestamps: true });

OrganizationDecisionSchema.index({ organization: 1, createdAt: -1 });

export default mongoose.models.OrganizationDecision ||
  mongoose.model('OrganizationDecision', OrganizationDecisionSchema);
