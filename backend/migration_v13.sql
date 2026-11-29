-- Migration v13: Max Clicks Expiry & Bio Newsletter Settings
ALTER TABLE links
ADD COLUMN IF NOT EXISTS max_clicks INTEGER;

ALTER TABLE users
ADD COLUMN IF NOT EXISTS newsletter_settings JSONB DEFAULT '{"enabled": false, "title": "Subscribe for updates"}'::jsonb;

