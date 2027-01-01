# SongReel Studio — MeaningSync AI

Meaning-aware music-video planner for Kannada, Hindi and Telugu songs. The studio creates a lyric-led storyboard, alternates AI-generated scenes with portrait stock footage, and chooses recurring characters automatically when the story calls for them.

## Current implementation
- Responsive Next.js studio UI with audio upload, language/style/duration controls and lyric entry.
- Gemini-powered meaning/storyboard API (falls back to a clearly labelled local preview plan when no Gemini key is configured).
- fal queue API scaffold for text-to-video scene generation.
- Pexels portrait video search API scaffold.
- Secrets are server-only environment variables.

## Required environment variables
Copy `.env.example` to `.env.local` and set:
- `GEMINI_API_KEY`: Gemini API key for multilingual lyric/story analysis.
- `FAL_KEY`: fal API key for AI video generation.
- `FAL_VIDEO_MODEL`: a fal text-to-video model ID whose input schema accepts the prompt and duration fields; model schemas vary.
- `PEXELS_API_KEY`: Pexels API key for stock footage.

Do not commit real API keys. Configure them in the deployment provider's environment/secrets settings.

## Run locally
```bash
npm install
npm run dev
```

## Important
The storyboard and provider endpoints are the first integration layer, not a completed end-to-end MP4 renderer yet. Model-specific video input mapping, queue polling, asset storage, beat analysis and final FFmpeg/Remotion rendering must be completed and tested before calling this production-ready. Only use songs and clips you own or have permission to use.
