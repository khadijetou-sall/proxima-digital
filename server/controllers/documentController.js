const Document = require('../models/Document');

exports.getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.clientId) filter.clientId = req.query.clientId;
    if (req.query.projectId) filter.projectId = req.query.projectId;

    const documents = await Document.find(filter)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle')
      .sort({ createdAt: -1 });
    res.json({ documents });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getClientDocuments = async (req, res) => {
  try {
    const documents = await Document.find({ clientId: req.user.id })
      .populate('projectId', 'projectTitle')
      .sort({ createdAt: -1 });
    res.json({ documents });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle');
    if (!doc) return res.status(404).json({ message: 'Document introuvable.' });
    if (doc.clientId?._id?.toString() !== req.user.id && !req.isAdmin) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }
    res.json({ document: doc });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, type, category, clientId, projectId, fileUrl, fileName, fileSize, notes } = req.body;
    const doc = await Document.create({
      title, type, category: category || type,
      clientId: clientId || null, projectId: projectId || null,
      fileUrl: fileUrl || '', fileName: fileName || '', fileSize: fileSize || '',
      notes: notes || '', uploadedBy: req.user?.name || 'Admin',
    });

    const populated = await Document.findById(doc._id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle');

    res.status(201).json({ document: populated });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const doc = await Document.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document introuvable.' });
    res.json({ message: 'Document supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
