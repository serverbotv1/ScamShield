const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuid } = require('uuid');

const FILE = path.join(__dirname, '../data/db.json');

function load() {
  try {
    if (!fs.existsSync(FILE)) {
      fs.mkdirSync(path.dirname(FILE), { recursive: true });
      const empty = { users: [], scans: [], contacts: [] };
      fs.writeFileSync(FILE, JSON.stringify(empty, null, 2));
      return empty;
    }
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch (e) {
    console.error('DB error:', e);
    return { users: [], scans: [], contacts: [] };
  }
}

function save(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// ── USERS ─────────────────────────────────────────────────

function getUsers() { return load().users; }
function getUserById(id) { return load().users.find(u => u.id === id) || null; }
function getUserByEmail(email) { return load().users.find(u => u.email === email.toLowerCase()) || null; }

async function createUser(email, password) {
  const data = load();
  if (data.users.find(u => u.email === email.toLowerCase())) {
    return { error: 'Email already registered' };
  }
  const hashed = await bcrypt.hash(password, 10);
  const user = {
    id: uuid(),
    email: email.toLowerCase(),
    password: hashed,
    plan: 'free',
    scansUsed: 0,
    scansLimit: 3,
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    paypalSubscriptionId: null,
    active: true,
    createdAt: new Date().toISOString()
  };
  data.users.push(user);
  save(data);
  return user;
}

async function verifyUser(email, password) {
  const user = getUserByEmail(email);
  if (!user) return null;
  const match = await bcrypt.compare(password, user.password);
  return match ? user : null;
}

function updateUser(id, updates) {
  const data = load();
  const idx = data.users.findIndex(u => u.id === id);
  if (idx === -1) return null;
  data.users[idx] = { ...data.users[idx], ...updates };
  save(data);
  return data.users[idx];
}

function deleteUser(id) {
  const data = load();
  data.users = data.users.filter(u => u.id !== id);
  save(data);
}

function getUserByStripeId(customerId) {
  return load().users.find(u => u.stripeCustomerId === customerId) || null;
}

function getUserByPaypalId(subscriptionId) {
  return load().users.find(u => u.paypalSubscriptionId === subscriptionId) || null;
}

// ── SCANS ─────────────────────────────────────────────────

function addScan(scan) {
  const data = load();
  const entry = {
    id: uuid(),
    ...scan,
    createdAt: new Date().toISOString()
  };
  data.scans.unshift(entry);
  if (data.scans.length > 10000) data.scans = data.scans.slice(0, 10000);
  save(data);
  return entry;
}

function getScansByUser(userId, limit = 50) {
  return load().scans.filter(s => s.userId === userId).slice(0, limit);
}

function getAllScans(limit = 200) {
  return load().scans.slice(0, limit);
}

// ── CONTACTS ──────────────────────────────────────────────

function addContact(entry) {
  const data = load();
  data.contacts.unshift({ id: uuid(), ...entry, createdAt: new Date().toISOString() });
  save(data);
}

function getContacts() { return load().contacts; }

// ── STATS ─────────────────────────────────────────────────

function getStats() {
  const data = load();
  const today = new Date().toDateString();
  const proUsers = data.users.filter(u => u.plan === 'pro').length;
  return {
    totalUsers: data.users.length,
    proUsers,
    freeUsers: data.users.length - proUsers,
    totalScans: data.scans.length,
    todayScans: data.scans.filter(s => new Date(s.createdAt).toDateString() === today).length,
    contacts: data.contacts.length,
    monthlyRevenue: proUsers * 9.99
  };
}

function getUserStats(userId) {
  const user = getUserById(userId);
  if (!user) return null;
  const scans = getScansByUser(userId, 1000);
  const scamDetected = scans.filter(s => s.verdict === 'SCAM' || s.verdict === 'SUSPICIOUS').length;
  return {
    totalScans: scans.length,
    scansUsed: user.scansUsed,
    scansLimit: user.plan === 'pro' ? 'Unlimited' : user.scansLimit,
    scamDetected,
    safeScan: scans.length - scamDetected,
    plan: user.plan
  };
}

module.exports = {
  getUsers, getUserById, getUserByEmail,
  createUser, verifyUser, updateUser, deleteUser,
  getUserByStripeId, getUserByPaypalId,
  addScan, getScansByUser, getAllScans,
  addContact, getContacts,
  getStats, getUserStats
};
