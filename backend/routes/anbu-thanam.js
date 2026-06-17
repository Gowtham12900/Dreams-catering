const express = require('express');
const router = express.Router();
const db = require('../db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Multer setup for image uploads
const uploadDir = path.join(__dirname, '../uploads/anbu-thanam');

// Create upload directory if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'anbu-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP files are allowed'));
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

// Middleware to handle upload errors
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File size exceeds 5MB limit' });
    }
  }
  if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
};

// GET all images
router.get('/images', async (req, res) => {
  try {
    const { category, admin } = req.query;
    
    let query = 'SELECT * FROM anbu_thanam WHERE 1=1';
    const params = [];
    
    if (admin !== 'true') {
      query += ' AND status = ?';
      params.push('active');
    }
    
    if (category && category !== 'all') {
      query += ' AND category = ?';
      params.push(category);
    }
    
    query += ' ORDER BY created_at DESC';
    
    console.log('🔍 Fetching images...');
    
    const connection = await db.getConnection();
    try {
      const [images] = await connection.execute(query, params);
      console.log(`✅ Found ${images.length} image(s)`);
      
      // Transform URLs to include full base URL
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const transformedImages = images.map(img => ({
        ...img,
        image_url: img.image_url.startsWith('http') ? img.image_url : `${baseUrl}${img.image_url}`
      }));
      
      if (transformedImages.length > 0) {
        console.log('✅ Sample image URL:', transformedImages[0].image_url);
      }
      
      res.json({
        success: true,
        data: transformedImages || []
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Error fetching images:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error fetching images',
      error: error.message 
    });
  }
});

// GET single image
router.get('/images/:id', async (req, res) => {
  try {
    const connection = await db.getConnection();
    try {
      const [images] = await connection.execute('SELECT * FROM anbu_thanam WHERE id = ?', [req.params.id]);
      
      if (images.length === 0) {
        return res.status(404).json({ 
          success: false,
          message: 'Image not found' 
        });
      }
      
      // Transform URL to include full base URL
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const image = images[0];
      image.image_url = image.image_url.startsWith('http') ? image.image_url : `${baseUrl}${image.image_url}`;
      
      res.json({
        success: true,
        data: image
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error fetching image:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error fetching image',
      error: error.message 
    });
  }
});

// POST: Create new image (Admin only)
router.post('/images', upload.single('image'), handleUploadError, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    
    console.log('\n========== UPLOAD START ==========');
    console.log('Title:', title);
    console.log('Category:', category);
    console.log('File received:', req.file ? 'YES' : 'NO');
    
    if (!req.file) {
      console.log('❌ Error: No image file received');
      return res.status(400).json({ 
        success: false,
        message: 'Image file is required' 
      });
    }

    console.log('📤 Original file:', req.file.filename);
    console.log('📂 Upload directory:', uploadDir);
    
    // Create upload directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
      console.log('✅ Created upload directory');
    }
    
    // Generate optimized filename (remove extension and add .webp)
    const fileBaseName = path.parse(req.file.filename).name;
    const optimizedFilename = `opt-${fileBaseName}-${Date.now()}.webp`;
    const optimizedPath = path.join(uploadDir, optimizedFilename);
    
    console.log('🔄 Optimizing image...');
    console.log('   Original path:', req.file.path);
    console.log('   Output path:', optimizedPath);
    
    // Optimize image using sharp
    await sharp(req.file.path)
      .resize(1200, 800, { fit: 'cover', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(optimizedPath);
    
    console.log('✅ Image optimized successfully');
    
    // Use relative URL for database
    const imageUrl = `/uploads/anbu-thanam/${optimizedFilename}`;
    console.log('🔗 Image URL:', imageUrl);
    
    // Insert into database
    const connection = await db.getConnection();
    try {
      const [result] = await connection.execute(
        'INSERT INTO anbu_thanam (title, description, image_url, category, status) VALUES (?, ?, ?, ?, ?)',
        [title || 'Anbu Thanam', description || null, imageUrl, category || 'General', 'active']
      );

      console.log('✅ Saved to database with ID:', result.insertId);
      
      // Delete original file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      console.log('========== UPLOAD SUCCESS ==========\n');
      
      // Generate full URL for response
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const fullImageUrl = `${baseUrl}${imageUrl}`;
      
      res.status(201).json({
        success: true,
        message: 'Image uploaded successfully',
        data: {
          id: result.insertId,
          title,
          description,
          image_url: fullImageUrl,
          category: category || 'General',
          status: 'active'
        }
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ ERROR:', error);
    console.log('========== UPLOAD FAILED ==========\n');
    
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ 
      success: false,
      message: 'Error uploading image',
      error: error.message 
    });
  }
});

// PUT: Update image (Admin only)
router.put('/images/:id', upload.single('image'), handleUploadError, async (req, res) => {
  try {
    const { title, description, category } = req.body;
    const id = req.params.id;
    
    console.log('\n========== UPDATE START ==========');
    console.log('Image ID:', id);
    console.log('Title:', title);
    console.log('Category:', category);
    console.log('File received:', req.file ? 'YES' : 'NO');
    
    console.log('File received:', req.file ? 'YES' : 'NO');
    
    const connection = await db.getConnection();
    try {
      // Get current image
      const [images] = await connection.execute('SELECT * FROM anbu_thanam WHERE id = ?', [id]);
      if (images.length === 0) {
        if (req.file && fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
        console.log('❌ Error: Image not found');
        return res.status(404).json({ 
          success: false,
          message: 'Image not found' 
        });
      }
      
      const currentImage = images[0];
      let imageUrl = currentImage.image_url;
      
      console.log('Current image URL:', imageUrl);
      
      // If new file uploaded, process it
      if (req.file) {
        console.log('📤 New file received:', req.file.filename);
        
        // Delete old file if exists
        if (currentImage.image_url) {
          const oldPath = path.join(__dirname, '../', currentImage.image_url);
          console.log('🗑️ Attempting to delete old file:', oldPath);
          if (fs.existsSync(oldPath)) {
            try {
              fs.unlinkSync(oldPath);
              console.log('✅ Old file deleted');
            } catch (deleteError) {
              console.warn('⚠️ Could not delete old file:', deleteError.message);
            }
          } else {
            console.log('⚠️ Old file does not exist at:', oldPath);
          }
        }
        
        // Optimize new image
        console.log('🔄 Optimizing new image...');
        const fileBaseName = path.parse(req.file.filename).name;
        const optimizedFilename = `opt-${fileBaseName}-${Date.now()}.webp`;
        const optimizedPath = path.join(uploadDir, optimizedFilename);
        
        console.log('   Input path:', req.file.path);
        console.log('   Output path:', optimizedPath);
        
        try {
          await sharp(req.file.path)
            .resize(1200, 800, { fit: 'cover', withoutEnlargement: true })
            .webp({ quality: 80 })
            .toFile(optimizedPath);
          
          console.log('✅ Image optimized successfully');
        } catch (sharpError) {
          console.error('❌ Sharp optimization failed:', sharpError.message);
          if (fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
          }
          throw sharpError;
        }
        
        imageUrl = `/uploads/anbu-thanam/${optimizedFilename}`;
        console.log('🔗 New image URL:', imageUrl);
        
        // Delete temp file
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } else {
        console.log('ℹ️ No new file - keeping current image');
      }
      
      // Update database
      console.log('💾 Updating database...');
      await connection.execute(
        'UPDATE anbu_thanam SET title = ?, description = ?, image_url = ?, category = ? WHERE id = ?',
        [title || 'Anbu Thanam', description || null, imageUrl, category || 'General', id]
      );
      
      console.log('✅ Database updated successfully');
      
      // Generate full URL for response
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const fullImageUrl = imageUrl.startsWith('http') ? imageUrl : `${baseUrl}${imageUrl}`;
      
      console.log('========== UPDATE SUCCESS ==========\n');
      
      res.json({
        success: true,
        message: 'Image updated successfully',
        data: {
          id,
          title: title,
          description: description || null,
          image_url: fullImageUrl,
          category: category || 'General'
        }
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ ERROR:', error.message);
    console.log('========== UPDATE FAILED ==========\n');
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        console.warn('⚠️ Could not clean up temp file:', e.message);
      }
    }
    res.status(500).json({ 
      success: false,
      message: 'Error updating image',
      error: error.message 
    });
  }
});

// PATCH: Update status (Admin only)
router.patch('/images/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const id = req.params.id;
    
    if (!['active', 'inactive'].includes(status)) {
      return res.status(400).json({ 
        success: false,
        message: 'Invalid status' 
      });
    }

    const connection = await db.getConnection();
    try {
      await connection.execute(
        'UPDATE anbu_thanam SET status = ? WHERE id = ?',
        [status, id]
      );
      
      res.json({
        success: true,
        message: 'Status updated successfully'
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Error updating status:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error updating status',
      error: error.message 
    });
  }
});

// DELETE: Delete image (Admin only)
router.delete('/images/:id', async (req, res) => {
  try {
    const id = req.params.id;
    
    const connection = await db.getConnection();
    try {
      const [images] = await connection.execute('SELECT * FROM anbu_thanam WHERE id = ?', [id]);
      if (images.length === 0) {
        return res.status(404).json({ 
          success: false,
          message: 'Image not found' 
        });
      }
      
      const image = images[0];
      
      // Delete file
      if (image.image_url) {
        const filePath = path.join(__dirname, '../', image.image_url);
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log('🗑️ File deleted:', image.image_url);
        }
      }
      
      // Delete from database
      await connection.execute('DELETE FROM anbu_thanam WHERE id = ?', [id]);
      
      res.json({
        success: true,
        message: 'Image deleted successfully'
      });
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('❌ Error deleting image:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error deleting image',
      error: error.message 
    });
  }
});

// DEBUG: Check upload directory and images
router.get('/debug/check', async (req, res) => {
  try {
    console.log('\n========== SYSTEM CHECK ==========');
    console.log('Upload directory:', uploadDir);
    console.log('Directory exists:', fs.existsSync(uploadDir));
    
    const filesList = fs.existsSync(uploadDir) ? fs.readdirSync(uploadDir) : [];
    console.log(`Files in directory: ${filesList.length}`);
    filesList.forEach(f => console.log(`  - ${f}`));
    
    // Check database
    const connection = await db.getConnection();
    try {
      const [images] = await connection.execute('SELECT id, title, image_url, status FROM anbu_thanam LIMIT 10');
      console.log(`\nDatabase has ${images.length} image(s):`);
      images.forEach(img => {
        const fileExists = fs.existsSync(path.join(__dirname, '../', img.image_url));
        console.log(`  ID ${img.id}: ${img.title}`);
        console.log(`    URL: ${img.image_url}`);
        console.log(`    File exists: ${fileExists ? '✅' : '❌'}`);
      });
    } finally {
      connection.release();
    }
    
    console.log('========== END CHECK ==========\n');
    
    res.json({
      uploadDir,
      dirExists: fs.existsSync(uploadDir),
      filesCount: filesList.length,
      files: filesList
    });
  } catch (error) {
    console.error('❌ Debug check error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
