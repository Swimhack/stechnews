-- Enable pgvector extension for semantic search
CREATE EXTENSION IF NOT EXISTS vector;

-- Create news_items table
CREATE TABLE news_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    summary TEXT,
    url TEXT UNIQUE NOT NULL,
    source TEXT NOT NULL,
    published_at TIMESTAMP WITH TIME ZONE NOT NULL,
    embedding VECTOR(1536), -- OpenAI ada-002 embedding dimension
    processed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create classified_items table
CREATE TABLE classified_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    news_item_id UUID REFERENCES news_items(id) ON DELETE CASCADE,
    channel TEXT NOT NULL CHECK (channel IN ('implementation', 'intelligence', 'impact')),
    summary TEXT NOT NULL,
    relevance_score INTEGER NOT NULL CHECK (relevance_score >= 0 AND relevance_score <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_preferences table
CREATE TABLE user_preferences (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    topic TEXT UNIQUE NOT NULL,
    weight DECIMAL(5,2) NOT NULL DEFAULT 1.0,
    engagement_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_feedback table
CREATE TABLE user_feedback (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    item_id UUID REFERENCES classified_items(id) ON DELETE CASCADE,
    action TEXT NOT NULL CHECK (action IN ('clicked', 'saved', 'skipped')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_news_items_processed ON news_items(processed);
CREATE INDEX idx_news_items_published_at ON news_items(published_at DESC);
CREATE INDEX idx_classified_items_channel ON classified_items(channel);
CREATE INDEX idx_classified_items_relevance_score ON classified_items(relevance_score DESC);
CREATE INDEX idx_classified_items_created_at ON classified_items(created_at DESC);
CREATE INDEX idx_user_feedback_item_id ON user_feedback(item_id);
CREATE INDEX idx_user_feedback_action ON user_feedback(action);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for user_preferences updated_at
CREATE TRIGGER update_user_preferences_updated_at 
    BEFORE UPDATE ON user_preferences 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert initial user preferences based on your interests
INSERT INTO user_preferences (topic, weight) VALUES
    ('agentic IDE development', 10.0),
    ('code automation & AI assistants', 10.0),
    ('TypeScript tooling & frameworks', 8.0),
    ('developer experience & productivity', 9.0),
    ('Monaco/VS Code extension development', 7.0),
    ('LLM APIs & prompt engineering', 8.0),
    ('web automation & testing frameworks', 7.0),
    ('startup/SaaS business models', 6.0),
    ('AI research & breakthroughs', 8.0),
    ('programming languages & frameworks', 7.0),
    ('developer tools & productivity', 8.0),
    ('machine learning & AI tools', 9.0),
    ('software architecture & design', 6.0),
    ('cloud computing & infrastructure', 5.0),
    ('data science & analytics', 4.0),
    ('cybersecurity & privacy', 5.0),
    ('mobile development', 4.0),
    ('game development', 3.0),
    ('blockchain & crypto', 2.0),
    ('open source & community', 6.0);

-- Enable Row Level Security (RLS)
ALTER TABLE news_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE classified_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_feedback ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (since this is a single-user app)
CREATE POLICY "Allow all operations on news_items" ON news_items FOR ALL USING (true);
CREATE POLICY "Allow all operations on classified_items" ON classified_items FOR ALL USING (true);
CREATE POLICY "Allow all operations on user_preferences" ON user_preferences FOR ALL USING (true);
CREATE POLICY "Allow all operations on user_feedback" ON user_feedback FOR ALL USING (true);
