const Partner = require('../models/Partner');
const User = require('../models/User');

exports.getAll = async (req, res) => {
  try {
    const partners = await Partner.find().sort({ createdAt: -1 });
    res.json({ partners });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const partner = await Partner.findById(req.params.id);
    if (!partner) return res.status(404).json({ message: 'Partenaire introuvable.' });
    res.json({ partner });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.apply = async (req, res) => {
  try {
    const { name, email, phone, type, description, portfolio, website } = req.body;

    const existing = await Partner.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Vous avez déjà soumis une candidature.' });

    const documents = (req.files || []).map((f) => ({
      name: f.originalname,
      url: `/uploads/${f.filename}`,
    }));

    const partner = await Partner.create({
      name, email, phone, type, typeLabel: type,
      description, portfolio, website,
      documents,
      status: 'pending',
    });

    res.status(201).json({ partner });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const valid = ['pending', 'approved', 'rejected'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Statut invalide.' });

    const partner = await Partner.findByIdAndUpdate(
      req.params.id,
      { status, notes: notes || '' },
      { new: true }
    );

    if (!partner) return res.status(404).json({ message: 'Partenaire introuvable.' });

    if (status === 'approved' && !partner.userId) {
      const tempPass = Math.random().toString(36).slice(-8);
      const user = await User.create({
        name: partner.name,
        email: partner.email,
        password: tempPass,
        role: 'partner',
      });
      partner.userId = user._id;
      await partner.save();
    }

    res.json({ partner });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, email, phone, type, description, portfolio, skills, website, notes } = req.body;
    const partner = await Partner.findById(req.params.id);
    if (!partner) return res.status(404).json({ message: 'Partenaire introuvable.' });

    if (name !== undefined) partner.name = name;
    if (email !== undefined) partner.email = email;
    if (phone !== undefined) partner.phone = phone;
    if (type !== undefined) partner.type = type;
    if (description !== undefined) partner.description = description;
    if (portfolio !== undefined) partner.portfolio = portfolio;
    if (skills !== undefined) partner.skills = skills;
    if (website !== undefined) partner.website = website;
    if (notes !== undefined) partner.notes = notes;

    await partner.save();
    res.json({ partner });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const partner = await Partner.findByIdAndDelete(req.params.id);
    if (!partner) return res.status(404).json({ message: 'Partenaire introuvable.' });
    if (partner.userId) await User.findByIdAndDelete(partner.userId);
    res.json({ message: 'Partenaire supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const [pending, approved, rejected, total] = await Promise.all([
      Partner.countDocuments({ status: 'pending' }),
      Partner.countDocuments({ status: 'approved' }),
      Partner.countDocuments({ status: 'rejected' }),
      Partner.countDocuments(),
    ]);
    res.json({ stats: { total, pending, approved, rejected } });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
