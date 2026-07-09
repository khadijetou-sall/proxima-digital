const Project = require('../models/Project');

exports.getClientProjects = async (req, res) => {
  try {
    const projects = await Project.find({ clientId: req.user.id }).sort({ createdAt: -1 });
    res.json({ projects });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('clientId', 'name email');
    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });
    if (project.clientId._id.toString() !== req.user.id && !req.isAdmin) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }
    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { projectTitle, projectType, description, urgency, formData } = req.body;
    const clientId = req.isAdmin ? req.body.clientId : req.user.id;

    const project = await Project.create({
      clientId,
      projectTitle,
      projectType,
      description: description || '',
      urgency: urgency || 'normal',
      formData: formData || {},
    });

    const populated = await Project.findById(project._id)
      .populate('clientId', 'name email');

    res.status(201).json({ project: populated });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.update = async (req, res) => {
  try {
    const allowed = ['projectTitle', 'description', 'urgency', 'formData'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });
    if (project.clientId.toString() !== req.user.id && !req.isAdmin) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    Object.assign(project, updates);
    await project.save();

    const populated = await Project.findById(project._id)
      .populate('clientId', 'name email');

    res.json({ project: populated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { progress } = req.body;
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { progress: Math.min(100, Math.max(0, progress)), updatedAt: new Date() },
      { new: true }
    ).populate('clientId', 'name email');
    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });
    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'analysis', 'quotation', 'in_progress', 'testing', 'delivered', 'completed'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Statut invalide.' });

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: new Date() },
      { new: true }
    ).populate('clientId', 'name email');

    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });
    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: 'Le commentaire est requis.' });

    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });
    if (project.clientId.toString() !== req.user.id && !req.isAdmin) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }

    project.comments.push({
      author: req.user.name,
      text: text.trim(),
      isAdmin: req.isAdmin || false,
    });

    await project.save();

    const populated = await Project.findById(project._id)
      .populate('clientId', 'name email');

    res.status(201).json({ project: populated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.projectType) filter.projectType = req.query.projectType;

    const projects = await Project.find(filter)
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ projects });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getByType = async (req, res) => {
  try {
    const projects = await Project.find({ projectType: req.params.projectType })
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });
    res.json({ projects });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.delete = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });
    res.json({ message: 'Projet supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
