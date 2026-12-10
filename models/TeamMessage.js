import mongoose from 'mongoose';

const TeamMessageSchema = new mongoose.Schema({
  channel: { type: String, default: 'team-work', trim: true, lowercase: true, maxlength: 40, index: true },
  body: { type: String, required: true, trim: true, maxlength: 4000 },
  githubUrl: { type: String, default: '', trim: true, maxlength: 2048 },
  authorUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  authorName: { type: String, required: true, trim: true, maxlength: 120 },
  authorGithubLogin: { type: String, default: '', trim: true, lowercase: true, maxlength: 100 },
}, { timestamps: true });

TeamMessageSchema.index({ channel: 1, createdAt: -1 });
export default mongoose.models.TeamMessage || mongoose.model('TeamMessage', TeamMessageSchema);
