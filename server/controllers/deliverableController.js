const Deliverable = require('../models/Deliverable');
const Project = require('../models/Project');

exports.getProjectDeliverables = async (req, res) => {
  try {
    const deliverables = await Deliverable.find({ projectId: req.params.projectId })
      .sort({ createdAt: -1 });
    res.json({ deliverables });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getClientDeliverables = async (req, res) => {
  try {
    const deliverables = await Deliverable.find({ clientId: req.user.id })
      .populate('projectId', 'projectTitle')
      .sort({ createdAt: -1 });
    res.json({ deliverables });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.projectId) filter.projectId = req.query.projectId;

    const deliverables = await Deliverable.find(filter)
      .populate('projectId', 'projectTitle')
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ deliverables });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const deliverable = await Deliverable.findById(req.params.id)
      .populate('projectId', 'projectTitle')
      .populate('clientId', 'name email');
    if (!deliverable) return res.status(404).json({ message: 'Livrable introuvable.' });
    if (deliverable.clientId._id.toString() !== req.user.id && !req.isAdmin) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }
    res.json({ deliverable });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { projectId, name, type, description, url, clientId } = req.body;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });

    const deliverable = await Deliverable.create({
      projectId,
      clientId: clientId || project.clientId,
      name,
      type: type || 'file',
      description: description || '',
      filePath: req.file ? req.file.path : '',
      url: url || '',
      size: req.file ? (req.file.size / 1024 / 1024).toFixed(1) + ' Mo' : '',
    });

    const populated = await Deliverable.findById(deliverable._id)
      .populate('projectId', 'projectTitle')
      .populate('clientId', 'name email');

    res.status(201).json({ deliverable: populated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.validate = async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['delivered', 'validated', 'revision_required'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Statut invalide.' });

    const update = { status };
    if (status === 'validated') update.validatedAt = new Date();

    const deliverable = await Deliverable.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('projectId', 'projectTitle')
      .populate('clientId', 'name email');

    if (!deliverable) return res.status(404).json({ message: 'Livrable introuvable.' });
    res.json({ deliverable });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const deliverable = await Deliverable.findByIdAndDelete(req.params.id);
    if (!deliverable) return res.status(404).json({ message: 'Livrable introuvable.' });
    res.json({ message: 'Livrable supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
