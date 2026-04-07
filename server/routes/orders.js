const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

const DELIVERY_MEN = ['Ramesh', 'Suresh', 'John', 'Ali', 'Vikram', 'Rajesh'];

// ── POST /api/orders ──────────────────────────────────────────────────────────
// Body: { canteenId, items: [{ menuItemId, quantity, price }], deliveryLocation }
router.post('/', auth, async (req, res) => {
  const { canteenId, items, deliveryLocation } = req.body;
  const userId = req.user.id;

  if (!canteenId || !items || !Array.isArray(items) || items.length === 0 || !deliveryLocation) {
    return res.status(400).json({ error: 'canteenId, items, and deliveryLocation are required.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const deliveryPerson = DELIVERY_MEN[Math.floor(Math.random() * DELIVERY_MEN.length)];
    const paymentQr = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=pay_canteen_${canteenId}_amount_${totalAmount}_user_${userId}_time_${Date.now()}`;

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, canteen_id, total_amount, status, delivery_location, delivery_person, payment_qr)
       VALUES ($1, $2, $3, 'pending', $4, $5, $6) RETURNING id, total_amount, status, delivery_location, delivery_person, payment_qr, created_at`,
      [userId, canteenId, totalAmount, deliveryLocation, deliveryPerson, paymentQr]
    );

    const order = orderResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price)
         VALUES ($1, $2, $3, $4)`,
        [order.id, item.menuItemId, item.quantity, item.price]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Order placed successfully!',
      order: {
        id: order.id,
        totalAmount: order.total_amount,
        status: order.status,
        deliveryLocation: order.delivery_location,
        deliveryPerson: order.delivery_person,
        paymentQr: order.payment_qr,
        createdAt: order.created_at,
        itemCount: items.reduce((sum, i) => sum + i.quantity, 0)
      }
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Order creation error:', err.message);
    res.status(500).json({ error: 'Failed to place order. Please try again.' });
  } finally {
    client.release();
  }
});

// ── GET /api/orders/my ────────────────────────────────────────────────────────
router.get('/my', auth, async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT o.id, o.total_amount, o.status, o.created_at,
              c.name as canteen_name,
              json_agg(json_build_object(
                'name', mi.name,
                'quantity', oi.quantity,
                'price', oi.unit_price
              )) as items
       FROM orders o
       JOIN canteens c ON o.canteen_id = c.id
       JOIN order_items oi ON oi.order_id = o.id
       JOIN menu_items mi ON mi.id = oi.menu_item_id
       WHERE o.user_id = $1
       GROUP BY o.id, c.name
       ORDER BY o.created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Orders fetch error:', err.message);
    res.status(500).json({ error: 'Failed to fetch orders.' });
  }
});

// ── GET /api/orders/:orderId ──────────────────────────────────────────────────
router.get('/:orderId', auth, async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT o.id, o.total_amount, o.status, o.delivery_location, o.delivery_person, o.payment_qr, o.payment_status, o.created_at,
              c.name as canteen_name,
              json_agg(json_build_object(
                'name', mi.name,
                'quantity', oi.quantity,
                'price', oi.unit_price
              )) as items
       FROM orders o
       JOIN canteens c ON o.canteen_id = c.id
       JOIN order_items oi ON oi.order_id = o.id
       JOIN menu_items mi ON mi.id = oi.menu_item_id
       WHERE o.id = $1 AND o.user_id = $2
       GROUP BY o.id, c.name`,
      [orderId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Order fetch error:', err.message);
    res.status(500).json({ error: 'Failed to fetch order.' });
  }
});

// ── POST /api/orders/:orderId/pay (Simulated Payment) ───────────────────────
router.post('/:orderId/pay', auth, async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `UPDATE orders 
       SET payment_status = 'paid' 
       WHERE id = $1 AND user_id = $2 
       RETURNING id, payment_status, status`,
      [orderId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Order not found or unauthorized.' });
    }

    res.json({ message: 'Payment successful', order: result.rows[0] });
  } catch (err) {
    console.error('Payment error:', err.message);
    res.status(500).json({ error: 'Failed to process payment.' });
  }
});

// ── POST /api/orders/:orderId/advance (Simulated Progress) ───────────────────
router.post('/:orderId/advance', auth, async (req, res) => {
  const { orderId } = req.params;
  const userId = req.user.id;

  try {
    const current = await pool.query(`SELECT status FROM orders WHERE id = $1 AND user_id = $2`, [orderId, userId]);
    if (current.rows.length === 0) return res.status(404).json({ error: 'Order not found.' });

    let nextStatus = current.rows[0].status;
    if (nextStatus === 'pending') nextStatus = 'preparing';
    else if (nextStatus === 'preparing') nextStatus = 'ready';
    else if (nextStatus === 'ready') nextStatus = 'out_for_delivery';
    else if (nextStatus === 'out_for_delivery') nextStatus = 'completed';

    const result = await pool.query(
      `UPDATE orders SET status = $1 WHERE id = $2 AND user_id = $3 RETURNING id, status`,
      [nextStatus, orderId, userId]
    );

    res.json({ message: 'Status advanced', order: result.rows[0] });
  } catch (err) {
    console.error('Advance error:', err.message);
    res.status(500).json({ error: 'Failed to advance status.' });
  }
});

module.exports = router;
