const Quote = require('../models/Quote');
const Project = require('../models/Project');
const PDFDocument = require('pdfkit');
const path = require('path');
const fs = require('fs');

exports.getClientQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find({ clientId: req.user.id })
      .populate('projectId', 'projectTitle projectType')
      .sort({ createdAt: -1 });
    res.json({ quotes });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getAll = async (req, res) => {
  try {
    const quotes = await Quote.find()
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType')
      .sort({ createdAt: -1 });
    res.json({ quotes });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getById = async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType');
    if (!quote) return res.status(404).json({ message: 'Devis introuvable.' });
    if (quote.clientId._id.toString() !== req.user.id && !req.isAdmin) {
      return res.status(403).json({ message: 'Accès refusé.' });
    }
    res.json({ quote });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.create = async (req, res) => {
  try {
    const {
      clientId, projectId, title, items, notes,
      validityDate, deliveryDelay, deposit,
      paymentMethod, revisionTerms, paymentTerms,
    } = req.body;
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable.' });

    const quote = await Quote.create({
      clientId: clientId || project.clientId,
      projectId,
      title: title || 'Devis',
      items: items || [],
      notes: notes || '',
      validityDate: validityDate || null,
      deliveryDelay: deliveryDelay || '',
      deposit: deposit || { type: 'percentage', value: 0 },
      paymentMethod: paymentMethod || '',
      revisionTerms: revisionTerms || '',
      paymentTerms: paymentTerms || '',
    });

    const populated = await Quote.findById(quote._id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType');

    res.status(201).json({ quote: populated });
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
    const {
      title, items, notes, status,
      validityDate, deliveryDelay, deposit,
      paymentMethod, revisionTerms, paymentTerms,
    } = req.body;
    const quote = await Quote.findById(req.params.id);
    if (!quote) return res.status(404).json({ message: 'Devis introuvable.' });

    if (title !== undefined) quote.title = title;
    if (items !== undefined) quote.items = items;
    if (notes !== undefined) quote.notes = notes;
    if (validityDate !== undefined) quote.validityDate = validityDate;
    if (deliveryDelay !== undefined) quote.deliveryDelay = deliveryDelay;
    if (deposit !== undefined) quote.deposit = deposit;
    if (paymentMethod !== undefined) quote.paymentMethod = paymentMethod;
    if (revisionTerms !== undefined) quote.revisionTerms = revisionTerms;
    if (paymentTerms !== undefined) quote.paymentTerms = paymentTerms;
    if (status !== undefined) {
      const valid = ['draft', 'sent', 'accepted', 'rejected', 'expired'];
      if (!valid.includes(status)) return res.status(400).json({ message: 'Statut invalide.' });
      quote.status = status;
      if (status === 'accepted') quote.acceptedAt = new Date();
      if (status === 'rejected') quote.rejectedAt = new Date();
      if (status === 'expired') quote.expiredAt = new Date();
    }

    await quote.save();

    const populated = await Quote.findById(quote._id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType');

    res.json({ quote: populated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.clientRespond = async (req, res) => {
  try {
    const { action } = req.body;
    if (!['accepted', 'rejected'].includes(action)) return res.status(400).json({ message: 'Action invalide.' });

    const quote = await Quote.findById(req.params.id);
    if (!quote) return res.status(404).json({ message: 'Devis introuvable.' });
    if (quote.clientId.toString() !== req.user.id) return res.status(403).json({ message: 'Accès refusé.' });
    if (quote.status !== 'sent') return res.status(400).json({ message: 'Ce devis ne peut pas être modifié.' });

    quote.status = action;
    if (action === 'accepted') quote.acceptedAt = new Date();
    if (action === 'rejected') quote.rejectedAt = new Date();
    await quote.save();

    res.json({ quote });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.convertToInvoice = async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType');
    if (!quote) return res.status(404).json({ message: 'Devis introuvable.' });
    if (quote.status !== 'accepted') return res.status(400).json({ message: 'Seuls les devis acceptés peuvent être convertis en facture.' });

    const Invoice = require('../models/Invoice');
    const invoice = await Invoice.create({
      clientId: quote.clientId._id,
      projectId: quote.projectId._id,
      quoteId: quote._id,
      title: `Facture - ${quote.title}`,
      items: quote.items.map((item) => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      amount: quote.total,
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      notes: quote.notes,
    });

    const populated = await Invoice.findById(invoice._id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType')
      .populate('quoteId', 'title total number');

    res.status(201).json({ invoice: populated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.remove = async (req, res) => {
  try {
    const quote = await Quote.findByIdAndDelete(req.params.id);
    if (!quote) return res.status(404).json({ message: 'Devis introuvable.' });
    res.json({ message: 'Devis supprimé.' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.downloadPdf = async (req, res) => {
  try {
    const quote = await Quote.findById(req.params.id)
      .populate('clientId', 'name email')
      .populate('projectId', 'projectTitle projectType');
    if (!quote) return res.status(404).json({ message: 'Devis introuvable.' });

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="devis-${quote.number}.pdf"`);
    doc.pipe(res);

    const logoPath = path.join(__dirname, '..', 'uploads', 'logo.png');
    if (fs.existsSync(logoPath)) {
      doc.image(logoPath, 50, 45, { width: 50 });
    }

    doc.fontSize(20).font('Helvetica-Bold').text('PROXIMA DIGITAL', 110, 50);
    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text('Agence Digitale', 110, 72)
      .text('contact@proxima.digital', 110, 85);

    doc.fontSize(24).font('Helvetica-Bold').fillColor('#000').text('DEVIS', 50, 130);
    const dateStr = new Date(quote.createdAt).toLocaleDateString('fr-FR');
    const validStr = quote.validityDate ? new Date(quote.validityDate).toLocaleDateString('fr-FR') : 'N/A';

    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text(`N° ${quote.number}`, 50, 155)
      .text(`Date d'émission: ${dateStr}`, 50, 168)
      .text(`Date de validité: ${validStr}`, 50, 181);

    doc.fontSize(10).font('Helvetica-Bold').fillColor('#000').text('Client:', 400, 130);
    doc.fontSize(10).font('Helvetica').fillColor('#333')
      .text(quote.clientId?.name || '', 400, 145)
      .text(quote.clientId?.email || '', 400, 158);

    let yInfo = 200;
    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text(`Projet: ${quote.projectId?.projectTitle || ''}`, 50, yInfo);
    yInfo += 13;
    if (quote.deliveryDelay) {
      doc.text(`Délai de livraison: ${quote.deliveryDelay}`, 50, yInfo);
      yInfo += 13;
    }
    if (quote.paymentMethod) {
      doc.text(`Mode de paiement: ${quote.paymentMethod}`, 50, yInfo);
      yInfo += 13;
    }

    doc.moveTo(50, yInfo + 5).lineTo(545, yInfo + 5).stroke('#ddd');

    const tableTop = yInfo + 20;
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
    quote.items.forEach((item) => {
      doc.text(item.description, colX[0], y, { width: colWidths[0] });
      doc.text(String(item.quantity), colX[1], y, { width: colWidths[1], align: 'center' });
      doc.text(`${item.unitPrice.toFixed(2)} €`, colX[2], y, { width: colWidths[2], align: 'right' });
      doc.text(`${(item.quantity * item.unitPrice).toFixed(2)} €`, colX[3], y, { width: colWidths[3], align: 'right' });
      y += 22;
    });

    doc.moveTo(50, y + 5).lineTo(545, y + 5).stroke('#ddd');

    y += 15;
    doc.fontSize(12).font('Helvetica-Bold').fillColor('#000');
    doc.text('TOTAL', colX[0], y);
    doc.text(`${quote.total.toFixed(2)} €`, colX[3], y, { width: colWidths[3], align: 'right' });

    y += 25;
    doc.fontSize(10).font('Helvetica').fillColor('#666');
    if (quote.deposit && quote.deposit.value > 0) {
      const depositText = quote.deposit.type === 'percentage'
        ? `${quote.deposit.value}%`
        : `${quote.deposit.value.toFixed(2)} €`;
      doc.text(`Acompte: ${depositText}`, 50, y);
      y += 15;
    }
    if (quote.revisionTerms) {
      doc.text(`Conditions de révision: ${quote.revisionTerms}`, 50, y);
      y += 15;
    }
    if (quote.paymentTerms) {
      doc.text(`Conditions de paiement: ${quote.paymentTerms}`, 50, y);
      y += 15;
    }

    if (quote.notes) {
      y += 5;
      doc.fontSize(9).font('Helvetica').fillColor('#666')
        .text(`Notes: ${quote.notes}`, 50, y);
      y += 15;
    }

    y += 30;
    doc.fontSize(8).font('Helvetica').fillColor('#999')
      .text('Proxima Digital - contact@proxima.digital', 50, y, { align: 'center' });

    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la génération du PDF.' });
  }
};
