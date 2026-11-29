const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// 1. Security & Strict CORS
const allowedOrigins = [
  'https://kkoneurl.kanniyakumarione.com',
  'http://localhost:5173'
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(helmet({ contentSecurityPolicy: false })); 

// 2. Global Rate Limiting (DDoS Protection)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per windowMs
  message: { message: 'Too many requests from this IP, please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter limiter for sensitive API routes
const apiLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { message: 'API rate limit exceeded. Please slow down.' }
});

app.use(globalLimiter);

// 3. Core Middleware
app.use(express.json());
app.use(morgan('dev'));

// Apply strict limiter to all /api routes
app.use('/api', apiLimiter);

// 4. API Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/links', require('./routes/link.routes'));
app.use('/api/bundles', require('./routes/bundle.routes'));
app.use('/api/notifications', require('./routes/notification.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
app.use('/api/payments', require('./routes/payment.routes'));
app.use('/api/referrals', require('./routes/referral.routes'));
app.use('/api/domains', require('./routes/domain.routes'));
app.use('/api/teams', require('./routes/team.routes'));


// Public Stats for Landing Page
const supabase = require('./config/supabase');
app.get('/api/public-stats', async (req, res) => {
  try {
    const { count: totalLinks, error: countErr } = await supabase.from('links').select('*', { count: 'exact', head: true });
    if (countErr) throw countErr;
    const { data: clicks, error: clicksErr } = await supabase.from('links').select('clicks');
    if (clicksErr) throw clicksErr;
    const totalClicks = (clicks || []).reduce((acc, curr) => acc + (curr.clicks || 0), 0);
    const { count: activeUsers, error: usersErr } = await supabase.from('users').select('*', { count: 'exact', head: true });
    if (usersErr) throw usersErr;
    
    res.json({
      totalLinks: totalLinks || 0,
      totalClicks: totalClicks || 0,
      activeUsers: activeUsers || 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. Health Check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// 5. 🚀 Root Level Redirection
const { redirectUrl } = require('./controllers/link.controller');

app.get('/', async (req, res) => {
  try {
    const host = (req.hostname || '').toLowerCase();
    if (host && !host.includes('localhost') && !host.includes('kkoneurl.kanniyakumarione.com') && !host.endsWith('.vercel.app')) {
      const { data: customDomain } = await supabase
        .from('custom_domains')
        .select('user_id')
        .eq('domain', host)
        .eq('status', 'verified')
        .maybeSingle();
      if (customDomain?.user_id) {
        const { data: owner } = await supabase
          .from('users')
          .select('username')
          .eq('id', customDomain.user_id)
          .maybeSingle();
        if (owner?.username) {
          return res.redirect(`https://kkoneurl.kanniyakumarione.com/@${owner.username}`);
        }
      }
    }
  } catch {
    // Fallback to main site
  }
  res.redirect('https://kkoneurl.kanniyakumarione.com');
});

app.get('/:code', async (req, res, next) => {
  const { code } = req.params;
  
  if (req.path.startsWith('/api')) return next();
  if (code.includes('.') || code === '404') return next();

  const systemRoutes = ['dashboard', 'links', 'analytics', 'qr', 'bio', 'settings', 'login', 'register', 'privacy', 'terms', 'api-docs', 'upgrade', 'admin', 'p'];
  if (systemRoutes.includes(code) || code.startsWith('@')) {
    return res.redirect(`https://kkoneurl.kanniyakumarione.com/${code}`);
  }

  await redirectUrl(req, res, next);
});

app.get('/404', (req, res) => {
  res.status(404).send('Link not found');
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`🛰️ Server running on port ${PORT}`);
  });
}

module.exports = app;
