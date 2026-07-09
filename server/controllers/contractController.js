const Contract = require('../models/Contract');

exports.getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;

    const contracts = await Contract.find(filter)
      .populate('clientId', 'name email')
      .populate('partnerId', 'name email type')
      .populate('projectId', 'projectTitle')
      .sort({ createdAt: -1 });
    res.json({ contracts });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getClientContracts = async (req, res) => {
  try {
    const contracts = await Contract.find({ clientId: req.user.id })
      .populate('projectId', 'projectTitle')
      .sort({ createdAt: -1 });
    res.json({ contracts });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const contract = await Contract.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('partnerId', 'name email type')
      .populate('projectId', 'projectTitle');
    if (!contract) return res.status(404).json({ message: 'Contrat introuvable.' });
    if (contract.clientId?._id?.toString() !== req.user.id && !req.isAdmin) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }
    res.json({ contract });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, type, contractType, clientId, partnerId, projectId, content, notes } = req.body;
    const contract = await Contract.create({
      title, type, contractType: contractType || 'service',
      clientId: clientId || null, partnerId: partnerId || null,
      projectId: projectId || null, content, notes: notes || '',
    });

    const populated = await Contract.findById(contract._id)
      .populate('clientId', 'name email')
      .populate('partnerId', 'name email type')
      .populate('projectId', 'projectTitle');

    res.status(201).json({ contract: populated });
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
    const { title, content, status, notes } = req.body;
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ message: 'Contrat introuvable.' });

    if (title !== undefined) contract.title = title;
    if (content !== undefined) contract.content = content;
    if (notes !== undefined) contract.notes = notes;
    if (status !== undefined) {
      const valid = ['draft', 'sent', 'signed', 'archived'];
      if (!valid.includes(status)) return res.status(400).json({ message: 'Statut invalide.' });
      contract.status = status;
    }

    await contract.save();

    const populated = await Contract.findById(contract._id)
      .populate('clientId', 'name email')
      .populate('partnerId', 'name email type')
      .populate('projectId', 'projectTitle');

    res.json({ contract: populated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.sign = async (req, res) => {
  try {
    const { signature } = req.body;
    const contract = await Contract.findById(req.params.id);
    if (!contract) return res.status(404).json({ message: 'Contrat introuvable.' });
    if (contract.status === 'archived') return res.status(400).json({ message: 'Le contrat est archivé.' });

    const signatory = req.isAdmin ? 'Admin' : req.user.name;

    contract.signatures.push({
      signatory,
      signedAt: new Date(),
      ip: req.ip || '',
      signature: signature || '',
    });

    if (req.isAdmin) contract.signedByAdmin = true;
    else contract.signedByClient = true;

    if (contract.signedByAdmin && contract.signedByClient) {
      contract.status = 'signed';
    } else {
      contract.status = 'sent';
    }

    await contract.save();

    const populated = await Contract.findById(contract._id)
      .populate('clientId', 'name email')
      .populate('partnerId', 'name email type')
      .populate('projectId', 'projectTitle');

    res.json({ contract: populated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const contract = await Contract.findByIdAndDelete(req.params.id);
    if (!contract) return res.status(404).json({ message: 'Contrat introuvable.' });
    res.json({ message: 'Contrat supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
