-- Add actionable extraction columns to classified_items
ALTER TABLE classified_items ADD COLUMN IF NOT EXISTS is_actionable BOOLEAN DEFAULT FALSE;
ALTER TABLE classified_items ADD COLUMN IF NOT EXISTS applicable_project TEXT;
ALTER TABLE classified_items ADD COLUMN IF NOT EXISTS action_summary TEXT;
ALTER TABLE classified_items ADD COLUMN IF NOT EXISTS action_type TEXT CHECK (action_type IN ('integrate', 'upgrade', 'optimize', 'learn', 'configure', 'migrate'));

-- Indexes for filtering
CREATE INDEX IF NOT EXISTS idx_classified_items_actionable ON classified_items (is_actionable) WHERE is_actionable = TRUE;
CREATE INDEX IF NOT EXISTS idx_classified_items_project ON classified_items (applicable_project) WHERE applicable_project IS NOT NULL;
