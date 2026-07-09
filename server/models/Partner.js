const mongoose = require('mongoose');

const partnerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  name: {
    type: String,
    required: [true, 'Le nom est requis'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'L\'email est requis'],
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    enum: [
      'developer', 'designer', 'videographer', 'photographer',
      'travel_agency', 'caterer', 'event_organizer', 'consultant', 'freelance', 'other',
    ],
    required: [true, 'Le type de partenaire est requis'],
  },
  typeLabel: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  portfolio: {
    type: String,
    default: '',
  },
  documents: [{
    name: { type: String },
    url: { type: String },
  }],
  skills: {
    type: [String],
    default: [],
  },
  website: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  notes: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Partner', partnerSchema);
