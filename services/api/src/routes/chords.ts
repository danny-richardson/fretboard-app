import { Hono } from 'hono';
import { eq, and } from '@fretboard/db';
import { db, chords } from '@fretboard/db';

export const chordsRoute = new Hono();

// GET /api/v1/chords?root=G&type=major
chordsRoute.get('/', async (c) => {
  const root = c.req.query('root');
  const type = c.req.query('type');

  let query = db.select().from(chords);
  // Build filters dynamically
  const conditions = [];
  if (root) conditions.push(eq(chords.root, root));
  if (type) conditions.push(eq(chords.type, type));

  const results = conditions.length
    ? await db.select().from(chords).where(and(...conditions))
    : await db.select().from(chords);

  return c.json({ chords: results });
});

// GET /api/v1/chords/:id
chordsRoute.get('/:id', async (c) => {
  const [chord] = await db.select().from(chords).where(eq(chords.id, c.req.param('id'))).limit(1);
  if (!chord) return c.json({ error: 'Not found' }, 404);
  return c.json({ chord });
});

export { chordsRoute as chords };
