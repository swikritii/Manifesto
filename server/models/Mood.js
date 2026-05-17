const mongoose = require('mongoose');

const MoodSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mood: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
    default: 3
  },
  note: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    required: true
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Enforce one mood entry per user per day
MoodSchema.index({ user_id: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Mood', MoodSchema);
