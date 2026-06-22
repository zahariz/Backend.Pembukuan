import { Hono } from 'hono';
import pool from '../db.js';

const transaksi = new Hono();

transaksi.get('/', async (c) => {
  const [rows] = await pool.query('SELECT * FROM transaksi ORDER BY date DESC');
  return c.json(rows);
});

transaksi.get('/month/:year/:month', async (c) => {
  const { year, month } = c.req.param();
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const [rows] = await pool.query(
    'SELECT * FROM transaksi WHERE date LIKE ? ORDER BY date DESC',
    [`${prefix}%`]
  );
  return c.json(rows);
});

transaksi.get('/:id', async (c) => {
  const id = c.req.param('id');
  const [rows] = await pool.query('SELECT * FROM transaksi WHERE id = ?', [id]);
  if (!rows.length) return c.json({ error: 'Not found' }, 404);
  return c.json(rows[0]);
});

transaksi.post('/', async (c) => {
  const body = await c.req.json();
  const [result] = await pool.query(
    `INSERT INTO transaksi (orderId, date, qty, noResi, notes)
     VALUES (?, ?, ?, ?, ?)`,
    [body.orderId, body.date, body.qty, body.noResi, body.notes]
  );
  const [rows] = await pool.query('SELECT * FROM transaksi WHERE id = ?', [result.insertId]);
  return c.json(rows[0], 201);
});

transaksi.put('/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const fields = [];
  const values = [];
  const allowed = ['orderId', 'date', 'qty', 'noResi', 'notes'];
  for (const key of allowed) {
    if (body[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(body[key]);
    }
  }
  if (!fields.length) return c.json({ error: 'No fields to update' }, 400);
  values.push(id);
  await pool.query(`UPDATE transaksi SET ${fields.join(', ')} WHERE id = ?`, values);
  const [rows] = await pool.query('SELECT * FROM transaksi WHERE id = ?', [id]);
  return c.json(rows[0]);
});

transaksi.delete('/:id', async (c) => {
  const id = c.req.param('id');
  await pool.query('DELETE FROM transaksi WHERE id = ?', [id]);
  return c.json({ message: 'Deleted' });
});

export default transaksi;
