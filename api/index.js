import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import mongoose from 'mongoose';

const require = createRequire(import.meta.url);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── MongoDB connection (cached for warm starts) ──
let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI non configuré');
  }
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

// ── Routes (CommonJS) ──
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
const { stripeWebhook } = require('../server/controllers/paymentController');

// ── Express app (cached for warm starts) ──
let app;

async function getApp() {
  if (app) return app;

  app = express();

  // CORS
  app.use(cors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
      : '*',
    credentials: true,
  }));

  // Stripe webhook — MUST receive raw body (before express.json)
  app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

  // JSON body parser
  app.use(express.json());

  // Static files for uploads (ephemeral on Vercel)
  app.use('/uploads', express.static(path.join(__dirname, '..', 'server', 'uploads')));

  // ── API Routes ──
  app.use('/api/auth', authRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/deliverables', deliverableRoutes);
  app.use('/api/contact', contactRoutes);
  app.use('/api/newsletter', newsletterRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/portfolio', portfolioRoutes);
  app.use('/api/quotes', quoteRoutes);
  app.use('/api/invoices', invoiceRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/partners', partnerRoutes);
  app.use('/api/contracts', contractRoutes);
  app.use('/api/documents', documentRoutes);

  // Health check
  app.get('/api/health', async (req, res) => {
    try {
      await connectDB();
      res.json({ status: 'ok', db: 'connected' });
    } catch {
      res.json({ status: 'ok', db: 'not configured' });
    }
  });

  // 404 for unknown API routes
  app.use('/api/*', (req, res) => {
    res.status(404).json({ message: 'Route API introuvable' });
  });

  return app;
}

// ── Vercel serverless handler ──
export default async function handler(req, res) {
  // Connect to DB on first request (don't block app creation)
  try {
    await connectDB();
  } catch {
    // DB not configured — API routes requiring DB will fail individually
  }

  const expressApp = await getApp();
  return expressApp(req, res);
}
