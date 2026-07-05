import { Hono } from 'hono';
import pool from '../db.js';

const importRoute = new Hono();

importRoute.post('/', async (c) => {
  const body = await c.req.json();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query('DELETE FROM transaksi');
    await connection.query('DELETE FROM orders');

    const ordersData = body.orders || [];
    const transaksiData = body.transaksi || [];

    for (const order of ordersData) {
      await connection.query(
        `INSERT INTO orders (id, customer, description, qty, soldQty, dateIn, deadline, tailor, notes, notes2, notes3, beres1Date, payetDate, beres2Date, aplikasiDate, kirimDate, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [order.id, order.customer, order.description, order.qty ?? 1, order.soldQty ?? 0,
         order.dateIn, order.deadline, order.tailor, order.notes, order.notes2, order.notes3,
         order.beres1Date, order.payetDate, order.beres2Date, order.aplikasiDate, order.kirimDate,
         order.createdAt || new Date().toISOString().slice(0, 19).replace('T', ' '),
         order.updatedAt || new Date().toISOString().slice(0, 19).replace('T', ' ')]
      );
    }

    for (const t of transaksiData) {
      await connection.query(
        `INSERT INTO transaksi (id, orderId, date, qty, noResi, notes, createdAt)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [t.id, t.orderId, t.date, t.qty, t.noResi, t.notes, t.createdAt || new Date().toISOString().slice(0, 19).replace('T', ' ')]
      );
    }

    await connection.commit();
    return c.json({ orders: ordersData.length, transaksi: transaksiData.length });
  } catch (e) {
    await connection.rollback();
    return c.json({ error: e.sqlMessage || e.message }, 400);
  } finally {
    connection.release();
  }
});

export default importRoute;
