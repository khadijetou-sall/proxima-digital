const mongoose = require('mongoose');

const deliverableSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  clientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['file', 'image', 'link', 'apk', 'ios', 'website', 'documentation', 'source', 'mockup'],
    default: 'file',
  },
  description: {
    type: String,
    default: '',
  },
  filePath: {
    type: String,
    default: '',
  },
  url: {
    type: String,
    default: '',
  },
  size: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['delivered', 'validated', 'revision_required'],
    default: 'delivered',
  },
  validatedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Deliverable', deliverableSchema);
