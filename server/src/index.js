require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const { connectDB, dbReady } = require('./config/db');
const api = require('./routes/api');
const bcrypt = require('bcryptjs');
const { Admin, ContentItem, Review } = require('./models');
const seed = require('./data/seedData');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL ? [process.env.CLIENT_URL, 'http://localhost:5173', 'http://localhost:4173'] : true }));
app.use(express.json({ limit: '2mb' }));
app.use('/api', api);

// In production, Express serves the built React app.
const clientDist = [path.join(__dirname, '..', '..', 'client', 'dist'), path.join(__dirname, '..', '..', 'dist')]
  .find((dir) => fs.existsSync(path.join(dir, 'index.html')));
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => req.path.startsWith('/api') ? next() : res.sendFile(path.join(clientDist, 'index.html')));
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

async function autoSeed() {
  if (!dbReady()) return;
  // First live boot on Atlas: create the admin from env vars so /#admin works
  // without shell access. Existing admin is never overwritten here.
  const email = (process.env.ADMIN_EMAIL || 'admin@medonext.com').toLowerCase();
  if (process.env.ADMIN_PASSWORD && !(await Admin.findOne({ email }))) {
    await Admin.create({
      name: process.env.ADMIN_NAME || 'MedoNext Admin',
      email,
      passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
      role: 'admin'
    });
    console.log(`[seed] Admin created: ${email}`);
  }
  if (await ContentItem.countDocuments() === 0) await ContentItem.insertMany(seed.content);
  if (await Review.countDocuments() === 0) await Review.insertMany(seed.reviews);
}

const port = process.env.PORT || 5000;
connectDB().then(autoSeed).finally(() => {
  app.listen(port, () => console.log(`MedoNext API running on http://localhost:${port}  (health: /api/health)`));
});
