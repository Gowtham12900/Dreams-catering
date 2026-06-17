const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadDir = 'uploads/gallery';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    cb(null, `${timestamp}-${random}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  // Allow images and videos
  const allowedImages = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'];
  const allowedVideos = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];
  const allowed = [...allowedImages, ...allowedVideos];
  
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed. Allowed types: images (jpg, png, webp, gif) and videos (mp4, webm)`), false);
  }
};

// Increase file size limit for videos (50MB for videos, 5MB for images)
const upload = multer({ 
  storage, 
  fileFilter, 
  limits: { 
    fileSize: 50 * 1024 * 1024 // 50MB max
  } 
});

module.exports = { upload };
