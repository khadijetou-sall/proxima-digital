const User = require('../models/User');
const Admin = require('../models/Admin');

exports.getProfile = async (req, res) => {
  try {
    if (req.isAdmin) {
      const admin = await Admin.findById(req.user.id);
      if (!admin) return res.status(404).json({ message: 'Administrateur introuvable.' });
      return res.json({ profile: { id: admin._id, name: admin.name, email: admin.email, role: admin.role, isAdmin: true } });
    }
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    res.json({ profile: { id: user._id, name: user.name, email: user.email, role: user.role, isAdmin: false } });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, company } = req.body;
    if (req.isAdmin) {
      const admin = await Admin.findById(req.user.id);
      if (!admin) return res.status(404).json({ message: 'Administrateur introuvable.' });
      if (name) admin.name = name;
      if (email) admin.email = email;
      await admin.save();
      return res.json({ profile: { id: admin._id, name: admin.name, email: admin.email, role: admin.role, isAdmin: true } });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone !== undefined) user.phone = phone;
    if (company !== undefined) user.company = company;
    await user.save();
    res.json({ profile: { id: user._id, name: user.name, email: user.email, role: user.role, isAdmin: false } });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (req.isAdmin) {
      const admin = await Admin.findById(req.user.id).select('+password');
      if (!admin) return res.status(404).json({ message: 'Administrateur introuvable.' });
      const isMatch = await admin.comparePassword(currentPassword);
      if (!isMatch) return res.status(400).json({ message: 'Mot de passe actuel incorrect.' });
      admin.password = newPassword;
      await admin.save();
    } else {
      const user = await User.findById(req.user.id).select('+password');
      if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) return res.status(400).json({ message: 'Mot de passe actuel incorrect.' });
      user.password = newPassword;
      await user.save();
    }
    res.json({ message: 'Mot de passe mis à jour.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
