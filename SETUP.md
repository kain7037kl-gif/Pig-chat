# Pig Chat

A responsive chat app starter with text channels, group voice rooms and video calls.

## 1. Run it
1. Install Node.js 20 or newer.
2. Unzip this folder and open a terminal inside it.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and fill in your Supabase and LiveKit settings.
5. Run `npm run dev` and open the local URL shown in the terminal.

## 2. Enable real-time text chat (Supabase)
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Project Settings → API, copy the Project URL and anon/public key into `.env`.
4. The sample SQL is intentionally a simple public-room starter. Before a public launch, add authentication, membership checks, anti-spam limits and stricter RLS policies.

## 3. Enable group voice and video (LiveKit)
1. Create a LiveKit Cloud project.
2. Put its WebSocket URL in `VITE_LIVEKIT_URL`.
3. Create a trusted token endpoint that authenticates the user and issues a short-lived LiveKit room token. Set its URL as `VITE_TOKEN_ENDPOINT`.
4. Never put a LiveKit API secret in browser code or a VITE_ variable. The browser only receives a short-lived access token from your server.

The app sends `{ "room": "<channel>", "identity": "<display name>" }` to the token endpoint and expects `{ "token": "..." }` in response.

## 4. Deploy to Vercel
1. Push this project to a GitHub repository.
2. Import the repository in Vercel.
3. Add the same `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_LIVEKIT_URL`, and `VITE_TOKEN_ENDPOINT` environment variables in Vercel Project Settings.
4. Deploy. Redeploy after changing environment variables.

## Notes
- The UI works in demo mode without credentials, but messages are only stored in the current browser session.
- Real-time shared messages require Supabase.
- Group voice/video require LiveKit and a secure token server.
- Use HTTPS in production so browser microphone/camera permissions work.
