import { Hono } from 'hono';
import pool from '../db.js';

const orders = new Hono();

orders.get('/', async (c) => {
  const [rows] = await pool.query('SELECT * FROM orders ORDER BY dateIn DESC');
  return c.json(rows);
});

orders.get('/month/:year/:month', async (c) => {
  const { year, month } = c.req.param();
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  const [rows] = await pool.query(
    'SELECT * FROM orders WHERE dateIn LIKE ? ORDER BY dateIn DESC',
    [`${prefix}%`]
  );
  return c.json(rows);
});

orders.get('/:id', async (c) => {
  const id = c.req.param('id');
  const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
  if (!rows.length) return c.json({ error: 'Not found' }, 404);
  return c.json(rows[0]);
});

orders.post('/', async (c) => {
  const body = await c.req.json();
  const [result] = await pool.query(
    `INSERT INTO orders (customer, description, qty, soldQty, dateIn, deadline, tailor, notes, notes2, notes3)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [body.customer, body.description, body.qty ?? 1, body.soldQty ?? 0,
     body.dateIn, body.deadline, body.tailor, body.notes, body.notes2, body.notes3]
  );
  const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [result.insertId]);
  return c.json(rows[0], 201);
});

orders.put('/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const fields = [];
  const values = [];
  const allowed = [
    'customer', 'description', 'qty', 'soldQty', 'dateIn', 'deadline',
    'tailor', 'notes', 'notes2', 'notes3', 'beres1Date', 'payetDate', 'beres2Date',
    'aplikasiDate', 'kirimDate'
  ];
  for (const key of allowed) {
    if (body[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(body[key]);
    }
  }
  if (!fields.length) return c.json({ error: 'No fields to update' }, 400);
  values.push(id);
  await pool.query(`UPDATE orders SET ${fields.join(', ')} WHERE id = ?`, values);
  const [rows] = await pool.query('SELECT * FROM orders WHERE id = ?', [id]);
  return c.json(rows[0]);
});

orders.delete('/:id', async (c) => {
  const id = c.req.param('id');
  await pool.query('DELETE FROM orders WHERE id = ?', [id]);
  return c.json({ message: 'Deleted' });
});

export default orders;
