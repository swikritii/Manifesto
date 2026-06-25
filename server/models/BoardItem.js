const mongoose = require('mongoose');

const BoardItemSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['image', 'quote', 'sticker', 'goal_card', 'tag', 'decorative']
  },
  color: {
    type: String
  },
  content: {
    type: String
  },
  url: {
    type: String
  },
  emoji: {
    type: String
  },
  x: {
    type: Number,
    required: true
  },
  y: {
    type: Number,
    required: true
  },
  width: {
    type: Number,
    default: 150
  },
  rotation: {
    type: Number,
    default: 0
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

BoardItemSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    return ret;
  }
});

module.exports = mongoose.model('BoardItem', BoardItemSchema);
