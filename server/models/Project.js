const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  author: { type: String, required: true },
  text: { type: String, required: true },
  isAdmin: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}, { _id: true });

const projectSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  projectTitle: {
    type: String,
    required: [true, 'Le titre du projet est requis'],
    trim: true,
  },
  projectType: {
    type: String,
    required: [true, 'Le type de projet est requis'],
    enum: [
      'site-vitrine', 'ecommerce', 'web-app', 'mobile-app', 'saas',
      'marketplace', 'crm', 'erp',
      'education', 'ecole-coranique', 'hopital', 'clinique',
      'restaurant', 'travel-agency', 'hotel', 'immobilier',
      'reservation', 'logistique', 'gestion-interne', 'custom',
    ],
  },
  description: {
    type: String,
    default: '',
  },
  urgency: {
    type: String,
    enum: ['urgent', 'normal', 'flexible'],
    default: 'normal',
  },
  status: {
    type: String,
    enum: ['pending', 'analysis', 'quotation', 'in_progress', 'testing', 'delivered', 'completed'],
    default: 'pending',
  },
  formData: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  comments: {
    type: [commentSchema],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

projectSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Project', projectSchema);
