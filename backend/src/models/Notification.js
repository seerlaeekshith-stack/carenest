import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['allergy', 'medicine', 'emergency', 'wellness', 'system'],
    default: 'system'
  },
  childId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Child',
    default: null
  },
  read: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
