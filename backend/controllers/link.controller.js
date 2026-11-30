const supabase = require('../config/supabase');

const isSafeHttpUrl = (value) => {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

exports.shortenUrl = async (req, res) => {
  try {
    const { originalUrl, customSlug, title, password, expiresAt, startsAt, maxClicks, tags, device_routing, geo_redirects, ab_test, abEnabled, urlB, abSplit, utm_params, pixels, og_meta, teamId } = req.body;
    if (!isSafeHttpUrl(originalUrl)) {
      return res.status(400).json({ message: 'Please provide a valid http:// or https:// URL.' });
    }
    
    const isProOrAdmin = req.user.plan === 'pro' || req.user.isAdmin;
    const abTestRequested = Boolean(ab_test?.enabled ?? abEnabled);
    const hasGeoRedirects = geo_redirects && typeof geo_redirects === 'object' && Object.keys(geo_redirects).length > 0;
    const hasUtmParams = utm_params && typeof utm_params === 'object' && Object.values(utm_params).some(v => typeof v === 'string' && v.trim());
    const hasPixels = pixels && typeof pixels === 'object' && (pixels.metaPixelId?.trim() || pixels.gaMeasurementId?.trim());
    const parsedMaxClicks = maxClicks ? Number(maxClicks) : null;
    const hasMaxClicks = Number.isFinite(parsedMaxClicks) && parsedMaxClicks > 0;
    const hasOgMeta = og_meta && typeof og_meta === 'object' && (og_meta.title?.trim() || og_meta.description?.trim() || og_meta.image?.trim());

    if (!isProOrAdmin) {
      if (customSlug) {
        return res.status(403).json({ message: 'Custom slugs are a Pro feature. Upgrade to choose your own link names!' });
      }
      if (abTestRequested) {
        return res.status(403).json({ message: 'A/B split testing is a Pro feature.' });
      }
      if (hasGeoRedirects) {
        return res.status(403).json({ message: 'Geo-targeted redirects are a Pro feature.' });
      }
      if (hasUtmParams) {
        return res.status(403).json({ message: 'UTM campaign builder is a Pro feature.' });
      }
      if (hasPixels) {
        return res.status(403).json({ message: 'Retargeting pixels are a Pro feature.' });
      }
      if (hasMaxClicks) {
        return res.status(403).json({ message: 'Max click expiration is a Pro feature.' });
      }
      if (hasOgMeta) {
        return res.status(403).json({ message: 'Custom social preview cards are a Pro feature.' });
      }
    }
    
    // 🛡️ Plan-based Limit Check (Admin Bypass)
    if (req.user.plan !== 'pro' && !req.user.isAdmin) {
      const { count, error: countError } = await supabase
        .from('links')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', req.user.id);

      if (countError) throw countError;
      const limit = req.user.linkLimit || 100;
      if (count >= limit) {
        return res.status(403).json({ 
          message: `Link limit reached (${count}/${limit}). Refer friends or upgrade to Pro for more links!` 
        });
      }
    }

    const shortCode = customSlug || Math.random().toString(36).substring(2, 8);
    const tagsArray = Array.isArray(tags) ? tags : (tags ? tags.split(',').map(t => t.trim()) : []);
    const abTestEnabled = Boolean(ab_test?.enabled ?? abEnabled);
    const abTestUrlB = (ab_test?.url_b || urlB || '').trim();
    const abTestConfig = abTestEnabled && isSafeHttpUrl(abTestUrlB)
      ? { enabled: true, url_b: abTestUrlB, split: Number(ab_test?.split ?? abSplit) || 50 }
      : null;

    const safeDeviceRouting = {};
    if (device_routing?.ios && isSafeHttpUrl(device_routing.ios)) safeDeviceRouting.ios = device_routing.ios.trim();
    if (device_routing?.android && isSafeHttpUrl(device_routing.android)) safeDeviceRouting.android = device_routing.android.trim();
    if (device_routing?.mobile && isSafeHttpUrl(device_routing.mobile)) safeDeviceRouting.mobile = device_routing.mobile.trim();

    const safeGeoRedirects = {};
    if (geo_redirects && typeof geo_redirects === 'object') {
      for (const [cc, target] of Object.entries(geo_redirects)) {
        if (/^[A-Z]{2}$/i.test(cc) && isSafeHttpUrl(target)) {
          safeGeoRedirects[cc.toUpperCase()] = target.trim();
        }
      }
    }

    const safeUtmParams = {};
    if (utm_params && typeof utm_params === 'object') {
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
        if (typeof utm_params[key] === 'string' && utm_params[key].trim()) {
          safeUtmParams[key] = utm_params[key].trim().slice(0, 100);
        }
      }
    }

    const safeOgMeta = {};
    if (og_meta && typeof og_meta === 'object') {
      if (typeof og_meta.title === 'string' && og_meta.title.trim()) safeOgMeta.title = og_meta.title.trim().slice(0, 120);
      if (typeof og_meta.description === 'string' && og_meta.description.trim()) safeOgMeta.description = og_meta.description.trim().slice(0, 240);
      if (typeof og_meta.image === 'string' && isSafeHttpUrl(og_meta.image)) safeOgMeta.image = og_meta.image.trim();
    }

    const safePixels = {};
    if (pixels && typeof pixels === 'object') {
      if (typeof pixels.metaPixelId === 'string' && /^\d{6,20}$/.test(pixels.metaPixelId.trim())) {
        safePixels.metaPixelId = pixels.metaPixelId.trim();
      }
      if (typeof pixels.gaMeasurementId === 'string' && /^(G|AW)-[A-Z0-9]{4,16}$/i.test(pixels.gaMeasurementId.trim())) {
        safePixels.gaMeasurementId = pixels.gaMeasurementId.trim().toUpperCase();
      }
    }

    const { data, error } = await supabase
      .from('links')
      .insert([{
        user_id: req.user.id,
        original_url: originalUrl.trim(),
        short_code: shortCode,
        title: title || originalUrl.trim(),
        password,
        starts_at: startsAt || null,
        expires_at: expiresAt || null,
        max_clicks: hasMaxClicks ? Math.floor(parsedMaxClicks) : null,
        tags: tagsArray,
        device_routing: safeDeviceRouting,
        geo_redirects: safeGeoRedirects,
        utm_params: safeUtmParams,
        pixels: safePixels,
        og_meta: safeOgMeta,
        ...(teamId ? { team_id: teamId } : {}),
        ...(abTestConfig ? { ab_test: abTestConfig } : {})
      }])
      .select()
      .single();

    if (error) {
      if (error.code === '23505' || error.message?.includes('duplicate key')) {
        return res.status(409).json({ message: 'This custom slug is already taken. Please choose another one.' });
      }
      throw error;
    }
    res.status(201).json({ ...data, _id: data.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.redirectUrl = async (req, res) => {
  try {
    const { code } = req.params;
    const { password } = req.query;
    const userAgent = req.headers['user-agent'] || '';
    const ip = require('request-ip').getClientIp(req) || '0.0.0.0';

    if (!code) return res.redirect('https://kkoneurl.kanniyakumarione.com');

    const { data: link, error } = await supabase.from('links').select('*').eq('short_code', code).single();

    if (error || !link || !link.is_active) {
      return res.redirect('https://kkoneurl.kanniyakumarione.com/404');
    }

    // 1. 🛡️ Scheduled Start, Expiration & Max Clicks Check
    if (link.starts_at && new Date(link.starts_at) > new Date()) {
      return res.redirect('https://kkoneurl.kanniyakumarione.com/404?error=scheduled');
    }
    if (link.expires_at && new Date(link.expires_at) < new Date()) {
      return res.redirect('https://kkoneurl.kanniyakumarione.com/404?error=expired');
    }
    if (link.max_clicks && (link.clicks || 0) >= link.max_clicks) {
      return res.redirect('https://kkoneurl.kanniyakumarione.com/404?error=limit');
    }

    // 2. 🛡️ Password Protection Gate
    if (link.password && link.password !== password) {
      return res.redirect(`https://kkoneurl.kanniyakumarione.com/p/${code}`);
    }

    // 3. 📊 Analytics Tracking (Immediate update)
    let detectedCountryCode = null;
    const trackAnalytics = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        
        // Prepare stats
        const device_stats = link.device_stats || { mobile: 0, desktop: 0, tablet: 0 };
        const browser_stats = link.browser_stats || {};
        const daily_clicks = link.daily_clicks || [];
        const geo_stats = link.geo_stats || {};
        const recent_ips = link.recent_ips || [];

        // 🛡️ Unique Click Detection
        const isUnique = !recent_ips.includes(ip);
        if (isUnique) {
          recent_ips.push(ip);
          if (recent_ips.length > 100) recent_ips.shift();
        }

        // 📱 Device & Browser Detection
        const ua = require('useragent').parse(userAgent);
        const device = ua.device.family === 'Other' ? (userAgent.includes('Mobile') ? 'mobile' : 'desktop') : ua.device.family.toLowerCase();
        const browser = ua.family.toLowerCase();

        if (device.includes('iphone') || device.includes('mobile')) device_stats.mobile = (device_stats.mobile || 0) + 1;
        else if (device.includes('ipad') || device.includes('tablet')) device_stats.tablet = (device_stats.tablet || 0) + 1;
        else device_stats.desktop = (device_stats.desktop || 0) + 1;

        browser_stats[browser] = (browser_stats[browser] || 0) + 1;

        // Daily clicks
        const dayIdx = daily_clicks.findIndex(d => d.date === today);
        if (dayIdx > -1) daily_clicks[dayIdx].clicks += 1;
        else daily_clicks.push({ date: today, clicks: 1 });

        const totalClicks = (link.clicks || 0) + 1;
        const totalUnique = (link.unique_clicks || 0) + (isUnique ? 1 : 0);

        // Update DB (Immediate)
        await supabase.from('links').update({
          clicks: totalClicks,
          unique_clicks: totalUnique,
          device_stats,
          browser_stats,
          recent_ips,
          daily_clicks: daily_clicks.slice(-30)
        }).eq('id', link.id);

        // 🌍 Geo Location (bounded wait so serverless doesn't drop it)
        try {
          const axios = require('axios');
          const geoRes = await axios.get(`https://ipapi.co/${ip}/json/`, { timeout: 1200 }).catch(() => null);
          if (geoRes?.data?.country_code) detectedCountryCode = String(geoRes.data.country_code).toUpperCase();
          if (geoRes?.data?.country_name) {
            const country = geoRes.data.country_name;
            const latestGeo = { ...(link.geo_stats || {}) };
            latestGeo[country] = (latestGeo[country] || 0) + 1;
            await supabase.from('links').update({ geo_stats: latestGeo }).eq('id', link.id);
          }
        } catch (gErr) {
          console.error('Geo Update Failed:', gErr.message);
        }

        // Milestone Notification
        const milestones = [10, 50, 100, 500, 1000, 5000];
        if (milestones.includes(totalClicks)) {
          await supabase.from('notifications').insert([{
            user_id: link.user_id,
            type: 'milestone',
            title: 'Link Milestone Reached! 🎉',
            message: `Your link "${link.title || code}" has reached ${totalClicks} clicks!`
          }]);
        }
      } catch (err) {
        console.error('Analytics Tracking Error:', err.message);
      }
    };    await trackAnalytics();

    // 4. 🌍 Geo-Redirects & 📱 Device Routing & 🧪 A/B Testing
    let finalUrl = link.original_url;

    // A/B Testing
    if (link.ab_test && link.ab_test.enabled && link.ab_test.url_b) {
      const split = link.ab_test.split || 50;
      if (Math.random() * 100 > split) {
        finalUrl = link.ab_test.url_b;
      }
    }

    // Device Routing (Smart detection)
    if (link.device_routing) {
      if (userAgent.includes('iPhone') || userAgent.includes('iPad') || userAgent.includes('iPod')) {
        if (link.device_routing.ios) finalUrl = link.device_routing.ios;
      } else if (userAgent.includes('Android')) {
        if (link.device_routing.android) finalUrl = link.device_routing.android;
      } else if (userAgent.includes('Mobi')) {
        if (link.device_routing.mobile) finalUrl = link.device_routing.mobile;
      }
    }

    // Geo-Redirects
    if (detectedCountryCode && link.geo_redirects && isSafeHttpUrl(link.geo_redirects[detectedCountryCode])) {
      finalUrl = link.geo_redirects[detectedCountryCode];
    }

    if (!isSafeHttpUrl(finalUrl)) {
      return res.redirect('https://kkoneurl.kanniyakumarione.com/404');
    }

    // Append UTM parameters if configured
    if (link.utm_params && typeof link.utm_params === 'object' && Object.keys(link.utm_params).length > 0) {
      try {
        const parsed = new URL(finalUrl);
        for (const [k, v] of Object.entries(link.utm_params)) {
          if (v && !parsed.searchParams.has(k)) parsed.searchParams.set(k, v);
        }
        finalUrl = parsed.toString();
      } catch {
        // Keep original finalUrl if URL parsing fails
      }
    }

    // Serve Custom OG Meta Card for social crawlers
    const isSocialCrawler = /facebookexternalhit|twitterbot|whatsapp|linkedinbot|slackbot|discordbot|telegrambot/i.test(userAgent);
    if (isSocialCrawler && link.og_meta && (link.og_meta.title || link.og_meta.description || link.og_meta.image)) {
      const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const ogTitle = esc(link.og_meta.title || link.title || 'KKOneURL');
      const ogDesc = esc(link.og_meta.description || '');
      const ogImg = link.og_meta.image && isSafeHttpUrl(link.og_meta.image) ? esc(link.og_meta.image) : '';
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(`<!doctype html><html><head><meta charset="utf-8"><title>${ogTitle}</title><meta property="og:title" content="${ogTitle}" /><meta property="og:description" content="${ogDesc}" />${ogImg ? `<meta property="og:image" content="${ogImg}" /><meta name="twitter:image" content="${ogImg}" />` : ''}<meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="${ogTitle}" /><meta name="twitter:description" content="${ogDesc}" /></head><body></body></html>`);
    }

    // Fire Retargeting Pixels interstitial if configured
    const metaId = link.pixels?.metaPixelId;
    const gaId = link.pixels?.gaMeasurementId;
    if (metaId || gaId) {
      const safeJsonUrl = JSON.stringify(finalUrl);
      const html = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${finalUrl.replace(/"/g, '&quot;')}"><title>Redirecting...</title>${gaId ? `<script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(gaId)});</script>` : ''}${metaId ? `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(metaId)});fbq('track','PageView');</script>` : ''}</head><body style="background:#09090b;color:#f4f4f6;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0"><p>Redirecting...</p><script>setTimeout(function(){window.location.replace(${safeJsonUrl});},180);</script></body></html>`;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.status(200).send(html);
    }

    res.redirect(finalUrl);
  } catch (err) {
    console.error('Redirect Error:', err);
    res.redirect('https://kkoneurl.kanniyakumarione.com');
  }
};

exports.getLinks = async (req, res) => {
  try {
    const { teamId } = req.query;
    if (teamId) {
      const { data: ownedTeam } = await supabase.from('teams').select('id').eq('id', teamId).eq('owner_id', req.user.id).maybeSingle();
      const { data: memberRow } = await supabase.from('team_members').select('id').eq('team_id', teamId).eq('email', req.user.email.toLowerCase()).maybeSingle();
      if (!ownedTeam && !memberRow) {
        return res.status(403).json({ message: 'Forbidden: Not a member of this workspace' });
      }
      const { data, error } = await supabase.from('links').select('*').eq('team_id', teamId).order('created_at', { ascending: false });
      if (error) throw error;
      return res.json((data || []).map(l => ({ ...l, _id: l.id })));
    }
    const { data, error } = await supabase.from('links').select('*').eq('user_id', req.user.id).order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data.map(l => ({ ...l, _id: l.id })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.deleteLink = async (req, res) => {
  try {
    const { error } = await supabase.from('links').delete().eq('id', req.params.id).eq('user_id', req.user.id);
    if (error) throw error;
    res.json({ message: 'Link deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.toggleStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: link, error: fetchError } = await supabase.from('links').select('is_active').eq('id', id).eq('user_id', req.user.id).single();
    if (fetchError) throw fetchError;

    const { data: updated, error: updateError } = await supabase.from('links').update({ is_active: !link.is_active }).eq('id', id).eq('user_id', req.user.id).select().single();
    if (updateError) throw updateError;

    res.json({ ...updated, _id: updated.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.getLinkAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: link, error } = await supabase.from('links').select('*').eq('id', id).eq('user_id', req.user.id).single();
    if (error) throw error;
    const { password: _, ...safeLink } = link;
    res.json(safeLink);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};

exports.getGlobalStats = async (req, res) => {
  try {
    const { data: links, error } = await supabase.from('links').select('clicks');
    if (error) throw error;
    
    const totalLinks = links.length;
    const totalClicks = links.reduce((sum, link) => sum + (link.clicks || 0), 0);
    
    const { count: activeUsers } = await supabase.from('users').select('*', { count: 'exact', head: true });
    res.json({ totalLinks, totalClicks, activeUsers: activeUsers || 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'An unexpected error occurred. Please try again later.' });
  }
};


exports.updateLink = async (req, res) => {
  try {
    const { id } = req.params;
    const { originalUrl, title, password, expiresAt, startsAt, maxClicks, device_routing, geo_redirects, ab_test, utm_params, pixels, og_meta } = req.body;
    const isProOrAdmin = req.user.plan === 'pro' || req.user.isAdmin;

    const { data: existing, error: fetchError } = await supabase
      .from('links')
      .select('*')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (fetchError || !existing) {
      return res.status(404).json({ message: 'Link not found' });
    }

    const updateData = {};
    if (originalUrl !== undefined) {
      if (!isSafeHttpUrl(originalUrl)) {
        return res.status(400).json({ message: 'Please provide a valid http:// or https:// URL.' });
      }
      updateData.original_url = originalUrl.trim();
    }
    if (title !== undefined) updateData.title = title.trim() || updateData.original_url || existing.original_url;
    if (password !== undefined) updateData.password = password || null;
    if (expiresAt !== undefined) updateData.expires_at = expiresAt || null;
    if (startsAt !== undefined) updateData.starts_at = startsAt || null;

    if (maxClicks !== undefined) {
      const parsed = maxClicks ? Number(maxClicks) : null;
      if (parsed && parsed > 0 && !isProOrAdmin) {
        return res.status(403).json({ message: 'Max click expiration is a Pro feature.' });
      }
      updateData.max_clicks = parsed && parsed > 0 ? Math.floor(parsed) : null;
    }

    if (device_routing !== undefined) {
      const safeDR = {};
      if (device_routing?.ios && isSafeHttpUrl(device_routing.ios)) safeDR.ios = device_routing.ios.trim();
      if (device_routing?.android && isSafeHttpUrl(device_routing.android)) safeDR.android = device_routing.android.trim();
      if (device_routing?.mobile && isSafeHttpUrl(device_routing.mobile)) safeDR.mobile = device_routing.mobile.trim();
      updateData.device_routing = safeDR;
    }

    if (geo_redirects !== undefined) {
      const hasGeo = geo_redirects && Object.keys(geo_redirects).length > 0;
      if (hasGeo && !isProOrAdmin) return res.status(403).json({ message: 'Geo-targeted redirects are a Pro feature.' });
      const safeGeo = {};
      for (const [cc, target] of Object.entries(geo_redirects || {})) {
        if (/^[A-Z]{2}$/i.test(cc) && isSafeHttpUrl(target)) safeGeo[cc.toUpperCase()] = target.trim();
      }
      updateData.geo_redirects = safeGeo;
    }

    if (ab_test !== undefined) {
      if (ab_test?.enabled && !isProOrAdmin) return res.status(403).json({ message: 'A/B split testing is a Pro feature.' });
      updateData.ab_test = ab_test?.enabled && isSafeHttpUrl(ab_test?.url_b)
        ? { enabled: true, url_b: ab_test.url_b.trim(), split: Number(ab_test.split) || 50 }
        : { enabled: false, url_b: '', split: 50 };
    }

    if (utm_params !== undefined) {
      const hasUtm = Object.values(utm_params || {}).some(v => typeof v === 'string' && v.trim());
      if (hasUtm && !isProOrAdmin) return res.status(403).json({ message: 'UTM campaign builder is a Pro feature.' });
      const safeUtm = {};
      for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
        if (typeof utm_params?.[key] === 'string' && utm_params[key].trim()) safeUtm[key] = utm_params[key].trim().slice(0, 100);
      }
      updateData.utm_params = safeUtm;
    }

    if (pixels !== undefined) {
      const hasPix = pixels?.metaPixelId?.trim() || pixels?.gaMeasurementId?.trim();
      if (hasPix && !isProOrAdmin) return res.status(403).json({ message: 'Retargeting pixels are a Pro feature.' });
      const safePix = {};
      if (typeof pixels?.metaPixelId === 'string' && /^\d{6,20}$/.test(pixels.metaPixelId.trim())) safePix.metaPixelId = pixels.metaPixelId.trim();
      if (typeof pixels?.gaMeasurementId === 'string' && /^(G|AW)-[A-Z0-9]{4,16}$/i.test(pixels.gaMeasurementId.trim())) safePix.gaMeasurementId = pixels.gaMeasurementId.trim().toUpperCase();
      updateData.pixels = safePix;
    }

    if (og_meta !== undefined) {
      const hasOg = og_meta?.title?.trim() || og_meta?.description?.trim() || og_meta?.image?.trim();
      if (hasOg && !isProOrAdmin) return res.status(403).json({ message: 'Custom social preview cards are a Pro feature.' });
      const safeOg = {};
      if (typeof og_meta?.title === 'string' && og_meta.title.trim()) safeOg.title = og_meta.title.trim().slice(0, 120);
      if (typeof og_meta?.description === 'string' && og_meta.description.trim()) safeOg.description = og_meta.description.trim().slice(0, 240);
      if (typeof og_meta?.image === 'string' && isSafeHttpUrl(og_meta.image)) safeOg.image = og_meta.image.trim();
      updateData.og_meta = safeOg;
    }

    const { data: updated, error } = await supabase
      .from('links')
      .update(updateData)
      .eq('id', id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ ...updated, _id: updated.id });
  } catch (err) {
    console.error('Update Link Error:', err);
    res.status(500).json({ message: 'Failed to update link' });
  }
};

exports.previewTitle = async (req, res) => {
  try {
    const { url } = req.body;
    if (!isSafeHttpUrl(url)) {
      return res.status(400).json({ message: 'Invalid URL' });
    }
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.startsWith('192.168.') || host.startsWith('10.') || host.startsWith('169.254.')) {
      return res.status(400).json({ message: 'Private hostnames are not allowed' });
    }

    const axios = require('axios');
    const response = await axios.get(parsed.href, {
      timeout: 2500,
      maxContentLength: 150000,
      headers: { 'User-Agent': 'KKOneURL-LinkPreview/1.0' },
      responseType: 'text'
    });

    const html = typeof response.data === 'string' ? response.data : '';
    const match = html.match(/<title[^>]*>([^<]{1,200})<\/title>/i);
    const title = match ? match[1].replace(/\s+/g, ' ').trim() : '';
    res.json({ title });
  } catch {
    res.json({ title: '' });
  }
};


exports.checkLinkHealth = async (req, res) => {
  try {
    const { id } = req.params;
    const { data: link, error } = await supabase
      .from('links')
      .select('original_url')
      .eq('id', id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !link) return res.status(404).json({ message: 'Link not found' });
    if (!isSafeHttpUrl(link.original_url)) return res.json({ ok: false, status: 0, message: 'Invalid URL' });

    const parsed = new URL(link.original_url);
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host.startsWith('192.168.') || host.startsWith('10.') || host.startsWith('169.254.')) {
      return res.json({ ok: false, status: 0, message: 'Private host blocked' });
    }

    const axios = require('axios');
    let resp;
    try {
      resp = await axios.head(parsed.href, { timeout: 3000, maxRedirects: 3, validateStatus: () => true });
      if (resp.status === 405 || resp.status === 403) {
        resp = await axios.get(parsed.href, { timeout: 3000, maxRedirects: 3, maxContentLength: 50000, validateStatus: () => true });
      }
    } catch {
      return res.json({ ok: false, status: 0, message: 'Unreachable' });
    }

    const ok = resp.status >= 200 && resp.status < 400;
    res.json({ ok, status: resp.status });
  } catch (err) {
    console.error('Health Check Error:', err);
    res.status(500).json({ message: 'Failed to check link health' });
  }
};
