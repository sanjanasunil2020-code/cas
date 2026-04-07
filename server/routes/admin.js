const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// ── GET /api/admin/users ──────────────────────────────────────────────────────
router.get('/users', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, first_name || ' ' || last_name AS name, email, '-' AS department, '-' AS year, status, created_at 
       FROM users 
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Fetch users error:', err.message);
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

// ── PUT /api/admin/users/:id/status ───────────────────────────────────────────
router.put('/users/:id/status', auth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  if (!['pending', 'accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    const result = await pool.query(
      `UPDATE users SET status = $1 WHERE id = $2 RETURNING id, status`,
      [status, id]
    );
    
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ message: 'User status updated', user: result.rows[0] });
  } catch (err) {
    console.error('Update user status error:', err.message);
    res.status(500).json({ error: 'Failed to update user status.' });
  }
});

// ── GET /api/admin/canteens/:canteenId/orders ───────────────────────────────
router.get('/canteens/:canteenId/orders', auth, async (req, res) => {
  const { canteenId } = req.params;
  
  try {
    const result = await pool.query(
      `SELECT o.id, o.total_amount, o.status, o.payment_qr, o.created_at, o.delivery_location, o.delivery_person,
              (u.first_name || ' ' || u.last_name) as user_name, u.email as user_email, u.status as user_status,
              json_agg(json_build_object(
                'name', mi.name,
                'quantity', oi.quantity,
                'price', oi.unit_price
              )) as items
       FROM orders o
       JOIN users u ON o.user_id = u.id
       JOIN order_items oi ON oi.order_id = o.id
       JOIN menu_items mi ON mi.id = oi.menu_item_id
       WHERE o.canteen_id = $1
       GROUP BY o.id, u.id
       ORDER BY o.created_at DESC`,
      [canteenId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Fetch canteen orders error:', err.message);
    res.status(500).json({ error: 'Failed to fetch canteen orders.' });
  }
});

module.exports = router;
