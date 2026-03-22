import { Hono } from 'hono';
import { eq } from '@fretboard/db';
import { db, songs } from '@fretboard/db';
import { authMiddleware } from '../middleware/auth';
import { getTrack, getAudioFeatures, parseSpotifyKey } from '../lib/spotify';
import { generateSongDNA } from '../lib/anthropic';

export const songsRoute = new Hono<{
  Variables: { userId: string; userEmail: string };
}>();

// POST /api/v1/songs — Add a song to global catalog (from Spotify track ID or manual)
songsRoute.post('/', authMiddleware, async (c) => {
  const body = await c.req.json<{
    spotifyTrackId?: string;
    title?: string;
    artist?: string;
    album?: string;
    albumArtUrl?: string;
    durationMs?: number;
  }>();

  // If Spotify track ID provided, fetch metadata from Spotify
  if (body.spotifyTrackId) {
    const existing = await db
      .select()
      .from(songs)
      .where(eq(songs.spotifyTrackId, body.spotifyTrackId))
      .limit(1);

    if (existing[0]) return c.json({ song: existing[0] });

    const track = await getTrack(body.spotifyTrackId);
    const features = await getAudioFeatures(body.spotifyTrackId);

    const [song] = await db.insert(songs).values({
      spotifyTrackId: track.spotifyTrackId,
      title: track.title,
      artist: track.artist,
      album: track.album,
      albumArtUrl: track.albumArtUrl,
      durationMs: track.durationMs,
      bpm: features ? Math.round(features.tempo) : null,
      key: features ? parseSpotifyKey(features.key, features.mode) : null,
      timeSignature: features ? `${features.time_signature}/4` : '4/4',
    }).returning();

    return c.json({ song }, 201);
  }

  // Manual entry
  if (!body.title || !body.artist) {
    return c.json({ error: 'title and artist required for manual entry' }, 400);
  }

  const [song] = await db.insert(songs).values({
    title: body.title,
    artist: body.artist,
    album: body.album,
    albumArtUrl: body.albumArtUrl,
    durationMs: body.durationMs,
  }).returning();

  return c.json({ song }, 201);
});

// GET /api/v1/songs/:id
songsRoute.get('/:id', async (c) => {
  const [song] = await db.select().from(songs).where(eq(songs.id, c.req.param('id'))).limit(1);
  if (!song) return c.json({ error: 'Not found' }, 404);
  return c.json({ song });
});

// POST /api/v1/songs/:id/dna/generate — Trigger AI Song DNA generation
songsRoute.post('/:id/dna/generate', authMiddleware, async (c) => {
  const [song] = await db.select().from(songs).where(eq(songs.id, c.req.param('id'))).limit(1);
  if (!song) return c.json({ error: 'Not found' }, 404);

  // Return cached if already generated
  if (song.dnaGeneratedAt && song.dnaBlueprint) {
    return c.json({
      cached: true,
      blueprint: song.dnaBlueprint,
      fingerprints: song.dnaFingerprints,
      connections: song.dnaConnections,
    });
  }

  try {
    const dna = await generateSongDNA({
      title: song.title,
      artist: song.artist,
      key: song.key ?? undefined,
      bpm: song.bpm ?? undefined,
      timeSignature: song.timeSignature ?? undefined,
    });

    const [updated] = await db
      .update(songs)
      .set({
        dnaBlueprint: dna.blueprint,
        dnaFingerprints: dna.fingerprints,
        dnaConnections: dna.connections,
        dnaGeneratedAt: new Date(),
      })
      .where(eq(songs.id, song.id))
      .returning();

    return c.json({
      cached: false,
      blueprint: updated.dnaBlueprint,
      fingerprints: updated.dnaFingerprints,
      connections: updated.dnaConnections,
    });
  } catch (err) {
    console.error('DNA generation error:', err);
    return c.json({ error: 'AI generation failed' }, 500);
  }
});

// GET /api/v1/songs/:id/dna/status
songsRoute.get('/:id/dna/status', async (c) => {
  const [song] = await db.select({
    id: songs.id,
    dnaGeneratedAt: songs.dnaGeneratedAt,
  }).from(songs).where(eq(songs.id, c.req.param('id'))).limit(1);

  if (!song) return c.json({ error: 'Not found' }, 404);
  return c.json({ ready: !!song.dnaGeneratedAt, generatedAt: song.dnaGeneratedAt });
});

export { songsRoute as songs };
