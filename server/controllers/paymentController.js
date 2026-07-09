const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');

exports.getClientPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ clientId: req.user.id })
      .populate('invoiceId', 'number amount status')
      .sort({ createdAt: -1 });
    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.getAll = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate('clientId', 'name email')
      .populate('invoiceId', 'number amount status')
      .sort({ createdAt: -1 });
    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.createPayment = async (req, res) => {
  try {
    const { invoiceId, amount, method } = req.body;
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) return res.status(404).json({ message: 'Facture introuvable.' });

    const payment = await Payment.create({
      invoiceId,
      clientId: invoice.clientId,
      amount: amount || invoice.amount,
      method: method || 'card',
      status: 'succeeded',
      paidAt: new Date(),
    });

    invoice.status = 'paid';
    invoice.paidAt = new Date();
    await invoice.save();

    const populated = await Payment.findById(payment._id)
      .populate('clientId', 'name email')
      .populate('invoiceId', 'number amount status');

    res.status(201).json({ payment: populated });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

exports.createStripeSession = async (req, res) => {
  try {
    const { invoiceId } = req.body;
    const invoice = await Invoice.findById(invoiceId);
    if (!invoice) return res.status(404).json({ message: 'Facture introuvable.' });

    let stripe;
    try { stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); }
    catch { return res.status(400).json({ message: 'Stripe non configuré' }); }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'eur',
          product_data: { name: `Facture ${invoice.number || ''}` },
          unit_amount: Math.round(invoice.amount * 100),
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',')[0] : 'http://localhost:5173'}/dashboard/invoices?success=1`,
      cancel_url: `${process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',')[0] : 'http://localhost:5173'}/dashboard/invoices?cancelled=1`,
      metadata: { invoiceId: invoice._id.toString() },
    });

    await Payment.create({
      invoiceId: invoice._id,
      clientId: invoice.clientId,
      amount: invoice.amount,
      status: 'pending',
      method: 'card',
      stripeSessionId: session.id,
    });

    res.json({ url: session.url, sessionId: session.id });
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la création du paiement.' });
  }
};

exports.stripeWebhook = async (req, res) => {
  try {
    let stripe;
    try { stripe = require('stripe')(process.env.STRIPE_SECRET_KEY); }
    catch { return res.status(400).json({ message: 'Stripe non configuré' }); }

    const sig = req.headers['stripe-signature'];
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch {
      return res.status(400).json({ message: 'Signature Stripe invalide.' });
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const invoiceId = session.metadata?.invoiceId;
      if (!invoiceId) return res.status(200).json({ received: true });

      const payment = await Payment.findOne({ stripeSessionId: session.id });
      if (payment && payment.status !== 'succeeded') {
        payment.status = 'succeeded';
        payment.paidAt = new Date();
        await payment.save();

        const invoice = await Invoice.findById(invoiceId);
        if (invoice) {
          invoice.status = 'paid';
          invoice.paidAt = new Date();
          await invoice.save();
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    res.status(500).json({ message: 'Erreur webhook.' });
  }
};

exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ status: { $ne: 'pending' } })
      .populate('clientId', 'name email')
      .populate('invoiceId', 'number amount')
      .sort({ createdAt: -1 });
    res.json({ payments });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
