import mongoose from 'mongoose';
const PersonalNoteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  text: { type: String, required: true, trim: true },
  githubUrl: { type: String, default: '' },
}, { timestamps: true });
export default mongoose.models.PersonalNote || mongoose.model('PersonalNote', PersonalNoteSchema);
