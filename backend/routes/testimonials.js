const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /testimonials
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, client_name as name, review as message, rating, is_approved as show_on_website FROM testimonials WHERE is_approved = 1 ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
