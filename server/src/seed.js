require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('./config/db');
const { Admin, ContentItem, Review } = require('./models');
const seed = require('./data/seedData');

(async () => {
  const ok = await connectDB();
  if (!ok) { console.error('Set MONGO_URI in server/.env first, then run npm run seed again.'); process.exit(1); }

  const email = (process.env.ADMIN_EMAIL || 'admin@medonext.com').toLowerCase();
  const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin@123', 10);
  await Admin.findOneAndUpdate(
    { email },
    { name: process.env.ADMIN_NAME || 'MedoNext Admin', email, passwordHash, role: 'admin' },
    { upsert: true, new: true }
  );
  console.log(`Admin ready: ${email}`);

  if (await ContentItem.countDocuments() === 0) { await ContentItem.insertMany(seed.content); console.log(`Seeded ${seed.content.length} content cards`); }
  if (await Review.countDocuments() === 0) { await Review.insertMany(seed.reviews); console.log(`Seeded ${seed.reviews.length} reviews`); }

  await mongoose.disconnect();
  console.log('Seed complete.');
})();
