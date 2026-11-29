const supabase = require('../config/supabase');

const apiKeyAuth = async (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ message: 'API key is required in x-api-key header' });
  }

  const { data: user, error } = await supabase
    .from('users')
    .select('*')
    .eq('api_key', apiKey)
    .single();

  if (error || !user) {
    return res.status(401).json({ message: 'Invalid API key' });
  }

  if (user.is_banned) {
    return res.status(403).json({ message: 'Your account has been suspended.' });
  }

  let plan = user.plan || 'free';
  if (plan === 'pro' && user.pro_until && new Date(user.pro_until) < new Date()) {
    await supabase.from('users').update({ plan: 'free' }).eq('id', user.id);
    plan = 'free';
  }

  if (plan !== 'pro' && user.is_admin !== true) {
    return res.status(403).json({ message: 'API access requires an active Pro subscription.' });
  }

  req.user = {
    id: user.id,
    email: user.email,
    name: user.display_name,
    avatar: user.avatar,
    isAdmin: user.is_admin === true,
    plan,
    linkLimit: user.link_limit || 100,
    referralCode: user.referral_code
  };
  next();
};

module.exports = apiKeyAuth;
