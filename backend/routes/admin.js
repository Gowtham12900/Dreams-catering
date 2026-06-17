const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db');
const { verifyAdminToken } = require('../middleware/auth');

const { upload } = require('../middleware/multer');

// Helper for JWT
const JWT_SECRET = process.env.JWT_SECRET || 'dreams_catering_super_secret_jwt_key_2024';

// === AUTH ROUTES ===

// POST /api/admin/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    // using email or username (name column in db, but frontend usually uses email or a 'username' field, let's check email or name)
    const [admins] = await db.execute('SELECT * FROM admins WHERE email = ? OR name = ?', [username, username]);
    
    if (admins.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const admin = admins[0];
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ success: true, token, user: { id: admin.id, name: admin.name, role: admin.role } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
});

// Protect all routes below this line
router.use(verifyAdminToken);

// === DASHBOARD ROUTES ===

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [[{ totalEnquiries }]] = await db.query('SELECT COUNT(*) as totalEnquiries FROM bookings');
    const [[{ totalAnbuThanam }]] = await db.query('SELECT COUNT(*) as totalAnbuThanam FROM anbu_thanam');
    const [[{ totalTestimonials }]] = await db.query('SELECT COUNT(*) as totalTestimonials FROM testimonials');
    const [[{ totalGallery }]] = await db.query('SELECT COUNT(*) as totalGallery FROM gallery');
    const [[{ pendingEnquiries }]] = await db.query('SELECT COUNT(*) as pendingEnquiries FROM bookings WHERE status = "pending"');
    const [[{ confirmedEnquiries }]] = await db.query('SELECT COUNT(*) as confirmedEnquiries FROM bookings WHERE status = "confirmed"');
    
    const [recentBookings] = await db.query('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 5');

    // Avg response hours (rough estimation based on responded_at - created_at)
    const [[{ avgResponseHours }]] = await db.query('SELECT AVG(TIMESTAMPDIFF(HOUR, created_at, responded_at)) as avgResponseHours FROM bookings WHERE responded_at IS NOT NULL');

    res.json({
      success: true,
      data: {
        totalEnquiries,
        totalAnbuThanam,
        totalTestimonials,
        totalGallery,
        pendingEnquiries,
        confirmedEnquiries,
        recentBookings,
        avgResponseHours: avgResponseHours ? parseFloat(avgResponseHours).toFixed(1) : 0
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Dashboard stats error' });
  }
});

// === MENU ROUTES ===

// GET /api/admin/services (menu items)
router.get('/services', async (req, res) => {
  try {
    const [items] = await db.query('SELECT * FROM menu_items ORDER BY display_order ASC');
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching menu items' });
  }
});

// POST /api/admin/services
router.post('/services', upload.single('image'), async (req, res) => {
  try {
    const { title, description, price, category, is_active } = req.body;
    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/gallery/${req.file.filename}`;
    }

    // Get max display order
    const [[{ maxOrder }]] = await db.query('SELECT MAX(display_order) as maxOrder FROM menu_items');
    const nextOrder = (maxOrder || 0) + 1;

    const [result] = await db.execute(
      'INSERT INTO menu_items (title, description, price, category, image_url, is_active, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description, price || 0, category, imageUrl, is_active === 'true' || is_active === true ? 1 : 0, nextOrder]
    );

    const [newItem] = await db.query('SELECT * FROM menu_items WHERE id = ?', [result.insertId]);
    res.json({ success: true, data: newItem[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error creating menu item' });
  }
});

// PUT /api/admin/services/:id
router.put('/services/:id', upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, category, is_active } = req.body;
    
    let updateQuery = 'UPDATE menu_items SET title=?, description=?, price=?, category=?, is_active=?';
    let params = [title, description, price || 0, category, is_active === 'true' || is_active === true ? 1 : 0];

    if (req.file) {
      // Get old image to delete
      const [[oldItem]] = await db.query('SELECT image_url FROM menu_items WHERE id = ?', [id]);
      if (oldItem && oldItem.image_url) {
        const oldPath = path.join(__dirname, '..', oldItem.image_url);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      updateQuery += ', image_url=?';
      params.push(`/uploads/gallery/${req.file.filename}`);
    }

    updateQuery += ' WHERE id=?';
    params.push(id);

    await db.execute(updateQuery, params);
    
    const [[updatedItem]] = await db.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    res.json({ success: true, data: updatedItem });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error updating menu item' });
  }
});

// DELETE /api/admin/services/:id
router.delete('/services/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [[item]] = await db.query('SELECT image_url FROM menu_items WHERE id = ?', [id]);
    if (item && item.image_url) {
      const oldPath = path.join(__dirname, '..', item.image_url);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    await db.execute('DELETE FROM menu_items WHERE id = ?', [id]);
    res.json({ success: true, message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting menu item' });
  }
});

// PATCH /api/admin/services/:id/order
router.patch('/services/:id/order', async (req, res) => {
  try {
    const { id } = req.params;
    const { display_order } = req.body;
    await db.execute('UPDATE menu_items SET display_order = ? WHERE id = ?', [display_order, id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating order' });
  }
});

// === GALLERY ROUTES ===

// GET /api/admin/gallery
router.get('/gallery', async (req, res) => {
  try {
    const [items] = await db.query('SELECT * FROM gallery ORDER BY display_order ASC');
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching gallery' });
  }
});

// POST /api/admin/gallery
router.post('/gallery', upload.single('image'), async (req, res) => {
  try {
    const { category, caption } = req.body;
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });

    const [[{ maxOrder }]] = await db.query('SELECT MAX(display_order) as maxOrder FROM gallery');
    let nextOrder = (maxOrder || 0) + 1;

    const imageUrl = `/uploads/gallery/${req.file.filename}`;

    const [result] = await db.execute(
      'INSERT INTO gallery (image_url, caption, category, display_order) VALUES (?, ?, ?, ?)',
      [imageUrl, caption || '', category || 'general', nextOrder]
    );

    const [[newItem]] = await db.query('SELECT * FROM gallery WHERE id = ?', [result.insertId]);

    res.status(201).json({ message: 'Image uploaded', image: newItem });
  } catch (error) {
    console.error('Gallery upload error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// PUT /api/admin/gallery/:id
router.put('/gallery/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { caption, category } = req.body;
    await db.execute('UPDATE gallery SET caption = ?, category = ? WHERE id = ?', [caption, category, id]);
    const [[updated]] = await db.query('SELECT * FROM gallery WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating gallery item' });
  }
});

// DELETE /api/admin/gallery/:id
router.delete('/gallery/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM gallery WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Not found' });

    const item = rows[0];
    if (item && item.image_url) {
      try {
        const filename = item.image_url.split('/uploads/gallery/')[1];
        if (filename) {
          const filePath = path.join(__dirname, '../uploads/gallery', filename);
          if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }
      } catch(e) {
        console.error("Error deleting file:", e);
      }
    }
    await db.execute('DELETE FROM gallery WHERE id = ?', [req.params.id]);
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// === TESTIMONIALS ROUTES ===

// GET /api/admin/testimonials
router.get('/testimonials', async (req, res) => {
  try {
    const [items] = await db.query('SELECT * FROM testimonials ORDER BY created_at DESC');
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching testimonials' });
  }
});

// POST /api/admin/testimonials
router.post('/testimonials', async (req, res) => {
  try {
    const { client_name, review, rating, event_type, is_approved } = req.body;
    const [result] = await db.execute(
      'INSERT INTO testimonials (client_name, review, rating, event_type, is_approved) VALUES (?, ?, ?, ?, ?)',
      [client_name, review, rating, event_type, is_approved ? 1 : 0]
    );
    const [[newItem]] = await db.query('SELECT * FROM testimonials WHERE id = ?', [result.insertId]);
    res.json({ success: true, data: newItem });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error creating testimonial' });
  }
});

// PUT /api/admin/testimonials/:id
router.put('/testimonials/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { client_name, review, rating, event_type, is_approved } = req.body;
    await db.execute(
      'UPDATE testimonials SET client_name=?, review=?, rating=?, event_type=?, is_approved=? WHERE id=?',
      [client_name, review, rating, event_type, is_approved ? 1 : 0, id]
    );
    const [[updated]] = await db.query('SELECT * FROM testimonials WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating testimonial' });
  }
});

// PATCH /api/admin/testimonials/:id/approve
router.patch('/testimonials/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body;
    await db.execute('UPDATE testimonials SET is_approved=? WHERE id=?', [is_approved ? 1 : 0, id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating testimonial status' });
  }
});

// DELETE /api/admin/testimonials/:id
router.delete('/testimonials/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM testimonials WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting testimonial' });
  }
});

// === VIDEO REVIEWS ROUTES ===

// GET /api/admin/video-reviews
router.get('/video-reviews', async (req, res) => {
  try {
    const [items] = await db.query('SELECT * FROM video_reviews ORDER BY created_at DESC');
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching video reviews' });
  }
});

// POST /api/admin/video-reviews
router.post('/video-reviews', async (req, res) => {
  try {
    const { customer_name, event_type, review_text, instagram_url, profile_image, is_approved } = req.body;
    const [result] = await db.execute(
      'INSERT INTO video_reviews (customer_name, event_type, review_text, instagram_url, profile_image, is_approved) VALUES (?, ?, ?, ?, ?, ?)',
      [customer_name, event_type, review_text || '', instagram_url, profile_image || '', is_approved ? 1 : 0]
    );
    const [[newItem]] = await db.query('SELECT * FROM video_reviews WHERE id = ?', [result.insertId]);
    res.json({ success: true, data: newItem });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Error creating video review' });
  }
});

// PUT /api/admin/video-reviews/:id
router.put('/video-reviews/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { customer_name, event_type, review_text, instagram_url, profile_image, is_approved } = req.body;
    await db.execute(
      'UPDATE video_reviews SET customer_name=?, event_type=?, review_text=?, instagram_url=?, profile_image=?, is_approved=? WHERE id=?',
      [customer_name, event_type, review_text || '', instagram_url, profile_image || '', is_approved ? 1 : 0, id]
    );
    const [[updated]] = await db.query('SELECT * FROM video_reviews WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating video review' });
  }
});

// PATCH /api/admin/video-reviews/:id/approve
router.patch('/video-reviews/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { is_approved } = req.body;
    await db.execute('UPDATE video_reviews SET is_approved=? WHERE id=?', [is_approved ? 1 : 0, id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating video review status' });
  }
});

// DELETE /api/admin/video-reviews/:id
router.delete('/video-reviews/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM video_reviews WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error deleting video review' });
  }
});

// === BOOKINGS ROUTES ===

// GET /api/admin/bookings
router.get('/bookings', async (req, res) => {
  try {
    const { status, date } = req.query;
    let query = 'SELECT * FROM bookings WHERE 1=1';
    let params = [];
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (date) {
      query += ' AND DATE(event_date) = ?';
      params.push(date);
    }
    query += ' ORDER BY created_at DESC';
    const [items] = await db.query(query, params);
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching bookings' });
  }
});

// PUT /api/admin/bookings/:id
router.put('/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    await db.execute('UPDATE bookings SET status=?, responded_at=NOW() WHERE id=?', [status, id]);
    const [[updated]] = await db.query('SELECT * FROM bookings WHERE id = ?', [id]);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating booking' });
  }
});

// GET /api/admin/bookings/export
router.get('/bookings/export', async (req, res) => {
  try {
    const [items] = await db.query('SELECT id, name, email, phone, event_type, event_date, guests, budget, status, created_at FROM bookings ORDER BY created_at DESC');
    if (items.length === 0) {
      return res.status(404).send('No bookings to export');
    }
    
    const headers = Object.keys(items[0]).join(',') + '\n';
    const rows = items.map(item => {
      return Object.values(item).map(val => {
        if(val === null) return '""';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
      }).join(',');
    }).join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=bookings.csv');
    res.send(headers + rows);
  } catch (error) {
    res.status(500).send('Error exporting bookings');
  }
});

// DELETE /api/admin/bookings/:id
router.delete('/bookings/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM bookings WHERE id = ?', [id]);
    res.json({ success: true, message: 'Enquiry deleted successfully' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    res.status(500).json({ success: false, message: 'Error deleting booking' });
  }
});


// === SETTINGS ROUTES ===

// GET /api/admin/settings
router.get('/settings', async (req, res) => {
  try {
    const [settings] = await db.query('SELECT * FROM site_settings');
    const settingsObj = {};
    settings.forEach(s => {
      settingsObj[s.setting_key] = s.setting_value;
    });
    res.json({ success: true, data: settingsObj });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching settings' });
  }
});

// PUT /api/admin/settings
router.put('/settings', async (req, res) => {
  try {
    const settings = req.body;
    for (const [key, value] of Object.entries(settings)) {
      await db.execute(
        'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?',
        [key, value, value]
      );
    }
    res.json({ success: true, message: 'Settings updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating settings' });
  }
});

// === PROFILE ROUTES ===

// GET /api/admin/profile
router.get('/profile', async (req, res) => {
  try {
    const [[admin]] = await db.query('SELECT id, name, email, role FROM admins WHERE id = ?', [req.admin.id]);
    res.json({ success: true, data: admin });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error fetching profile' });
  }
});

// PUT /api/admin/profile
router.put('/profile', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    let query = 'UPDATE admins SET name=?, email=?';
    let params = [name, email];
    
    if (password) {
      const hash = await bcrypt.hash(password, 12);
      query += ', password=?';
      params.push(hash);
    }
    
    query += ' WHERE id=?';
    params.push(req.admin.id);
    
    await db.execute(query, params);
    
    const [[updated]] = await db.query('SELECT id, name, email, role FROM admins WHERE id = ?', [req.admin.id]);
    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error updating profile' });
  }
});

module.exports = router;
