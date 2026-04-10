const fetch = require('node-fetch');
const db = require('./db');

// ── STRIPE ────────────────────────────────────────────────

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return require('stripe')(process.env.STRIPE_SECRET_KEY);
}

async function createStripeCheckout(userId, userEmail) {
  const stripe = getStripe();
  if (!stripe) return { error: 'Stripe not configured' };

  try {
    // Get or create Stripe customer
    let user = db.getUserById(userId);
    let customerId = user.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({ email: userEmail, metadata: { userId } });
      customerId = customer.id;
      db.updateUser(userId, { stripeCustomerId: customerId });
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{
        price: process.env.STRIPE_PRO_PRICE_ID,
        quantity: 1
      }],
      mode: 'subscription',
      success_url: `${process.env.APP_URL}/dashboard?upgraded=true`,
      cancel_url: `${process.env.APP_URL}/pricing`,
      metadata: { userId }
    });

    return { url: session.url };
  } catch (err) {
    console.error('Stripe checkout error:', err);
    return { error: err.message };
  }
}

async function handleStripeWebhook(rawBody, signature) {
  const stripe = getStripe();
  if (!stripe) return;

  try {
    const event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.metadata?.userId;
      if (userId) {
        db.updateUser(userId, {
          plan: 'pro',
          scansLimit: 999999,
          stripeSubscriptionId: session.subscription
        });
        console.log(`✅ User ${userId} upgraded to Pro via Stripe`);
      }
    }

    if (event.type === 'customer.subscription.deleted') {
      const sub = event.data.object;
      const user = db.getUserByStripeId(sub.customer);
      if (user) {
        db.updateUser(user.id, { plan: 'free', scansLimit: 3, stripeSubscriptionId: null });
        console.log(`⬇️ User ${user.id} downgraded to free`);
      }
    }
  } catch (err) {
    console.error('Stripe webhook error:', err);
  }
}

// ── PAYPAL ────────────────────────────────────────────────

async function getPayPalToken() {
  const clientId = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  const mode = process.env.PAYPAL_MODE || 'sandbox';
  const base = mode === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';

  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${Buffer.from(`${clientId}:${secret}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });
  const data = await res.json();
  return { token: data.access_token, base };
}

async function createPayPalOrder(userId) {
  if (!process.env.PAYPAL_CLIENT_ID) return { error: 'PayPal not configured' };

  try {
    const { token, base } = await getPayPalToken();
    const res = await fetch(`${base}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [{
          amount: { currency_code: 'USD', value: '9.99' },
          description: 'ScamShield Pro - Monthly',
          custom_id: userId
        }],
        application_context: {
          return_url: `${process.env.APP_URL}/paypal/success`,
          cancel_url: `${process.env.APP_URL}/pricing`
        }
      })
    });
    const order = await res.json();
    const approveLink = order.links?.find(l => l.rel === 'approve')?.href;
    return { url: approveLink, orderId: order.id };
  } catch (err) {
    console.error('PayPal order error:', err);
    return { error: err.message };
  }
}

async function capturePayPalOrder(orderId) {
  try {
    const { token, base } = await getPayPalToken();
    const res = await fetch(`${base}/v2/checkout/orders/${orderId}/capture`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await res.json();
    const userId = data.purchase_units?.[0]?.custom_id;
    if (userId && data.status === 'COMPLETED') {
      db.updateUser(userId, { plan: 'pro', scansLimit: 999999 });
      console.log(`✅ User ${userId} upgraded to Pro via PayPal`);
      return { success: true, userId };
    }
    return { success: false };
  } catch (err) {
    console.error('PayPal capture error:', err);
    return { success: false };
  }
}

module.exports = {
  createStripeCheckout,
  handleStripeWebhook,
  createPayPalOrder,
  capturePayPalOrder
};
