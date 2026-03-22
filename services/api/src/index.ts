import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { songs } from './routes/songs';
import { library } from './routes/library';
import { spotify } from './routes/spotify';
import { chords } from './routes/chords';
import { users } from './routes/users';

const app = new Hono();

app.use('*', cors());
app.use('*', logger());

app.get('/health', (c) => c.json({ ok: true }));

const api = app.basePath('/api/v1');
api.route('/songs', songs);
api.route('/library', library);
api.route('/spotify', spotify);
api.route('/chords', chords);
api.route('/users', users);

const port = parseInt(process.env.PORT ?? '3001');

serve({ fetch: app.fetch, port }, () => {
  console.log(`API running on http://localhost:${port}`);
});
