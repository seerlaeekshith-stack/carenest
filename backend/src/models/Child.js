import mongoose from 'mongoose';

const allergySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Food', 'Medicine', 'Environmental', 'Other'],
    required: true
  },
  name: { type: String, required: true },
  severity: {
    type: String,
    enum: ['Mild', 'Moderate', 'Severe'],
    required: true
  },
  notes: { type: String, default: '' }
});

const medicalConditionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  notes: { type: String, default: '' }
});

const vaccinationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  status: {
    type: String,
    enum: ['Completed', 'Due', 'Overdue', 'Skipped'],
    default: 'Due'
  },
  date: { type: String, default: '' }
});

const medicineLogSchema = new mongoose.Schema({
  date: { type: String, required: true }, // YYYY-MM-DD
  time: { type: String, required: true }, // HH:MM AM/PM
  administeredBy: { type: String, required: true }, // Teacher name
  status: { type: String, enum: ['Given', 'Missed', 'Refused'], default: 'Given' }
});

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dosage: { type: String, required: true },
  timing: { type: String, required: true }, // e.g. "12:00 PM", "After Lunch"
  frequency: { type: String, required: true }, // e.g. "Once Daily", "As Needed"
  startDate: { type: String, required: true }, // YYYY-MM-DD
  endDate: { type: String, required: true }, // YYYY-MM-DD
  instructions: { type: String, default: '' },
  status: { type: String, enum: ['Active', 'Completed', 'Discontinued'], default: 'Active' },
  logs: [medicineLogSchema]
});

const emergencyContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  relationship: { type: String, required: true },
  phone: { type: String, required: true }
});

const childSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true },
  gender: { type: String, required: true },
  dob: { type: String, required: true }, // YYYY-MM-DD
  parentName: { type: String, required: true },
  parentEmail: { type: String, required: true },
  parentPhone: { type: String, required: true },
  address: { type: String, required: true },
  bloodGroup: { type: String, required: true },
  height: { type: Number, default: 0 }, // in cm
  weight: { type: Number, default: 0 }, // in kg
  allergies: [allergySchema],
  medicalConditions: [medicalConditionSchema],
  vaccinations: [vaccinationSchema],
  medicines: [medicineSchema],
  doctorName: { type: String, default: '' },
  doctorPhone: { type: String, default: '' },
  emergencyContacts: [emergencyContactSchema],
  avatarUrl: { type: String, default: '' }
}, {
  timestamps: true
});

export const Child = mongoose.models.Child || mongoose.model('Child', childSchema);
