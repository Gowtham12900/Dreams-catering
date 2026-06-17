const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/reviews/video — returns only approved video reviews
router.get('/video', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, customer_name, event_type, review_text, instagram_url,
              profile_image, is_approved, created_at
       FROM video_reviews
       WHERE is_approved = 1
       ORDER BY created_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching video reviews:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/reviews/messages — returns only approved message/text reviews
router.get('/messages', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT id, client_name AS name, review AS message, rating,
              event_type, is_approved, created_at
       FROM testimonials
       WHERE is_approved = 1
       ORDER BY created_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching message reviews:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
