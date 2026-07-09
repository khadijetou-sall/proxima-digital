const Invoice = require('../models/Invoice');
const Project = require('../models/Project');
const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

exports.getClientInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ clientId: req.user.id })
      .populate('projectId', 'projectTitle projectType')
      .populate('quoteId', 'title total number')
      .sort({ createdAt: -1 });
    res.json({ invoices });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getAll = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType')
      .populate('quoteId', 'title total number')
      .sort({ createdAt: -1 });
    res.json({ invoices });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType')
      .populate('quoteId', 'title total number');
    if (!invoice) return res.status(404).json({ message: 'Facture introuvable.' });
    if (invoice.clientId._id.toString() !== req.user.id && !req.isAdmin) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }
    res.json({ invoice });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const { clientId, projectId, quoteId, title, items, amount, dueDate, notes } = req.body;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });

    const invoice = await Invoice.create({
      clientId: clientId || project.clientId,
      projectId, quoteId: quoteId || null,
      title: title || 'Facture', items: items || [],
      amount, dueDate: new Date(dueDate), notes: notes || '',
    });

    const populated = await Invoice.findById(invoice._id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType')
      .populate('quoteId', 'title total number');

    res.status(201).json({ invoice: populated });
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
    const { status } = req.body;
    const valid = ['unpaid', 'paid', 'overdue'];
    if (!valid.includes(status)) return res.status(400).json({ message: 'Statut invalide.' });

    const update = { status };
    if (status === 'paid') update.paidAt = new Date();

    const invoice = await Invoice.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType')
      .populate('quoteId', 'title total number');

    if (!invoice) return res.status(404).json({ message: 'Facture introuvable.' });
    res.json({ invoice });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return res.status(404).json({ message: 'Facture introuvable.' });
    res.json({ message: 'Facture supprimée.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.downloadPdf = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType');
    if (!invoice) return res.status(404).json({ message: 'Facture introuvable.' });

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="facture-${invoice.number}.pdf"`);
    doc.pipe(res);

    const logoPath = path.join(__dirname, '..', 'uploads', 'logo.png');
    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, 50, 45, { width: 50 });
    }

    doc.fontSize(20).font('Helvetica-Bold').text('PROXIMA DIGITAL', 110, 50);
    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text('Agence Digitale', 110, 72)
      .text('contact@proxima.digital', 110, 85);

    doc.fontSize(24).font('Helvetica-Bold').fillColor('#000').text('FACTURE', 50, 130);
    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text(`N° ${invoice.number}`, 50, 155)
      .text(`Date: ${new Date(invoice.createdAt).toLocaleDateString('fr-FR')}`, 50, 168);

    doc.fontSize(10).font('Helvetica-Bold').fillColor('#000').text('Client:', 400, 130);
    doc.fontSize(10).font('Helvetica').fillColor('#333')
      .text(invoice.clientId?.name || '', 400, 145)
      .text(invoice.clientId?.email || '', 400, 158);

    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text(`Projet: ${invoice.projectId?.projectTitle || ''}`, 50, 195);

    doc.moveTo(50, 215).lineTo(545, 215).stroke('#ddd');

    const tableTop = 230;
    const colWidths = [250, 80, 100, 100];
    const colX = [50, 300, 380, 480];

    doc.fontSize(10).font('Helvetica-Bold').fillColor('#333');
    doc.text('Description', colX[0], tableTop);
    doc.text('Qté', colX[1], tableTop, { width: colWidths[1], align: 'center' });
    doc.text('Prix unitaire', colX[2], tableTop, { width: colWidths[2], align: 'right' });
    doc.text('Total', colX[3], tableTop, { width: colWidths[3], align: 'right' });

    doc.moveTo(50, tableTop + 18).lineTo(545, tableTop + 18).stroke('#ddd');

    let y = tableTop + 28;
    doc.fontSize(10).font('Helvetica').fillColor('#333');
    (invoice.items || []).forEach((item) => {
      doc.text(item.description, colX[0], y, { width: colWidths[0] });
      doc.text(String(item.quantity), colX[1], y, { width: colWidths[1], align: 'center' });
      doc.text(`${item.unitPrice.toFixed(2)} €`, colX[2], y, { width: colWidths[2], align: 'right' });
      doc.text(`${(item.quantity * item.unitPrice).toFixed(2)} €`, colX[3], y, { width: colWidths[3], align: 'right' });
      y += 22;
    });

    if (!invoice.items || invoice.items.length === 0) {
      doc.text(invoice.title || 'Facture', colX[0], y, { width: colWidths[0] });
      doc.text(`${invoice.amount.toFixed(2)} €`, colX[3], y, { width: colWidths[3], align: 'right' });
      y += 22;
    }

    doc.moveTo(50, y + 5).lineTo(545, y + 5).stroke('#ddd');

    y += 15;
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#000');
    doc.text('TOTAL', colX[0], y);
    doc.text(`${invoice.amount.toFixed(2)} €`, colX[3], y, { width: colWidths[3], align: 'right' });

    y += 25;
    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text(`Échéance: ${new Date(invoice.dueDate).toLocaleDateString('fr-FR')}`, 50, y);

    if (invoice.notes) {
      y += 20;
      doc.fontSize(9).font('Helvetica').fillColor('#666')
        .text(`Notes: ${invoice.notes}`, 50, y);
    }

    y += 40;
    doc.fontSize(8).font('Helvetica').fillColor('#999')
      .text('Proxima Digital - contact@proxima.digital', 50, y, { align: 'center' });

    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la génération du PDF.' });
  }
};
