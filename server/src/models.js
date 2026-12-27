const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'admin' }
}, { timestamps: true });

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  hospital: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  city: String,
  facilitySize: String,
  interest: String,
  preferredTime: String,
  message: String,
  consent: { type: Boolean, required: true },
  status: { type: String, enum: ['new', 'contacted', 'demo-scheduled', 'closed'], default: 'new' }
}, { timestamps: true });

const reviewSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  role: String,
  facilityType: String,
  rating: { type: Number, min: 1, max: 5, required: true },
  message: { type: String, required: true, minlength: 10 },
  approved: { type: Boolean, default: false }
}, { timestamps: true });

const contentSchema = new mongoose.Schema({
  type: { type: String, enum: ['module', 'product', 'team', 'hospital', 'gallery', 'feature'], required: true, index: true },
  title: { type: String, required: true, trim: true },
  subtitle: { type: String, default: '' },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = {
  Admin: mongoose.models.Admin || mongoose.model('Admin', adminSchema),
  Lead: mongoose.models.Lead || mongoose.model('Lead', leadSchema),
  Review: mongoose.models.Review || mongoose.model('Review', reviewSchema),
  ContentItem: mongoose.models.ContentItem || mongoose.model('ContentItem', contentSchema)
};
