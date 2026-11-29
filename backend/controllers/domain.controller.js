const dns = require('dns').promises;
const crypto = require('crypto');
const supabase = require('../config/supabase');

const CNAME_TARGET = process.env.CUSTOM_DOMAIN_CNAME || 'cname.kkoneurl.kanniyakumarione.com';

const isValidDomain = (domain) =>
  typeof domain === 'string' &&
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(domain.trim());

exports.getDomains = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('custom_domains')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ domains: data || [], cnameTarget: CNAME_TARGET });
  } catch (err) {
    console.error('Get Domains Error:', err);
    res.status(500).json({ message: 'Failed to load custom domains' });
  }
};

exports.addDomain = async (req, res) => {
  try {
    if (req.user.plan !== 'pro' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Custom domains require a Pro subscription.' });
    }

    const normalized = (req.body.domain || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!isValidDomain(normalized)) {
      return res.status(400).json({ message: 'Please enter a valid domain (e.g. go.yourbrand.com).' });
    }

    const token = 'kkone-' + crypto.randomBytes(8).toString('hex');
    const { data, error } = await supabase
      .from('custom_domains')
      .insert([{
        user_id: req.user.id,
        domain: normalized,
        status: 'pending',
        verification_token: token
      }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(409).json({ message: 'This domain is already connected.' });
      }
      throw error;
    }

    res.status(201).json(data);
  } catch (err) {
    console.error('Add Domain Error:', err);
    res.status(500).json({ message: 'Failed to add custom domain' });
  }
};

exports.verifyDomain = async (req, res) => {
  try {
    if (req.user.plan !== 'pro' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Custom domains require a Pro subscription.' });
    }

    const { data: domainRow, error: fetchError } = await supabase
      .from('custom_domains')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (fetchError || !domainRow) {
      return res.status(404).json({ message: 'Domain not found' });
    }

    let verified = false;
    try {
      const cnames = await dns.resolveCname(domainRow.domain).catch(() => []);
      if (cnames.some((c) => c.toLowerCase().includes('kkoneurl') || c.toLowerCase().includes('vercel-dns'))) {
        verified = true;
      }
      if (!verified) {
        const txts = await dns.resolveTxt(`_kkoneurl.${domainRow.domain}`).catch(() => []);
        if (txts.flat().some((t) => t.includes(domainRow.verification_token))) {
          verified = true;
        }
      }
    } catch {
      verified = false;
    }

    if (!verified) {
      return res.status(400).json({
        message: `DNS not propagated yet. Point CNAME to ${CNAME_TARGET} or add TXT _kkoneurl.${domainRow.domain} = ${domainRow.verification_token}`
      });
    }

    const { data: updated, error: updateError } = await supabase
      .from('custom_domains')
      .update({ status: 'verified', verified_at: new Date().toISOString() })
      .eq('id', domainRow.id)
      .select()
      .single();

    if (updateError) throw updateError;
    res.json(updated);
  } catch (err) {
    console.error('Verify Domain Error:', err);
    res.status(500).json({ message: 'Failed to verify domain' });
  }
};

exports.deleteDomain = async (req, res) => {
  try {
    const { error } = await supabase
      .from('custom_domains')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) throw error;
    res.json({ message: 'Domain removed' });
  } catch (err) {
    console.error('Delete Domain Error:', err);
    res.status(500).json({ message: 'Failed to remove domain' });
  }
};

