const Notification = require('../models/Notification');

exports.getMyNotifications = async (req, res) => {
  try {
    const filter = req.isAdmin
      ? { isAdmin: true }
      : { userId: req.user.id, isAdmin: false };

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ notifications });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const filter = req.isAdmin
      ? { isAdmin: true, read: false }
      : { userId: req.user.id, read: false };

    const count = await Notification.countDocuments(filter);
    res.json({ count });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const notification = await Notification.findByIdAndUpdate(id, { read: true }, { new: true });
    if (!notification) return res.status(404).json({ message: 'Notification introuvable.' });
    res.json({ notification });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    const filter = req.isAdmin
      ? { isAdmin: true, read: false }
      : { userId: req.user.id, read: false };

    await Notification.updateMany(filter, { read: true });
    res.json({ message: 'Toutes les notifications ont été marquées comme lues.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.createNotification = async (userId, isAdmin, type, title, message, link) => {
  try {
    await Notification.create({ userId, isAdmin, type, title, message, link });
  } catch {
  }
};
