import { Hono } from 'hono';
import pool from '../db.js';

const activation = new Hono();

activation.get('/', async (c) => {
  const [rows] = await pool.query('SELECT * FROM activation ORDER BY id DESC LIMIT 1');
  return c.json(rows[0] || null);
});

activation.post('/', async (c) => {
  const body = await c.req.json();
  await pool.query('DELETE FROM activation');
  const [result] = await pool.query(
    'INSERT INTO activation (email, serial) VALUES (?, ?)',
    [body.email, body.serial]
  );
  const [rows] = await pool.query('SELECT * FROM activation WHERE id = ?', [result.insertId]);
  return c.json(rows[0], 201);
});

activation.delete('/', async (c) => {
  await pool.query('DELETE FROM activation');
  return c.json({ message: 'Cleared' });
});

export default activation;
