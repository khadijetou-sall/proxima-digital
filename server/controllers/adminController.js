const User = require('../models/User');
const Project = require('../models/Project');
const ContactRequest = require('../models/ContactRequest');
const NewsletterSubscriber = require('../models/NewsletterSubscriber');
const Quote = require('../models/Quote');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Task = require('../models/Task');
const Partner = require('../models/Partner');
const Contract = require('../models/Contract');
const Document = require('../models/Document');
const Deliverable = require('../models/Deliverable');

exports.getClients = async (req, res) => {
  try {
    const clients = await User.find({ role: 'client' }).sort({ createdAt: -1 });
    const clientsWithCount = await Promise.all(
      clients.map(async (c) => {
        const projectCount = await Project.countDocuments({ clientId: c._id });
        return { ...c.toObject(), projectCount };
      })
    );
    res.json({ clients: clientsWithCount });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getClientById = async (req, res) => {
  try {
    const client = await User.findById(req.params.id);
    if (!client) return res.status(404).json({ message: 'Client introuvable.' });
    const projects = await Project.find({ clientId: client._id }).sort({ createdAt: -1 });
    const quotes = await Quote.find({ clientId: client._id }).sort({ createdAt: -1 });
    const invoices = await Invoice.find({ clientId: client._id }).sort({ createdAt: -1 });
    res.json({ client, projects, quotes, invoices });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getCollaborators = async (req, res) => {
  try {
    const collaborators = await User.find({ role: 'collaborator' }).sort({ createdAt: -1 });
    res.json({ collaborators });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.createCollaborator = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Cet email est déjà utilisé.' });
    const collaborator = await User.create({ name, email, password, phone, role: 'collaborator' });
    res.status(201).json({ collaborator });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.removeCollaborator = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'Collaborateur introuvable.' });
    res.json({ message: 'Collaborateur supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.removeClient = async (req, res) => {
  try {
    const client = await User.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).json({ message: 'Client introuvable.' });
    await Project.deleteMany({ clientId: client._id });
    await Quote.deleteMany({ clientId: client._id });
    await Invoice.deleteMany({ clientId: client._id });
    res.json({ message: 'Client et ses données supprimés.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    const [
      totalClients, totalPartners, totalCollaborators,
      totalProjects, inProgressProjects, completedProjects,
      totalQuotes, acceptedQuotes, rejectedQuotes,
      totalInvoices, paidInvoices, unpaidInvoices,
      totalPayments, totalRevenue,
      monthlyRevenue, yearlyRevenue,
      totalTasks, doneTasks,
      totalContracts, totalDocuments, totalDeliverables,
    ] = await Promise.all([
      User.countDocuments({ role: 'client', isActive: true }),
      Partner.countDocuments({ status: 'approved' }),
      User.countDocuments({ role: 'collaborator', isActive: true }),
      Project.countDocuments(),
      Project.countDocuments({ status: { $in: ['in_progress', 'testing'] } }),
      Project.countDocuments({ status: 'completed' }),
      Quote.countDocuments(),
      Quote.countDocuments({ status: 'accepted' }),
      Quote.countDocuments({ status: 'rejected' }),
      Invoice.countDocuments(),
      Invoice.countDocuments({ status: 'paid' }),
      Invoice.countDocuments({ status: { $in: ['unpaid', 'overdue'] } }),
      Payment.countDocuments({ status: 'succeeded' }),
      Payment.aggregate([
        { $match: { status: 'succeeded' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.aggregate([
        { $match: { status: 'succeeded', paidAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Payment.aggregate([
        { $match: { status: 'succeeded', paidAt: { $gte: startOfYear } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Task.countDocuments(),
      Task.countDocuments({ status: 'completed' }),
      Contract.countDocuments(),
      Document.countDocuments(),
      Deliverable.countDocuments(),
    ]);

    res.json({
      stats: {
        totalClients, totalPartners, totalCollaborators,
        totalProjects, inProgressProjects, completedProjects,
        totalQuotes, acceptedQuotes, rejectedQuotes,
        totalInvoices, paidInvoices, unpaidInvoices,
        totalPayments,
        totalRevenue: totalRevenue[0]?.total || 0,
        monthlyRevenue: monthlyRevenue[0]?.total || 0,
        yearlyRevenue: yearlyRevenue[0]?.total || 0,
        totalTasks, doneTasks,
        totalContracts, totalDocuments, totalDeliverables,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getRevenueData = async (req, res) => {
  try {
    const monthlyData = await Payment.aggregate([
      { $match: { status: 'succeeded' } },
      {
        $group: {
          _id: { year: { $year: '$paidAt' }, month: { $month: '$paidAt' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    const statusData = await Project.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({ monthlyData, statusData });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
