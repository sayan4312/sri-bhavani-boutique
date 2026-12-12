import mongoose from 'mongoose';

const newsletterSchema = new mongoose.Schema({
  email: { type: String, required: true, lowercase: true, trim: true, unique: true },
  subscribedAt: { type: Date, default: Date.now }
});

export default mongoose.models.Newsletter || mongoose.model('Newsletter', newsletterSchema);
