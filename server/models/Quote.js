const mongoose = require('mongoose');

const quoteItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
}, { _id: false });

const depositSchema = new mongoose.Schema({
  type: { type: String, enum: ['percentage', 'fixed'], default: 'percentage' },
  value: { type: Number, default: 0 },
}, { _id: false });

const quoteSchema = new mongoose.Schema({
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  number: {
    type: String,
    unique: true,
  },
  title: {
    type: String,
    default: 'Devis',
  },
  items: {
    type: [quoteItemSchema],
    default: [],
  },
  total: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'accepted', 'rejected', 'expired'],
    default: 'draft',
  },
  validityDate: {
    type: Date,
    default: null,
  },
  deliveryDelay: {
    type: String,
    default: '',
  },
  deposit: {
    type: depositSchema,
    default: { type: 'percentage', value: 0 },
  },
  paymentMethod: {
    type: String,
    default: '',
  },
  revisionTerms: {
    type: String,
    default: '',
  },
  paymentTerms: {
    type: String,
    default: '',
  },
  pdfUrl: {
    type: String,
    default: '',
  },
  notes: {
    type: String,
    default: '',
  },
  acceptedAt: {
    type: Date,
    default: null,
  },
  rejectedAt: {
    type: Date,
    default: null,
  },
  expiredAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

quoteSchema.pre('save', function (next) {
  this.total = this.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  next();
});

quoteSchema.pre('save', async function (next) {
  if (this.isNew && !this.number) {
    const count = await mongoose.model('Quote').countDocuments();
    this.number = `DEV-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Quote', quoteSchema);
