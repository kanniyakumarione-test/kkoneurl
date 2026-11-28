const supabase = require('../config/supabase');

exports.getReferralStats = async (req, res) => {
  try {
    // 1. Get referral count
    const { count, error } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('referred_by', req.user.id);
    
    if (error) throw error;

    // 2. Get user's milestone progress
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('referral_milestones_claimed, referral_code, link_limit')
      .eq('id', req.user.id)
      .single();

    if (userError) throw userError;

    // Calculate if they can claim a new scratch card
    // Every 20 referrals = 1 scratch card
    const availableScratchCards = Math.floor(count / 20) - (user.referral_milestones_claimed || 0);

    res.json({
      referralCount: count,
      referralCode: user.referral_code,
      linkLimit: user.link_limit,
      availableScratchCards: availableScratchCards > 0 ? availableScratchCards : 0,
      milestonesClaimed: user.referral_milestones_claimed || 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.claimScratchCard = async (req, res) => {
  try {
    const { count } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('referred_by', req.user.id);

    const { data: user } = await supabase
      .from('users')
      .select('referral_milestones_claimed')
      .eq('id', req.user.id)
      .single();

    if (!user) return res.status(404).json({ message: 'User not found' });

    const claimedSoFar = user.referral_milestones_claimed || 0;
    const available = Math.floor((count || 0) / 20) - claimedSoFar;

    if (available <= 0) {
      return res.status(403).json({ message: 'No scratch cards available. Refer more people!' });
    }

    // Atomically increment milestones claimed first to prevent double-claim race conditions
    const { data: updatedUser, error: claimUpdateError } = await supabase
      .from('users')
      .update({ referral_milestones_claimed: claimedSoFar + 1 })
      .eq('id', req.user.id)
      .eq('referral_milestones_claimed', claimedSoFar)
      .select('id')
      .maybeSingle();

    if (claimUpdateError) throw claimUpdateError;
    if (!updatedUser) {
      return res.status(409).json({ message: 'Scratch card already claimed, please refresh.' });
    }

    // Generate a promo code (random bonus links between 20 and 100)
    const rewardValue = Math.floor(Math.random() * 81) + 20;
    const promoCode = 'REF-' + Math.random().toString(36).substring(2, 8).toUpperCase();

    const { error: promoError } = await supabase
      .from('promo_codes')
      .insert([{
        code: promoCode,
        reward_value: rewardValue,
        user_id: req.user.id
      }]);

    if (promoError) throw promoError;

    res.json({ code: promoCode, value: rewardValue });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.redeemPromoCode = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ message: 'Promo code is required' });

    const { data: promo, error } = await supabase
      .from('promo_codes')
      .select('*')
      .eq('code', code.trim().toUpperCase())
      .eq('is_used', false)
      .single();

    if (error || !promo) {
      return res.status(404).json({ message: 'Invalid or already used promo code' });
    }

    // Atomically mark promo code as used first to prevent concurrent double-redemption
    const { data: claimedPromo, error: markUsedError } = await supabase
      .from('promo_codes')
      .update({
        is_used: true,
        used_by: req.user.id,
        used_at: new Date().toISOString()
      })
      .eq('id', promo.id)
      .eq('is_used', false)
      .select('id, reward_value')
      .maybeSingle();

    if (markUsedError) throw markUsedError;
    if (!claimedPromo) {
      return res.status(409).json({ message: 'Promo code has already been redeemed' });
    }

    // Add reward to user
    const { data: user } = await supabase.from('users').select('link_limit').eq('id', req.user.id).single();
    if (!user) return res.status(404).json({ message: 'User not found' });
    const newLimit = (user.link_limit || 100) + claimedPromo.reward_value;

    const { error: limitError } = await supabase.from('users').update({ link_limit: newLimit }).eq('id', req.user.id);
    if (limitError) throw limitError;

    res.json({ 
      message: `Success! ${claimedPromo.reward_value} extra links added to your account.`,
      newLimit 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};
