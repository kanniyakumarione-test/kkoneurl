const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');
const axios = require('axios');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { protect } = require('../middleware/auth.middleware');

// PayPal Credentials (Set these in your .env)
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID;
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET;
const PAYPAL_API = process.env.NODE_ENV === 'production' 
  ? 'https://api-m.paypal.com' 
  : 'https://api-m.sandbox.paypal.com';

// Lazy-init Razorpay so missing env vars don't crash app startup
const getRazorpayClient = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials are not configured');
  }
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// Get PayPal Access Token
const getPayPalAccessToken = async () => {
  if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET) {
    throw new Error('PayPal credentials are not configured');
  }
  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString('base64');
  const response = await axios.post(`${PAYPAL_API}/v1/oauth2/token`, 'grant_type=client_credentials', {
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });
  return response.data.access_token;
};

// PayPal: Verify Subscription directly (no webhook required)
router.post('/paypal-verify', protect, async (req, res) => {
  try {
    const { subscriptionId } = req.body;
    if (!subscriptionId) {
      return res.status(400).json({ message: 'Missing subscriptionId' });
    }

    const accessToken = await getPayPalAccessToken();
    const subRes = await axios.get(`${PAYPAL_API}/v1/billing/subscriptions/${encodeURIComponent(subscriptionId)}`, {
      headers: { Authorization: `Bearer ${accessToken}` }
    });

    const sub = subRes.data;
    if (!['ACTIVE', 'APPROVED'].includes(sub?.status)) {
      return res.status(400).json({ message: `Subscription is not active (${sub?.status || 'unknown'})` });
    }

    await supabase
      .from('users')
      .update({
        plan: 'pro',
        subscription_id: sub.id,
        customer_id: sub.subscriber?.payer_id || null,
        pro_until: sub.billing_info?.next_billing_time || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      })
      .eq('id', req.user.id);

    res.json({ status: 'ok', message: 'PayPal subscription verified' });
  } catch (err) {
    console.error('❌ PayPal Verification Error:', err);
    res.status(500).json({ message: 'Failed to verify PayPal subscription' });
  }
});

// Razorpay: Create Order
router.post('/razorpay-order', protect, async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: 'Invalid payment amount' });
    }
    const razorpay = getRazorpayClient();
    const options = {
      amount: Math.round(amount * 100), // amount in paise
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: {
        userId: req.user.id
      }
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (err) {
    console.error('❌ Razorpay Order Error:', err);
    res.status(500).json({ message: 'Failed to create Razorpay order' });
  }
});

// Razorpay: Verify Payment
router.post('/razorpay-verify', protect, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ status: 'failed', message: 'Missing payment verification fields' });
    }
    if (!process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({ message: 'Payment verification is not configured' });
    }
    
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      await supabase
        .from('users')
        .update({
          plan: 'pro',
          pro_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 Days Pro
        })
        .eq('id', req.user.id);

      res.json({ status: 'ok', message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ status: 'failed', message: 'Invalid signature' });
    }
  } catch (err) {
    console.error('❌ Razorpay Verification Error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

module.exports = router;

