import mongoose from 'mongoose';

const healthRemarkSchema = new mongoose.Schema({
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    required: true
  },
  date: {
    type: String, // YYYY-MM-DD
    required: true
  },
  feverStatus: { type: String, required: true },
  coldSymptoms: { type: String, required: true },
  mood: { type: String, required: true },
  appetite: { type: String, required: true },
  energyLevel: { type: String, required: true },
  sleepQuality: { type: String, required: true },
  bathroomNotes: { type: String, required: true },
  injuryReports: { type: String, default: 'None' },
  generalWellnessNotes: { type: String, default: '' },
  loggedBy: { type: String, required: true }
}, {
  timestamps: true
});

// Ensure a single log per child per day in MongoDB
healthRemarkSchema.index({ childId: 1, date: 1 }, { unique: true });

export const HealthRemark = mongoose.models.HealthRemark || mongoose.model('HealthRemark', healthRemarkSchema);
