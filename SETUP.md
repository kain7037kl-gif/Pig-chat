# Pig Chat

A responsive chat app starter with text channels, group voice rooms and video calls.

## 1. Supabase — real-time text chat

1. Create a Supabase project at https://supabase.com/dashboard.
2. Open **SQL Editor** and run the complete contents of `supabase/schema.sql`.
3. In **Project Settings → API**, copy the Project URL and anon/public key.
4. Add these to the Vercel project as Production (and Preview if desired) environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

The current starter uses public guest channels: anyone who knows the site can read and post messages. Do not use this setup for private conversations. Before a public launch, add Supabase Auth, membership checks, moderation and anti-spam/rate limits.

## 2. LiveKit — group voice and video

1. Create a LiveKit Cloud project at https://cloud.livekit.io/.
2. Copy its WebSocket URL, API key and API secret.
3. Add these Vercel environment variables (Production and Preview):
   - `VITE_LIVEKIT_URL` = your LiveKit WebSocket URL
   - `VITE_TOKEN_ENDPOINT` = `/api/livekit-token`
   - `LIVEKIT_API_KEY` = your LiveKit API key (**server-only**)
   - `LIVEKIT_API_SECRET` = your LiveKit API secret (**server-only**)

The `api/livekit-token.js` Vercel function issues short-lived room tokens. Never put `LIVEKIT_API_SECRET` in browser code or a `VITE_*` variable, and never share it in chat.

## 3. Deploy

The GitHub repository is linked to Vercel. After the environment variables are added, redeploy the Production deployment. The browser needs HTTPS and permission to use the microphone/camera.

## 4. Local development

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in the browser-safe values.
4. Run `npm run dev`.

For local voice/video, the token endpoint must also be available locally or point to a deployed endpoint with matching LiveKit server credentials.
