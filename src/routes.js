const express = require('express');
const session = require('express-session');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db');
const analyzer = require('./analyzer');
const payments = require('./payments');

const router = express.Router();

// ── Upload config ─────────────────────────────────────────
const upload = multer({
  dest: '/tmp/scamshield-uploads/',
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  fileFilter: (req, file, cb) => {
    const allowed = /\.(mp3|mp4|wav|m4a|ogg|flac|jpg|jpeg|png|gif|webp)$/i;
    cb(null, allowed.test(file.originalname));
  }
});

// ── Session ───────────────────────────────────────────────
const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || 'scamshield_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 7 * 24 * 60 * 60 * 1000 }
});

// ── Auth helpers ──────────────────────────────────────────
function requireUser(req, res, next) {
  if (req.session?.userId) return next();
  res.redirect('/login');
}
function requireAdmin(req, res, next) {
  if (req.session?.isAdmin) return next();
  res.redirect('/login');
}
function requireUserApi(req, res, next) {
  if (req.session?.userId) return next();
  res.status(401).json({ error: 'Not authenticated' });
}
function requireAdminApi(req, res, next) {
  if (req.session?.isAdmin) return next();
  res.status(403).json({ error: 'Admin only' });
}

// ── Page routes ───────────────────────────────────────────
const pages = (p) => path.join(__dirname, '../public', p);

router.get('/', (req, res) => res.sendFile(pages('pages/index.html')));
router.get('/pricing', (req, res) => res.sendFile(pages('pages/pricing.html')));
router.get('/about', (req, res) => res.sendFile(pages('pages/about.html')));
router.get('/blog', (req, res) => res.sendFile(pages('pages/blog.html')));
router.get('/contact', (req, res) => res.sendFile(pages('pages/contact.html')));
router.get('/privacy', (req, res) => res.sendFile(pages('pages/privacy.html')));
router.get('/terms', (req, res) => res.sendFile(pages('pages/terms.html')));
router.get('/login', (req, res) => res.sendFile(pages('shared/login.html')));
router.get('/signup', (req, res) => res.sendFile(pages('shared/signup.html')));
router.get('/dashboard', requireUser, (req, res) => {
  if (req.session.isAdmin) return res.redirect('/admin');
  res.sendFile(pages('dashboard/index.html'));
});
router.get('/admin', requireAdmin, (req, res) => res.sendFile(pages('admin/index.html')));

// ── Auth API ──────────────────────────────────────────────
router.post('/api/signup', express.json(), async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });
  const result = await db.createUser(email, password);
  if (result.error) return res.status(400).json({ error: result.error });
  req.session.userId = result.id;
  req.session.isAdmin = false;
  res.json({ success: true });
});

router.post('/api/login', express.json(), async (req, res) => {
  const { email, password } = req.body;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (email?.toLowerCase() === adminEmail?.toLowerCase() && password === adminPassword) {
    req.session.isAdmin = true;
    req.session.userId = 'admin';
    return res.json({ success: true, isAdmin: true });
  }

  const user = await db.verifyUser(email, password);
  if (!user) return res.status(401).json({ error: 'Wrong email or password' });
  if (!user.active) return res.status(403).json({ error: 'Account deactivated. Contact support.' });

  req.session.userId = user.id;
  req.session.isAdmin = false;
  res.json({ success: true, isAdmin: false });
});

router.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// ── Scan API ──────────────────────────────────────────────

// Check scan limit before scanning
function canScan(user) {
  if (user.plan === 'pro') return true;
  return user.scansUsed < user.scansLimit;
}

// Voice scan
router.post('/api/scan/voice', requireUserApi, upload.single('file'), async (req, res) => {
  const user = db.getUserById(req.session.userId);
  if (!canScan(user)) {
    return res.status(403).json({
      error: 'You have used all your free scans this month.',
      upgrade: true
    });
  }

  if (!req.file) return res.status(400).json({ error: 'No audio file uploaded' });

  try {
    const result = await analyzer.analyzeVoice(req.file.path);
    db.updateUser(user.id, { scansUsed: (user.scansUsed || 0) + 1 });
    const scan = db.addScan({ userId: user.id, ...result });
    fs.unlinkSync(req.file.path);
    res.json({ success: true, scan });
  } catch (err) {
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

// Text scan
router.post('/api/scan/text', requireUserApi, express.json(), async (req, res) => {
  const user = db.getUserById(req.session.userId);
  if (!canScan(user)) {
    return res.status(403).json({ error: 'You have used all your free scans this month.', upgrade: true });
  }

  const { text } = req.body;
  if (!text || text.trim().length < 5) return res.status(400).json({ error: 'Please enter a message to analyze' });

  try {
    const result = await analyzer.analyzeText(text);
    db.updateUser(user.id, { scansUsed: (user.scansUsed || 0) + 1 });
    const scan = db.addScan({ userId: user.id, ...result });
    res.json({ success: true, scan });
  } catch (err) {
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

// Image scan
router.post('/api/scan/image', requireUserApi, upload.single('file'), async (req, res) => {
  const user = db.getUserById(req.session.userId);
  if (!canScan(user)) {
    return res.status(403).json({ error: 'You have used all your free scans this month.', upgrade: true });
  }

  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

  try {
    const result = await analyzer.analyzeImage(req.file.path);
    db.updateUser(user.id, { scansUsed: (user.scansUsed || 0) + 1 });
    const scan = db.addScan({ userId: user.id, ...result });
    fs.unlinkSync(req.file.path);
    res.json({ success: true, scan });
  } catch (err) {
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

// ── User API ──────────────────────────────────────────────
router.get('/api/me', requireUserApi, (req, res) => {
  const user = db.getUserById(req.session.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password, ...safe } = user;
  res.json(safe);
});

router.get('/api/me/scans', requireUserApi, (req, res) => {
  res.json(db.getScansByUser(req.session.userId));
});

router.get('/api/me/stats', requireUserApi, (req, res) => {
  res.json(db.getUserStats(req.session.userId));
});

// ── Payment API ───────────────────────────────────────────
router.post('/api/checkout/stripe', requireUserApi, async (req, res) => {
  const user = db.getUserById(req.session.userId);
  const result = await payments.createStripeCheckout(user.id, user.email);
  if (result.error) return res.status(500).json({ error: result.error });
  res.json({ url: result.url });
});

router.post('/api/checkout/paypal', requireUserApi, async (req, res) => {
  const user = db.getUserById(req.session.userId);
  const result = await payments.createPayPalOrder(user.id);
  if (result.error) return res.status(500).json({ error: result.error });
  res.json({ url: result.url });
});

// Stripe webhook (raw body needed)
router.post('/webhook/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  await payments.handleStripeWebhook(req.body, req.headers['stripe-signature']);
  res.json({ received: true });
});

// PayPal success redirect
router.get('/paypal/success', async (req, res) => {
  const { token } = req.query;
  if (token) await payments.capturePayPalOrder(token);
  res.redirect('/dashboard?upgraded=true');
});

// ── Contact API ───────────────────────────────────────────
router.post('/api/contact', express.json(), (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).json({ error: 'All fields required' });
  db.addContact({ name, email, message });
  res.json({ success: true });
});

// ── Admin API ─────────────────────────────────────────────
router.get('/api/admin/stats', requireAdminApi, (req, res) => res.json(db.getStats()));
router.get('/api/admin/users', requireAdminApi, (req, res) => {
  res.json(db.getUsers().map(({ password, ...u }) => u));
});
router.get('/api/admin/scans', requireAdminApi, (req, res) => res.json(db.getAllScans()));
router.get('/api/admin/contacts', requireAdminApi, (req, res) => res.json(db.getContacts()));

router.patch('/api/admin/users/:id/toggle', requireAdminApi, (req, res) => {
  const user = db.getUserById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Not found' });
  const updated = db.updateUser(req.params.id, { active: !user.active });
  res.json({ success: true, active: updated.active });
});

router.patch('/api/admin/users/:id/plan', requireAdminApi, express.json(), (req, res) => {
  const { plan } = req.body;
  const updated = db.updateUser(req.params.id, {
    plan,
    scansLimit: plan === 'pro' ? 999999 : 3
  });
  res.json({ success: true, user: updated });
});

router.delete('/api/admin/users/:id', requireAdminApi, (req, res) => {
  db.deleteUser(req.params.id);
  res.json({ success: true });
});

module.exports = { router, sessionMiddleware };
