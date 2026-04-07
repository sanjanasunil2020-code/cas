const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// ── GET /api/canteens ─────────────────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, location, status, image_url as image, description FROM canteens ORDER BY id'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Canteens fetch error:', err.message);
    res.status(500).json({ error: 'Failed to load canteens.' });
  }
});

module.exports = router;
