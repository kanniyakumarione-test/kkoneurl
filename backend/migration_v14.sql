-- Migration v14: Scheduled Start Date, Custom Social OG Previews, Team Scoped Links
ALTER TABLE links
ADD COLUMN IF NOT EXISTS starts_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS og_meta JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS team_id UUID REFERENCES teams(id) ON DELETE SET NULL;

