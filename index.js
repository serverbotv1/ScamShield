require('dotenv').config();
const express = require('express');
const path = require('path');
const { router, sessionMiddleware } = require('./src/routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Stripe webhook needs raw body BEFORE json middleware
app.use('/webhook/stripe', express.raw({ type: 'application/json' }));

app.use(sessionMiddleware);
app.use(express.static(path.join(__dirname, 'public/shared')));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/', router);

app.listen(PORT, () => {
  console.log(`🛡️  ScamShield running on port ${PORT}`);
  console.log(`🌐  Open: http://localhost:${PORT}`);
});
