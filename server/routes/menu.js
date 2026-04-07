const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// ── GET /api/menu/:canteenId ──────────────────────────────────────────────────
router.get('/:canteenId', auth, async (req, res) => {
  const { canteenId } = req.params;
  const id = parseInt(canteenId);

  if (isNaN(id)) {
    return res.status(400).json({ error: 'Invalid canteen ID.' });
  }

  try {
    const result = await pool.query(
      `SELECT id, canteen_id, name, price, category, image_url as image
       FROM menu_items
       WHERE canteen_id = $1
       ORDER BY category, name`,
      [id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Menu fetch error:', err.message);
    res.status(500).json({ error: 'Failed to load menu.' });
  }
});

module.exports = router;
