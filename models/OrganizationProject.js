import mongoose from 'mongoose';

const OrganizationProjectSchema = new mongoose.Schema({
  organization: { type: String, required: true, default: 'Rexillar', index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  identifier: { type: String, required: true, trim: true, uppercase: true, maxlength: 16 },
  description: { type: String, default: '', trim: true, maxlength: 2000 },
  status: { type: String, enum: ['PROPOSED', 'PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'ARCHIVED'], default: 'PLANNED', index: true },
  health: { type: String, enum: ['ON_TRACK', 'AT_RISK', 'BLOCKED', 'UNKNOWN'], default: 'UNKNOWN' },
  ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  ownerGithubLogin: { type: String, default: '', trim: true, lowercase: true, maxlength: 100 },
  repositoryNames: { type: [String], default: [] },
  targetDate: { type: Date, default: null },
  archivedAt: { type: Date, default: null },
}, { timestamps: true });

OrganizationProjectSchema.index({ organization: 1, identifier: 1 }, { unique: true });
OrganizationProjectSchema.index({ organization: 1, status: 1, updatedAt: -1 });

export default mongoose.models.OrganizationProject || mongoose.model('OrganizationProject', OrganizationProjectSchema);
