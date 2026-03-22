import { Hono } from 'hono';
import { searchTracks } from '../lib/spotify';

export const spotify = new Hono();

// GET /api/v1/spotify/search?q=blackbird+beatles&limit=20
spotify.get('/search', async (c) => {
  const q = c.req.query('q');
  const limit = parseInt(c.req.query('limit') ?? '20') || 20;

  if (!q) return c.json({ error: 'Query param "q" required' }, 400);

  try {
    const tracks = await searchTracks(q, Math.min(limit, 10));
    return c.json({ tracks });
  } catch (err) {
    console.error('Spotify search error:', err);
    return c.json({ error: 'Spotify search failed' }, 500);
  }
});
