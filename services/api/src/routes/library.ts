import { Hono } from 'hono';
import { eq, and, desc } from '@fretboard/db';
import { db, userSongs, songs, practiceSessions, users } from '@fretboard/db';
import { authMiddleware } from '../middleware/auth';
import { fetchTabContent } from '../lib/tabImport';
import type { SongStatus } from '@fretboard/types';

export const library = new Hono<{
  Variables: { userId: string; userEmail: string };
}>();

library.use('*', authMiddleware);

// GET /api/v1/library
library.get('/', async (c) => {
  const userId = c.get('userId');
  const rows = await db
    .select()
    .from(userSongs)
    .innerJoin(songs, eq(userSongs.songId, songs.id))
    .where(eq(userSongs.userId, userId))
    .orderBy(desc(userSongs.addedAt));

  return c.json({ library: rows });
});

// POST /api/v1/library — Add song to user's library
library.post('/', async (c) => {
  const userId = c.get('userId');
  const { songId } = await c.req.json<{ songId: string }>();

  if (!songId) return c.json({ error: 'songId required' }, 400);

  const [existing] = await db
    .select()
    .from(userSongs)
    .where(and(eq(userSongs.userId, userId), eq(userSongs.songId, songId)))
    .limit(1);

  if (existing) return c.json({ userSong: existing });

  const [userSong] = await db.insert(userSongs).values({ userId, songId }).returning();

  // Award XP for adding a song
  await awardXp(userId, 10);

  return c.json({ userSong }, 201);
});

// PATCH /api/v1/library/:userSongId
library.patch('/:userSongId', async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<{
    status?: SongStatus;
    notes?: string;
    sectionProgress?: Record<string, number>;
  }>();

  const [existing] = await db
    .select()
    .from(userSongs)
    .where(and(eq(userSongs.id, c.req.param('userSongId')), eq(userSongs.userId, userId)))
    .limit(1);

  if (!existing) return c.json({ error: 'Not found' }, 404);

  const updates: Partial<typeof existing> = {};
  if (body.status) updates.status = body.status;
  if (body.notes !== undefined) updates.notes = body.notes;
  if (body.sectionProgress) {
    updates.sectionProgress = body.sectionProgress;
    updates.masteryScore = calculateMasteryScore({
      sectionProgress: body.sectionProgress,
      completedChallenges: existing.completedChallenges ?? [],
      totalPracticeMinutes: existing.totalPracticeMinutes ?? 0,
    });
  }

  const [updated] = await db
    .update(userSongs)
    .set(updates)
    .where(eq(userSongs.id, existing.id))
    .returning();

  // Award XP for status upgrade
  if (body.status && body.status !== existing.status) {
    if (body.status === 'mastered') await awardXp(userId, 200);
    else await awardXp(userId, 75);
  }

  return c.json({ userSong: updated });
});

// DELETE /api/v1/library/:userSongId
library.delete('/:userSongId', async (c) => {
  const userId = c.get('userId');
  const [existing] = await db
    .select()
    .from(userSongs)
    .where(and(eq(userSongs.id, c.req.param('userSongId')), eq(userSongs.userId, userId)))
    .limit(1);

  if (!existing) return c.json({ error: 'Not found' }, 404);

  await db.delete(userSongs).where(eq(userSongs.id, existing.id));
  return c.json({ ok: true });
});

// POST /api/v1/library/:userSongId/session — Log a practice session
library.post('/:userSongId/session', async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<{
    durationMinutes: number;
    sectionsWorked?: string[];
    bpmPracticed?: number;
    notes?: string;
  }>();

  const [userSong] = await db
    .select()
    .from(userSongs)
    .where(and(eq(userSongs.id, c.req.param('userSongId')), eq(userSongs.userId, userId)))
    .limit(1);

  if (!userSong) return c.json({ error: 'Not found' }, 404);

  // Calculate XP
  let xp = 20; // base
  if (body.durationMinutes >= 30) xp = 50;

  const [session] = await db.insert(practiceSessions).values({
    userId,
    userSongId: userSong.id,
    durationMinutes: body.durationMinutes,
    sectionsWorked: body.sectionsWorked,
    bpmPracticed: body.bpmPracticed,
    notes: body.notes,
    xpAwarded: xp,
  }).returning();

  // Update userSong stats
  await db
    .update(userSongs)
    .set({
      totalPracticeMinutes: (userSong.totalPracticeMinutes ?? 0) + body.durationMinutes,
      lastPracticedAt: new Date(),
      xpEarned: (userSong.xpEarned ?? 0) + xp,
    })
    .where(eq(userSongs.id, userSong.id));

  // Award XP + streak check-in
  await awardXp(userId, xp);
  await handleStreakCheckin(userId);

  return c.json({ session, xpAwarded: xp }, 201);
});

// POST /api/v1/library/:userSongId/tab — Save raw pasted tab text
library.post('/:userSongId/tab', async (c) => {
  const userId = c.get('userId');
  const userSongId = c.req.param('userSongId');
  const { content, source } = await c.req.json<{ content: string; source?: string }>();

  if (!content?.trim()) return c.json({ error: 'content required' }, 400);

  const [entry] = await db
    .select()
    .from(userSongs)
    .where(and(eq(userSongs.id, userSongId), eq(userSongs.userId, userId)))
    .limit(1);

  if (!entry) return c.json({ error: 'Not found' }, 404);

  await db
    .update(userSongs)
    .set({ tabContent: content, tabSource: source ?? 'pasted', tabParsedAt: new Date() })
    .where(eq(userSongs.id, userSongId));

  return c.json({ tabContent: content, tabSource: source ?? 'pasted' });
});

// POST /api/v1/library/:userSongId/tab/import
library.post('/:userSongId/tab/import', async (c) => {
  const userId = c.get('userId');
  const userSongId = c.req.param('userSongId');

  let body: { url?: string } = {};
  try { body = await c.req.json(); } catch { /* empty body */ }
  const { url } = body;

  if (!url) return c.json({ error: 'url required' }, 400);

  console.log('[tab/import] userSongId=%s userId=%s', userSongId, userId);

  const [entry] = await db
    .select()
    .from(userSongs)
    .where(and(eq(userSongs.id, userSongId), eq(userSongs.userId, userId)))
    .limit(1);

  console.log('[tab/import] entry found:', !!entry);

  if (!entry) return c.json({ error: 'Not found' }, 404);

  try {
    const { content, source } = await fetchTabContent(url);
    await db
      .update(userSongs)
      .set({ tabUrl: url, tabContent: content, tabSource: source, tabParsedAt: new Date() })
      .where(eq(userSongs.id, userSongId));
    return c.json({ tabContent: content, tabSource: source });
  } catch (err: unknown) {
    console.error('[tab/import] fetchTabContent error:', err);
    const message = err instanceof Error ? err.message : 'Failed to import tab';
    return c.json({ error: message }, 422);
  }
});

// GET /api/v1/library/:userSongId/sessions
library.get('/:userSongId/sessions', async (c) => {
  const userId = c.get('userId');
  const rows = await db
    .select()
    .from(practiceSessions)
    .where(and(
      eq(practiceSessions.userSongId, c.req.param('userSongId')),
      eq(practiceSessions.userId, userId),
    ))
    .orderBy(desc(practiceSessions.createdAt));

  return c.json({ sessions: rows });
});

// --- Helpers ---

function calculateMasteryScore(data: {
  sectionProgress: Record<string, number>;
  completedChallenges: string[];
  totalPracticeMinutes: number;
}): number {
  const sectionScores = Object.values(data.sectionProgress);
  const avgSection = sectionScores.length
    ? sectionScores.reduce((a, b) => a + b, 0) / sectionScores.length
    : 0;
  const challengeBonus = data.completedChallenges.length * 4;
  const practiceBonus = Math.min(data.totalPracticeMinutes / 10, 20);
  return Math.min(Math.round(avgSection * 0.6 + challengeBonus + practiceBonus), 100);
}

async function awardXp(userId: string, xp: number) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return;
  const newXp = (user.totalXp ?? 0) + xp;
  const newLevel = calculateLevel(newXp);
  await db.update(users).set({ totalXp: newXp, level: newLevel }).where(eq(users.id, userId));
}

function calculateLevel(xp: number): number {
  if (xp < 2500) return Math.max(1, Math.floor(xp / 500) + 1);
  if (xp < 7500) return Math.floor((xp - 2500) / 1000) + 6;
  if (xp < 20000) return Math.floor((xp - 7500) / 1250) + 11;
  if (xp < 50000) return Math.floor((xp - 20000) / 2000) + 21;
  if (xp < 100000) return Math.floor((xp - 50000) / 3333) + 36;
  return 51;
}

async function handleStreakCheckin(userId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return;

  const today = new Date().toISOString().split('T')[0];
  if (user.lastPracticeDate === today) return; // already checked in today

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const streakContinues = user.lastPracticeDate === yesterday;

  const newStreak = streakContinues ? (user.currentStreak ?? 0) + 1 : 1;
  const multiplier = newStreak >= 30 ? 2.0 : newStreak >= 14 ? 1.5 : newStreak >= 7 ? 1.25 : 1.0;
  const streakXp = Math.round(15 * multiplier);

  await db.update(users).set({
    currentStreak: newStreak,
    longestStreak: Math.max(newStreak, user.longestStreak ?? 0),
    lastPracticeDate: today,
    totalXp: (user.totalXp ?? 0) + streakXp,
  }).where(eq(users.id, userId));
}
