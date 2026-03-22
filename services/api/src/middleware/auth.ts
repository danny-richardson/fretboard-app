import { createMiddleware } from 'hono/factory';
import { createClient } from '@supabase/supabase-js';
import { db, users } from '@fretboard/db';
import { eq } from '@fretboard/db';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export const authMiddleware = createMiddleware<{
  Variables: { userId: string; userEmail: string };
}>(async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return c.json({ error: 'Missing authorization header' }, 401);
  }

  const token = authHeader.slice(7);
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }

  const userId = data.user.id;
  const userEmail = data.user.email ?? '';

  // Auto-create user row if it doesn't exist
  const [existing] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!existing) {
    await db.insert(users).values({ id: userId, email: userEmail }).onConflictDoNothing();
  }

  c.set('userId', userId);
  c.set('userEmail', userEmail);
  await next();
});
