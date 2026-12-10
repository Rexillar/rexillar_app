import mongoose from 'mongoose';

const OrganizationDocumentSchema = new mongoose.Schema({
  organization: { type: String, required: true, default: 'Rexillar', index: true },
  sourceRepository: { type: String, default: '' },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'OrganizationProject', default: null, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  category: { type: String, enum: ['RUNBOOK', 'ARCHITECTURE', 'ONBOARDING', 'SPEC', 'GENERAL'], default: 'GENERAL', index: true },
  content: { type: String, default: '', maxlength: 50000 },
  authorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  authorGithubLogin: { type: String, default: '', trim: true, lowercase: true, maxlength: 100 },
}, { timestamps: true });

OrganizationDocumentSchema.index({ organization: 1, updatedAt: -1 });

export default mongoose.models.OrganizationDocument ||
  mongoose.model('OrganizationDocument', OrganizationDocumentSchema);
