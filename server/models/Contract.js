const mongoose = require('mongoose');

const signatureSchema = new mongoose.Schema({
  signatory: { type: String, required: true },
  signedAt: { type: Date, default: Date.now },
  ip: { type: String, default: '' },
  signature: { type: String, default: '' },
}, { _id: false });

const contractSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre est requis'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['client', 'partner', 'collaborator'],
    required: true,
  },
  contractType: {
    type: String,
    enum: ['service', 'development', 'maintenance', 'collaboration', 'other'],
    default: 'service',
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  partnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Partner',
    default: null,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    default: null,
  },
  content: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'signed', 'archived'],
    default: 'draft',
  },
  signatures: {
    type: [signatureSchema],
    default: [],
  },
  signedByClient: {
    type: Boolean,
    default: false,
  },
  signedByAdmin: {
    type: Boolean,
    default: false,
  },
  pdfUrl: {
    type: String,
    default: '',
  },
  notes: {
    type: String,
    default: '',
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

contractSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Contract', contractSchema);
