import { AccessToken } from 'livekit-server-sdk';

const ALLOWED_ROOMS = new Set(['general', 'gaming', 'music', 'random']);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Only accept requests from this deployed site.
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin) {
    try {
      if (new URL(origin).host !== host) {
        return res.status(403).json({ error: 'Origin not allowed' });
      }
    } catch {
      return res.status(403).json({ error: 'Invalid origin' });
    }
  }

  const { room, identity } = req.body ?? {};
  if (!ALLOWED_ROOMS.has(room) || typeof identity !== 'string') {
    return res.status(400).json({ error: 'Invalid room or identity' });
  }

  const safeIdentity = identity.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
  if (!safeIdentity) {
    return res.status(400).json({ error: 'A valid display name is required' });
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  if (!apiKey || !apiSecret) {
    return res.status(503).json({ error: 'LiveKit server is not configured yet' });
  }

  try {
    const token = new AccessToken(apiKey, apiSecret, {
      identity: safeIdentity,
      ttl: '10m',
    });
    token.addGrant({
      roomJoin: true,
      room,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });
    return res.status(200).json({ token: await token.toJwt() });
  } catch {
    return res.status(500).json({ error: 'Could not create a call token' });
  }
}
