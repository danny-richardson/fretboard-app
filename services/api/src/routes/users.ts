import { Hono } from 'hono';
import { eq } from '@fretboard/db';
import { db, users } from '@fretboard/db';
import { authMiddleware } from '../middleware/auth';

export const usersRoute = new Hono<{
  Variables: { userId: string; userEmail: string };
}>();

usersRoute.use('*', authMiddleware);

// GET /api/v1/users/me
usersRoute.get('/me', async (c) => {
  const userId = c.get('userId');
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) return c.json({ error: 'User not found' }, 404);

  const { spotifyAccessToken, spotifyRefreshToken, ...safeUser } = user;
  return c.json({ user: safeUser });
});

// PATCH /api/v1/users/me
usersRoute.patch('/me', async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<{
    displayName?: string;
    weeklyGoalMinutes?: number;
  }>();

  const [updated] = await db
    .update(users)
    .set(body)
    .where(eq(users.id, userId))
    .returning();

  const { spotifyAccessToken, spotifyRefreshToken, ...safeUser } = updated;
  return c.json({ user: safeUser });
});

// POST /api/v1/users/me/streak/rescue — Use a rescue token
usersRoute.post('/me/streak/rescue', async (c) => {
  const userId = c.get('userId');
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

  if (!user) return c.json({ error: 'User not found' }, 404);
  if ((user.streakRescueTokens ?? 0) < 1) {
    return c.json({ error: 'No rescue tokens remaining' }, 400);
  }

  await db.update(users).set({
    streakRescueTokens: (user.streakRescueTokens ?? 1) - 1,
    // Keep streak alive — set lastPracticeDate to yesterday so checkin tomorrow works
    lastPracticeDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
  }).where(eq(users.id, userId));

  return c.json({ ok: true, rescueTokensRemaining: (user.streakRescueTokens ?? 1) - 1 });
});

export { usersRoute as users };
