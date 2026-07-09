import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

const authRoutes = require('../server/routes/authRoutes');
const projectRoutes = require('../server/routes/projectRoutes');
const deliverableRoutes = require('../server/routes/deliverableRoutes');
const contactRoutes = require('../server/routes/contactRoutes');
const newsletterRoutes = require('../server/routes/newsletterRoutes');
const adminRoutes = require('../server/routes/adminRoutes');
const portfolioRoutes = require('../server/routes/portfolioRoutes');
const quoteRoutes = require('../server/routes/quoteRoutes');
const invoiceRoutes = require('../server/routes/invoiceRoutes');
const paymentRoutes = require('../server/routes/paymentRoutes');
const taskRoutes = require('../server/routes/taskRoutes');
const notificationRoutes = require('../server/routes/notificationRoutes');
const profileRoutes = require('../server/routes/profileRoutes');
const partnerRoutes = require('../server/routes/partnerRoutes');
const contractRoutes = require('../server/routes/contractRoutes');
const documentRoutes = require('../server/routes/documentRoutes');

let app;

async function getApp() {
  if (app) return app;

  app = express();

  app.use(cors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
      : ['https://vercel.app'],
    credentials: true,
  }));

  app.use(express.json());
  app.use('/uploads', express.static(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'server', 'uploads')));

  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/deliverables', deliverableRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/newsletter', newsletterRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/portfolio', portfolioRoutes);
  app.use('/api/quotes', quoteRoutes);
  app.use('/api/invoices', invoiceRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/partners', partnerRoutes);
  app.use('/api/contracts', contractRoutes);
  app.use('/api/documents', documentRoutes);

  app.use('/api/payments', paymentRoutes);

  const { stripeWebhook } = require('../server/controllers/paymentController');
  app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.all('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
      return res.status(404).json({ message: 'Route API introuvable' });
    }
    res.status(200).send('Frontend - deploy with Vercel static hosting');
  });

  await connectDB();

  return app;
}

export default async function handler(req, res) {
  const expressApp = await getApp();
  return expressApp(req, res);
}
