# AI News Curator

A personalized news curation system that uses AI to filter and classify tech news based on your interests. Built specifically for James Strickland's development workflow and interests.

## Features

- **Intelligent Classification**: Uses GPT-4 to classify news into three channels:
  - **Implementation**: Tools, code, APIs, frameworks
  - **Intelligence**: AI research, new models, concepts  
  - **Impact**: Business, market, adoption trends

- **Personalized Learning**: Analyzes your existing projects to understand your interests
- **Relevance Scoring**: Each item gets a 0-100 relevance score based on your preferences
- **Interactive Dashboard**: Clean, organized interface with feedback tracking
- **Real-time Updates**: Automated RSS ingestion from TLDR sources
- **Preference Refinement**: Learns from your interactions (clicks, saves, skips)

## Tech Stack

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Vector + Edge Functions)
- **AI**: OpenAI GPT-4 for classification and summarization
- **Data Sources**: TLDR Tech, TLDR AI, TLDR Web Dev RSS feeds

## Quick Start

### 1. Environment Setup

Copy the example environment file:
```bash
cp env.example .env.local
```

Fill in your API keys:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
OPENAI_API_KEY=your_openai_api_key
```

### 2. Database Setup

Start Supabase locally:
```bash
npm run supabase:start
```

Apply database migrations:
```bash
npm run supabase:db:push
```

### 3. Initialize Preferences

Set up your initial preferences based on project analysis:
```bash
npx tsx scripts/setup-preferences.ts
```

### 4. Deploy Edge Functions

Deploy the RSS ingestion and classification functions:
```bash
npm run supabase:functions:deploy
```

### 5. Start Development

Run the development server:
```bash
npm run dev
```

Visit `http://localhost:3000` to see your personalized news dashboard.

## Manual Testing

### Trigger News Ingestion
```bash
curl -X POST http://localhost:3000/api/trigger-ingest
```

### Check Current Preferences
```bash
curl http://localhost:3000/api/preferences
```

## Architecture

### Data Flow
1. **RSS Ingestion**: Scheduled Edge Function fetches from TLDR feeds
2. **AI Classification**: GPT-4 analyzes each item against your preferences
3. **Vector Storage**: Items stored with embeddings for semantic search
4. **Dashboard Display**: Three-channel layout with relevance scoring
5. **Feedback Loop**: User interactions refine future classifications

### Database Schema
- `news_items`: Raw RSS feed items with embeddings
- `classified_items`: AI-classified items with channel and relevance score
- `user_preferences`: Your interest topics with weights
- `user_feedback`: Interaction tracking for learning

### Edge Functions
- `ingest-feeds`: Fetches and stores RSS items
- `classify-items`: AI classification and summarization

## Customization

### Adding New RSS Sources
Edit `supabase/functions/ingest-feeds/index.ts`:
```typescript
const FEEDS: RSSFeed[] = [
  { url: 'https://tldr.tech/rss', source: 'TLDR Tech' },
  { url: 'https://tldr.tech/ai/rss', source: 'TLDR AI' },
  { url: 'https://tldr.tech/webdev/rss', source: 'TLDR Web Dev' },
  // Add your sources here
]
```

### Adjusting Classification Logic
Modify the prompt in `supabase/functions/classify-items/index.ts` to change how items are classified.

### Updating Preferences
Use the preferences API or modify `lib/initial-preferences.ts` for default weights.

## Deployment

### Vercel Deployment
1. Connect your GitHub repo to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

### Supabase Production
1. Create a new Supabase project
2. Run migrations: `supabase db push --project-ref your-project-ref`
3. Deploy functions: `supabase functions deploy --project-ref your-project-ref`
4. Set up cron job for daily ingestion

## Cost Estimation

- **Supabase**: Free tier sufficient for single user
- **OpenAI GPT-4**: ~$0.02-0.05 per day (20-30 items analyzed)
- **Total**: ~$1-2/month

## Future Enhancements

- [ ] Text-to-speech daily brief
- [ ] Notion/Slack integration  
- [ ] Semantic Q&A over historical items
- [ ] Multi-source expansion (HN, GitHub trending)
- [ ] Mobile app or notifications
- [ ] Advanced preference learning with embeddings
- [ ] Custom RSS feed management UI

## Troubleshooting

### Common Issues

**No news items appearing?**
- Check if RSS ingestion is working: `curl -X POST http://localhost:3000/api/trigger-ingest`
- Verify Supabase Edge Functions are deployed
- Check browser console for API errors

**Classification not working?**
- Verify OpenAI API key is set correctly
- Check Supabase function logs for errors
- Ensure database has user preferences

**Database connection issues?**
- Verify Supabase URL and keys are correct
- Check if Supabase is running: `npm run supabase:status`
- Try resetting database: `npm run supabase:reset`

## Contributing

This is a personal project, but feel free to fork and adapt for your own use case. The architecture is designed to be easily customizable for different interests and data sources.
