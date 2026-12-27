const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Admin, Lead, Review, ContentItem } = require('../models');
const { dbReady, dbError } = require('../config/db');
const { requireAdmin } = require('../middleware/auth');
const seed = require('../data/seedData');

const router = express.Router();

// In-memory fallback so the site + admin work before MongoDB is configured.
// As soon as MONGO_URI connects, all reads/writes go through Mongoose.
let memory = {
  content: seed.content.map((c, i) => ({ _id: `seed-${i + 1}`, active: true, ...c })),
  reviews: seed.reviews.map((r, i) => ({ _id: `review-${i + 1}`, createdAt: new Date(), ...r })),
  leads: []
};
let memoryId = 1000;
const nextId = () => `mem-${++memoryId}`;

const sign = (admin) => jwt.sign(
  { id: admin._id || 'env-admin', email: admin.email, name: admin.name, role: 'admin' },
  process.env.JWT_SECRET || 'dev-secret-change-me',
  { expiresIn: '7d' }
);

/* ---------- Public ---------- */
router.get('/health', (req, res) => res.json({ ok: true, database: dbReady() ? 'mongodb-mongoose' : 'demo-memory', dbError: dbReady() ? '' : dbError(), time: new Date() }));

router.get('/content', async (req, res, next) => {
  try {
    const { type } = req.query;
    if (dbReady()) {
      const query = { active: true, ...(type ? { type } : {}) };
      const items = await ContentItem.find(query).sort({ type: 1, order: 1 });
      if (items.length) return res.json(items);
    }
    return res.json(memory.content.filter(c => c.active && (!type || c.type === type)).sort((a, b) => a.order - b.order));
  } catch (e) { next(e); }
});

router.get('/reviews', async (req, res, next) => {
  try {
    if (dbReady()) {
      const items = await Review.find({ approved: true }).sort({ createdAt: -1 });
      if (items.length) return res.json(items);
    }
    return res.json(memory.reviews.filter(r => r.approved));
  } catch (e) { next(e); }
});

router.post('/leads', async (req, res, next) => {
  try {
    const b = req.body || {};
    if (!b.name?.trim() || !b.hospital?.trim()) return res.status(400).json({ message: 'Name and hospital/clinic name are required' });
    if (!/^[6-9]\d{9}$/.test(String(b.phone || '').replace(/\D/g, '').slice(-10))) return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });
    if (!b.consent) return res.status(400).json({ message: 'Please tick the consent box so we can contact you' });
    const payload = { ...b, phone: String(b.phone).replace(/\D/g, '').slice(-10), status: 'new' };
    const lead = dbReady() ? await Lead.create(payload) : { _id: nextId(), createdAt: new Date(), ...payload };
    if (!dbReady()) memory.leads.unshift(lead);
    return res.status(201).json({ message: 'Demo request saved. Our team will call you soon.', lead });
  } catch (e) { next(e); }
});

router.post('/reviews', async (req, res, next) => {
  try {
    const b = req.body || {};
    if (!b.name?.trim() || !b.rating || String(b.message || '').trim().length < 10) {
      return res.status(400).json({ message: 'Name, rating and a review of at least 10 characters are required' });
    }
    const payload = { ...b, rating: Number(b.rating), approved: false };
    const review = dbReady() ? await Review.create(payload) : { _id: nextId(), createdAt: new Date(), ...payload };
    if (!dbReady()) memory.reviews.unshift(review);
    return res.status(201).json({ message: 'Thank you. Your review is saved as draft and will go live after admin approval.', review });
  } catch (e) { next(e); }
});

/* ---------- Admin auth ---------- */
router.post('/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (dbReady()) {
      const admin = await Admin.findOne({ email: String(email || '').toLowerCase() });
      if (admin && await bcrypt.compare(String(password || ''), admin.passwordHash)) {
        return res.json({ token: sign(admin), admin: { name: admin.name, email: admin.email } });
      }
      return res.status(401).json({ message: 'Invalid admin email or password' });
    }
    const envEmail = (process.env.ADMIN_EMAIL || 'admin@medonext.com').toLowerCase();
    const envPass = process.env.ADMIN_PASSWORD || 'Admin@123';
    if (String(email || '').toLowerCase() === envEmail && password === envPass) {
      const admin = { name: process.env.ADMIN_NAME || 'MedoNext Admin', email: envEmail };
      return res.json({ token: sign(admin), admin, note: 'Demo login (MongoDB not connected yet)' });
    }
    return res.status(401).json({ message: 'Invalid admin email or password' });
  } catch (e) { next(e); }
});

router.get('/auth/me', requireAdmin, (req, res) => res.json({ admin: req.admin }));

/* ---------- Admin CMS ---------- */
router.get('/admin/stats', requireAdmin, async (req, res, next) => {
  try {
    if (dbReady()) {
      const [leads, newLeads, reviews, pendingReviews, content] = await Promise.all([
        Lead.countDocuments(), Lead.countDocuments({ status: 'new' }),
        Review.countDocuments(), Review.countDocuments({ approved: false }), ContentItem.countDocuments()
      ]);
      return res.json({ leads, newLeads, reviews, pendingReviews, content, database: 'mongodb-mongoose' });
    }
    return res.json({
      leads: memory.leads.length, newLeads: memory.leads.filter(l => l.status === 'new').length,
      reviews: memory.reviews.length, pendingReviews: memory.reviews.filter(r => !r.approved).length,
      content: memory.content.length, database: 'demo-memory'
    });
  } catch (e) { next(e); }
});

router.get('/admin/leads', requireAdmin, async (req, res, next) => {
  try { res.json(dbReady() ? await Lead.find().sort({ createdAt: -1 }) : memory.leads); } catch (e) { next(e); }
});
router.patch('/admin/leads/:id', requireAdmin, async (req, res, next) => {
  try {
    if (dbReady()) return res.json(await Lead.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true }));
    const lead = memory.leads.find(l => l._id === req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    lead.status = req.body.status; return res.json(lead);
  } catch (e) { next(e); }
});
router.delete('/admin/leads/:id', requireAdmin, async (req, res, next) => {
  try {
    if (dbReady()) await Lead.findByIdAndDelete(req.params.id);
    else memory.leads = memory.leads.filter(l => l._id !== req.params.id);
    res.json({ message: 'Lead deleted' });
  } catch (e) { next(e); }
});

router.get('/admin/reviews', requireAdmin, async (req, res, next) => {
  try { res.json(dbReady() ? await Review.find().sort({ createdAt: -1 }) : memory.reviews); } catch (e) { next(e); }
});
router.patch('/admin/reviews/:id', requireAdmin, async (req, res, next) => {
  try {
    if (dbReady()) return res.json(await Review.findByIdAndUpdate(req.params.id, { approved: !!req.body.approved }, { new: true }));
    const review = memory.reviews.find(r => r._id === req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    review.approved = !!req.body.approved; return res.json(review);
  } catch (e) { next(e); }
});
router.delete('/admin/reviews/:id', requireAdmin, async (req, res, next) => {
  try {
    if (dbReady()) await Review.findByIdAndDelete(req.params.id);
    else memory.reviews = memory.reviews.filter(r => r._id !== req.params.id);
    res.json({ message: 'Review deleted' });
  } catch (e) { next(e); }
});

router.get('/admin/content', requireAdmin, async (req, res, next) => {
  try { res.json(dbReady() ? await ContentItem.find().sort({ type: 1, order: 1 }) : memory.content); } catch (e) { next(e); }
});
router.post('/admin/content', requireAdmin, async (req, res, next) => {
  try {
    if (dbReady()) return res.status(201).json(await ContentItem.create(req.body));
    const item = { _id: nextId(), active: true, order: 99, ...req.body };
    memory.content.push(item); return res.status(201).json(item);
  } catch (e) { next(e); }
});
router.put('/admin/content/:id', requireAdmin, async (req, res, next) => {
  try {
    if (dbReady()) return res.json(await ContentItem.findByIdAndUpdate(req.params.id, req.body, { new: true }));
    const i = memory.content.findIndex(c => c._id === req.params.id);
    if (i < 0) return res.status(404).json({ message: 'Content not found' });
    memory.content[i] = { ...memory.content[i], ...req.body }; return res.json(memory.content[i]);
  } catch (e) { next(e); }
});
router.delete('/admin/content/:id', requireAdmin, async (req, res, next) => {
  try {
    if (dbReady()) await ContentItem.findByIdAndDelete(req.params.id);
    else memory.content = memory.content.filter(c => c._id !== req.params.id);
    res.json({ message: 'Content deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
