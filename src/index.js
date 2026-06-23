import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import 'dotenv/config';
import orders from './routes/orders.js';
import transaksi from './routes/transaksi.js';
import activation from './routes/activation.js';
import importRoute from './routes/import.js';

const app = new Hono();

app.use('*', cors());
app.use('*', logger());

app.get('/', (c) => c.json({ message: 'Backend Pembukuan App API' }));

app.route('/api/orders', orders);
app.route('/api/transaksi', transaksi);
app.route('/api/activation', activation);
app.route('/api/import', importRoute);

const port = parseInt(process.env.PORT || '3001');

console.log(`Server running on http://localhost:${port}`);

serve({ fetch: app.fetch, port });
