const Task = require('../models/Task');

exports.getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.projectId) filter.projectId = req.query.projectId;
    if (req.query.assignedTo) filter.assignedTo = req.query.assignedTo;

    const tasks = await Task.find(filter)
      .populate('projectId', 'projectTitle')
      .sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('projectId', 'projectTitle');
    if (!task) return res.status(404).json({ message: 'Tâche introuvable.' });
    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { projectId, title, description, assignedTo, priority, dueDate, checklist } = req.body;
    const task = await Task.create({
      projectId: projectId || null,
      title, description: description || '',
      assignedTo: assignedTo || '',
      priority: priority || 'medium',
      dueDate: dueDate || null,
      checklist: checklist || [],
      createdBy: req.user?.name || 'Admin',
    });

    const populated = await Task.findById(task._id)
      .populate('projectId', 'projectTitle');

    res.status(201).json({ task: populated });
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
    const allowed = ['title', 'description', 'assignedTo', 'status', 'priority', 'dueDate', 'checklist', 'projectId'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });
    updates.updatedAt = new Date();

    const task = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('projectId', 'projectTitle');

    if (!task) return res.status(404).json({ message: 'Tâche introuvable.' });
    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Tâche introuvable.' });
    res.json({ message: 'Tâche supprimée.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
