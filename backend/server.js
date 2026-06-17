require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const compression = require('compression');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable gzip/brotli compression for all HTTP responses
app.use(compression());

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads folder with long-term caching
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), { maxAge: '1y' }));

// Serve static files from public/videos folder for catering moments videos
const fs = require('fs');
const videosPath = path.join(__dirname, '..', 'Dreams', 'public', 'videos');
if (fs.existsSync(videosPath)) {
  app.use('/videos', express.static(videosPath, { maxAge: '1y' }));
}

// Routes
const adminRoutes = require('./routes/admin');
const galleryRoutes = require('./routes/gallery');

const testimonialsRoutes = require('./routes/testimonials');
const enquiryRoutes = require('./routes/enquiry');
const reviewsRoutes = require('./routes/reviews');

const anbuThanamRoutes = require('./routes/anbu-thanam');

app.use('/api/admin', adminRoutes);
app.use('/api/gallery', galleryRoutes);

app.use('/testimonials', testimonialsRoutes);
app.use('/enquiry', enquiryRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/reviews', reviewsRoutes);

app.use('/api/anbu-thanam', anbuThanamRoutes);

// Add fallback route for /admin/login from the original setup just in case
const db = require('./db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
app.post('/admin/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [admins] = await db.execute('SELECT * FROM admins WHERE email = ? OR name = ?', [username, username]);
    if (admins.length > 0) {
      const admin = admins[0];
      const isMatch = await bcrypt.compare(password, admin.password);
      if (isMatch) {
        const token = jwt.sign(
          { id: admin.id, name: admin.name, role: admin.role },
          process.env.JWT_SECRET || 'dreams_catering_super_secret_jwt_key_2024',
          { expiresIn: '24h' }
        );
        return res.json({ success: true, token });
      }
    }
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
