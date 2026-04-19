import mongoose from 'mongoose';

const emailSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: [true, 'Please add a subject'],
  },
  body: {
    type: String,
    required: [true, 'Please add a body'],
  },
  recipient: {
    type: String,
    required: [true, 'Please add a recipient'],
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed'],
    default: 'pending',
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  error: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('Email', emailSchema);
