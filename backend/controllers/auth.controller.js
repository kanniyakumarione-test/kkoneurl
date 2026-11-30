const supabase = require('../config/supabase');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'aigenerator2k@gmail.com').toLowerCase();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'kkoneurl_secret_key', { expiresIn: '30d' });
};

exports.register = async (req, res) => {
  try {
    const { email, password, displayName, ref } = req.body;
    
    let referredBy = null;
    if (ref) {
      const { data: referrer } = await supabase.from('users').select('id').eq('referral_code', ref).single();
      if (referrer) referredBy = referrer.id;
    }

    const { data: user, error } = await supabase
      .from('users')
      .insert([{ 
        email,
        password: password ? await bcrypt.hash(password, 10) : null,
        display_name: displayName, 
        is_admin: (email || '').toLowerCase() === ADMIN_EMAIL,
        referral_code: Math.random().toString(36).substring(2, 10).toUpperCase(),
        referred_by: referredBy
      }])
      .select()
      .single();
    if (error) throw error;

    res.status(201).json({
      _id: user.id,
      email: user.email,
      displayName: user.display_name,
      token: generateToken(user.id)
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { data: user, error } = await supabase.from('users').select('*').eq('email', email).single();
    if (error || !user || !user.password) return res.status(401).json({ message: 'Invalid credentials' });
    const isMatch = user.password.startsWith('$2') ? await bcrypt.compare(password, user.password) : user.password === password;
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

    res.json({
      _id: user.id,
      email: user.email,
      displayName: user.display_name,
      token: generateToken(user.id)
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const { data: user, error } = await supabase.from('users').select('*').eq('id', req.user.id).single();
    
    if (error && (error.code === 'PGRST116' || error.message?.includes('not found'))) {
      const { data: newUser, error: createError } = await supabase.from('users').insert([{
        id: req.user.id,
        email: req.user.email,
        display_name: req.user.email?.split('@')[0] || 'User',
        username: 'user_' + Math.random().toString(36).substring(2, 7),
        username_customized: false,
        is_admin: (req.user.email || '').toLowerCase() === ADMIN_EMAIL,
        referral_code: Math.random().toString(36).substring(2, 10).toUpperCase()
      }]).select().single();
      
      if (createError) throw createError;
      return res.json(newUser);
    }
    
    if (error) throw error;
    res.json(user);
  } catch (err) {
    console.error('Get Profile Error:', err);
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { displayName, bio, avatar, theme, bio_links, username, settings, custom_bg, custom_accent, social_links, embeds, newsletter_settings } = req.body;
    
    const PRO_THEMES = ['glass-purple', 'glass-cyan', 'neo-dark', 'custom'];
    const isProOrAdmin = req.user.plan === 'pro' || req.user.isAdmin === true;
    if (!isProOrAdmin) {
      if (theme && PRO_THEMES.includes(theme)) {
        return res.status(403).json({ message: 'This bio theme requires a Pro subscription.' });
      }
      if (Array.isArray(embeds) && embeds.length > 0) {
        return res.status(403).json({ message: 'Rich media embeds require a Pro subscription.' });
      }
    }

    // 🛡️ Username Change Policy (60 Days)
    const { data: current, error: fetchError } = await supabase
      .from('users')
      .select('username, username_last_changed, username_customized')
      .eq('id', req.user.id)
      .single();
    if (fetchError) throw fetchError;

    let updateData = {
      display_name: displayName,
      bio,
      avatar,
      theme,
      custom_bg,
      custom_accent,
      bio_links,
      social_links,
      embeds,
      newsletter_settings,
      settings, // ⚙️ Store preferences
      email: req.user.email
    };

    if (username && username !== current.username) {
      const lastChanged = current.username_last_changed ? new Date(current.username_last_changed) : new Date(0);
      const sixtyDaysInMs = 60 * 24 * 60 * 60 * 1000;
      const now = new Date();
      const hasCustomUsername = current.username_customized === true;

      // Allow one free first change from auto-generated username.
      // Once customized, enforce one change per 60 days.
      if (hasCustomUsername && now - lastChanged < sixtyDaysInMs) {
        const daysRemaining = Math.ceil((sixtyDaysInMs - (now - lastChanged)) / (24 * 60 * 60 * 1000));
        return res.status(403).json({ 
          message: `Username can only be changed once every 60 days. Wait ${daysRemaining} more days.`,
          daysRemaining 
        });
      }

      updateData.username = username.replace(/\s+/g, '_').toLowerCase();
      updateData.username_last_changed = now.toISOString();
      updateData.username_customized = true;
    }

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('Update Profile Error:', err);
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    // 1. Delete all user links (Cascade might handle this but we do it explicitly to be safe)
    await supabase.from('links').delete().eq('user_id', req.user.id);
    
    // 2. Delete user profile
    const { error } = await supabase.from('users').delete().eq('id', req.user.id);
    if (error) throw error;

    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.getPublicProfile = async (req, res) => {
  try {
    const { username } = req.params;
    const { data, error } = await supabase.from('users').select('display_name, bio, avatar, theme, custom_bg, custom_accent, bio_links, settings, social_links, embeds, newsletter_settings').eq('username', username).single();
    
    if (error || !data) return res.status(404).json({ message: 'Profile not found' });
    
    // 🛡️ Respect "Public Profile" setting
    if (data.settings && data.settings.publicProfile === false) {
        return res.status(403).json({ message: 'This profile is private' });
    }
    
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    
    // 1. Fetch current user data
    const { data: user, error: fetchError } = await supabase
      .from('users')
      .select('password, password_last_changed')
      .eq('id', req.user.id)
      .single();
    
    if (fetchError) {
      console.error('Fetch User Error:', fetchError);
      return res.status(500).json({ message: `Database error: ${fetchError.message}` });
    }
    if (!user) {
      return res.status(404).json({ message: 'User profile not found' });
    }

    // 2. Verify Old Password
    if (!user.password) {
      return res.status(400).json({ message: 'Password change is not available for OAuth accounts' });
    }
    const isOldMatch = user.password.startsWith('$2') ? await bcrypt.compare(oldPassword, user.password) : user.password === oldPassword;
    if (!isOldMatch) {
      return res.status(401).json({ message: 'Current password does not match' });
    }

    // 3. 🛡️ 30-Day Policy
    const lastChanged = new Date(user.password_last_changed || 0);
    const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
    const now = new Date();

    if (now - lastChanged < thirtyDaysInMs) {
      const daysRemaining = Math.ceil((thirtyDaysInMs - (now - lastChanged)) / (24 * 60 * 60 * 1000));
      return res.status(403).json({ 
        message: `Password can only be changed once every 30 days. Wait ${daysRemaining} more days.`,
        daysRemaining 
      });
    }

    // 4. Update Password
    const { error: updateError } = await supabase
      .from('users')
      .update({ 
        password: await bcrypt.hash(newPassword, 10),
        password_last_changed: now.toISOString()
      })
      .eq('id', req.user.id);

    if (updateError) throw updateError;

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change Password Error:', err);
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.generateApiKey = async (req, res) => {
  try {
    // 🛡️ Pro Only Check (Admin Bypass)
    const { data: user } = await supabase.from('users').select('plan, is_admin').eq('id', req.user.id).single();
    if (user?.plan !== 'pro' && !user?.is_admin) {
      return res.status(403).json({ message: 'API access requires a Pro subscription.' });
    }

    const apiKey = 'kk_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const { error } = await supabase.from('users').update({ api_key: apiKey }).eq('id', req.user.id);
    if (error) throw error;
    res.json({ apiKey });
  } catch (err) {

    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.signupNewsletter = async (req, res) => {
  try {
    const { username } = req.params;
    const { email } = req.body;

    if (!email) return res.status(400).json({ message: 'Email is required' });

    // 1. Find the owner by username
    const { data: user, error: userError } = await supabase.from('users').select('id').eq('username', username).single();
    if (userError || !user) return res.status(404).json({ message: 'User not found' });

    // 2. Insert subscriber
    const { error: subError } = await supabase.from('newsletter_subscribers').insert([{
      owner_id: user.id,
      email: email
    }]);

    if (subError) {
      if (subError.code === '23505') return res.status(400).json({ message: 'Already subscribed' });
      throw subError;
    }

    res.json({ message: 'Subscribed successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};


exports.getNewsletterSubscribers = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .select('id, email, created_at')
      .eq('owner_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (err) {
    console.error('Newsletter Subscribers Error:', err);
    res.status(500).json({ message: 'Failed to load subscribers' });
  }
};

exports.trackBioLinkClick = async (req, res) => {
  try {
    const { username } = req.params;
    const { linkId } = req.body;
    if (!linkId) return res.status(400).json({ message: 'linkId is required' });

    const { data: user, error: userErr } = await supabase
      .from('users')
      .select('id, bio_links')
      .eq('username', username)
      .single();

    if (userErr || !user) return res.status(404).json({ message: 'Profile not found' });

    const updatedLinks = (user.bio_links || []).map((item) =>
      item.id === linkId ? { ...item, clicks: (item.clicks || 0) + 1 } : item
    );

    await supabase.from('users').update({ bio_links: updatedLinks }).eq('id', user.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Bio Click Error:', err);
    res.status(500).json({ message: 'Failed to track click' });
  }
};
