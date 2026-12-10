import mongoose from 'mongoose';

const WorkspaceMemberSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  role: { type: String, enum: ['ADMIN', 'MAINTAINER', 'CONTRIBUTOR'], default: 'CONTRIBUTOR' },
  githubLogin: { type: String, default: '', trim: true, lowercase: true },
  approvedAt: { type: Date, default: null },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  optedInSkills: { type: [String], default: [] },
  availability: { type: String, default: '' },
}, { timestamps: true });
export default mongoose.models.WorkspaceMember || mongoose.model('WorkspaceMember', WorkspaceMemberSchema);
