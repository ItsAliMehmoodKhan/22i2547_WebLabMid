const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    minlength: [5, 'Title must be at least 5 characters'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [200, 'Description cannot exceed 200 characters'],
    trim: true,
  },
  priority: {
    type: String,
    enum: ['critical', 'high', 'medium'],
    required: [true, 'Priority is required'],
  },
  status: {
    type: String,
    enum: ['pending', 'active', 'completed'],
    default: 'pending',
  },
  minVolunteers: {
    type: Number,
    min: [1, 'Minimum volunteers must be at least 1'],
    default: 1,
  },
  requiredSkills: {
    type: [String],
    default: [],
  },
  assignedVolunteers: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Volunteer',
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Task', taskSchema);
