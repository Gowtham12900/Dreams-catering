-- Dreams Catering Admin Panel — MySQL Schema
-- Run this file once to set up all tables and seed data.

CREATE DATABASE IF NOT EXISTS dreams_catering;
USE dreams_catering;

-- 1. Admins
CREATE TABLE IF NOT EXISTS admins (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(150)  UNIQUE NOT NULL,
  password      VARCHAR(255)  NOT NULL,
  role          ENUM('superadmin','admin') DEFAULT 'admin',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed admin: password = admin123  (bcrypt hash, saltRounds=12)
INSERT IGNORE INTO admins (name, email, password, role) VALUES
  ('Super Admin', 'admin@dreamscatering.com',
   '$2a$12$K2oqP4oVH4o7CJNHb.GxoOaHIe.szNnExJovMRjA0nDy65xnXoOI6',
   'superadmin');

-- 2. Menu Items
CREATE TABLE IF NOT EXISTS menu_items (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  description   TEXT,
  price         DECIMAL(10,2) DEFAULT 0,
  category      VARCHAR(100),
  image_url     VARCHAR(500),
  is_active     TINYINT(1) DEFAULT 1,
  display_order INT DEFAULT 0,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO menu_items (title, description, price, category, is_active, display_order) VALUES
  ('Sambar Rice',      'Traditional South Indian sambar rice with ghee',       120.00, 'Main Course',  1, 1),
  ('Pongal',           'Creamy ven pongal with coconut chutney',                90.00, 'Breakfast',    1, 2),
  ('Curd Rice',        'Cooling curd rice garnished with pomegranate',          80.00, 'Main Course',  1, 3),
  ('Banana Leaf Meal', 'Full traditional meal served on banana leaf',          250.00, 'Thali',        1, 4),
  ('Payasam',          'Rich vermicelli kheer with dry fruits',                 60.00, 'Desserts',     1, 5);

-- 3. Gallery
CREATE TABLE IF NOT EXISTS gallery (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  image_url     VARCHAR(500) NOT NULL,
  caption       VARCHAR(300),
  category      VARCHAR(100),
  display_order INT DEFAULT 0,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO gallery (image_url, caption, category, display_order) VALUES
  ('/uploads/gallery/sample1.jpg', 'Grand Wedding Feast',  'Wedding',   1),
  ('/uploads/gallery/sample2.jpg', 'Corporate Lunch Setup','Corporate', 2),
  ('/uploads/gallery/sample3.jpg', 'Birthday Celebrations','Birthday',  3);

-- 4. Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  client_name   VARCHAR(150) NOT NULL,
  review        TEXT NOT NULL,
  rating        TINYINT(1) CHECK (rating BETWEEN 1 AND 5),
  event_type    VARCHAR(100),
  is_approved   TINYINT(1) DEFAULT 0,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO testimonials (client_name, review, rating, event_type, is_approved) VALUES
  ('Karthik Raja',  'Absolutely amazing food! The banana leaf meal was outstanding.', 5, 'Wedding',   1),
  ('Priya Sharma',  'Prompt service and delicious spread. Highly recommended.',        4, 'Corporate', 1),
  ('Ravi Teja',     'The payasam was divine. Will definitely order again!',            5, 'Birthday',  0);

-- 5. Bookings
CREATE TABLE IF NOT EXISTS bookings (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  email         VARCHAR(150),
  phone         VARCHAR(20),
  event_type    VARCHAR(100),
  event_date    DATE,
  guests        INT,
  budget        VARCHAR(50),
  message       TEXT,
  status        ENUM('pending','confirmed','rejected') DEFAULT 'pending',
  responded_at  TIMESTAMP NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_budget (budget)
);

INSERT IGNORE INTO bookings (name, email, phone, event_type, event_date, guests, message, status) VALUES
  ('Anjali Gupta',  'anjali@email.com',  '+91 98765 43210', 'Wedding',   '2026-11-15', 200, 'Need traditional South Indian meal for 200 guests.', 'pending'),
  ('Suresh Kumar',  'suresh@email.com',  '+91 87654 32109', 'Corporate', '2026-10-20', 50,  'Office lunch for 50 people. Veg only.',              'confirmed'),
  ('Meena Pillai',  'meena@email.com',   '+91 76543 21098', 'Birthday',  '2026-09-05', 80,  'Birthday party with full meal and desserts.',        'pending'),
  ('Deepak Raj',    'deepak@email.com',  '+91 65432 10987', 'Housewarming','2026-08-12',30, 'Traditional puja meal and sweets.',                  'rejected');

-- 6. Site Settings
CREATE TABLE IF NOT EXISTS site_settings (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  setting_key   VARCHAR(100) UNIQUE NOT NULL,
  setting_value TEXT,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
  ('site_name',        'Dreams Catering'),
  ('phone',            '+91 98765 43210'),
  ('email',            'contact@dreamscatering.com'),
  ('address',          'Chennai, Tamil Nadu, India'),
  ('tagline',          'Authentic South Indian Catering Experience'),
  ('whatsapp',         '+91 98765 43210'),
  ('instagram_url',    'https://instagram.com/dreamscatering'),
  ('facebook_url',     'https://facebook.com/dreamscatering'),
  ('min_guests',       '20'),
  ('advance_booking_days', '7');
CREATE TABLE IF NOT EXISTS video_reviews (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  customer_name  VARCHAR(150) NOT NULL,
  event_type     VARCHAR(100),
  review_text    TEXT,
  instagram_url  VARCHAR(500) NOT NULL,
  profile_image  VARCHAR(500) DEFAULT '',
  is_approved    TINYINT(1) DEFAULT 0,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed sample approved video reviews (replace instagram_url with real reel/post URLs)
INSERT IGNORE INTO video_reviews (customer_name, event_type, review_text, instagram_url, profile_image, is_approved) VALUES
  ('Ananya Krishnan',  'Wedding',   'Absolutely divine food! Every guest loved it.', 'https://www.instagram.com/reel/sample1/', '', 1),
  ('Rahul Menon',      'Corporate', 'The spread was outstanding. Professional service.', 'https://www.instagram.com/reel/sample2/', '', 1),
  ('Divya Subramaniam','Birthday',  'Magical experience. The banana leaf meal was incredible.', 'https://www.instagram.com/reel/sample3/', '', 1);

-- 7. Catering Moments
CREATE TABLE IF NOT EXISTS catering_moments (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  title           VARCHAR(200) NOT NULL,
  description     TEXT,
  media_type      ENUM('video', 'image', 'instagram', 'youtube') NOT NULL DEFAULT 'video',
  media_url       VARCHAR(500) NOT NULL,
  thumbnail_url   VARCHAR(500),
  category        VARCHAR(100) DEFAULT 'general',
  status          ENUM('active', 'hidden') DEFAULT 'active',
  display_order   INT DEFAULT 0,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_display_order (display_order)
);

-- Seed sample data for catering_moments
INSERT IGNORE INTO catering_moments (title, description, media_type, media_url, thumbnail_url, category, status, display_order) VALUES
  ('Stage Arrangement Setup', 'Professional stage decoration for wedding events', 'video', '/videos/stage-arrangement.mp4', '/assets/service-wedding.png', 'Stage Arrangement', 'active', 1),
  ('Traditional Food Preparation', 'Authentic South Indian cooking process', 'video', '/videos/food-preparation.mp4', '/assets/menu-thali.png', 'Food Making', 'active', 2),
  ('Live Cooking Process', 'Chefs preparing traditional dishes', 'video', '/videos/cooking-process.mp4', '/assets/about-kitchen.png', 'Traditional Cooking', 'active', 3),
  ('Event Decoration', 'Beautiful decoration setup for special occasions', 'video', '/videos/decoration-setup.mp4', '/assets/service-traditional.png', 'Decoration', 'active', 4),
  ('Catering Service in Action', 'Professional serving at live events', 'video', '/videos/serving-moments.mp4', '/assets/service-corporate.png', 'Catering Service', 'active', 5);

-- 8. Anbu Thanam (Charity/Donation Images)
CREATE TABLE IF NOT EXISTS anbu_thanam (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  image_url VARCHAR(500) NOT NULL,
  category VARCHAR(100) NOT NULL,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
);

-- No seed data for anbu_thanam - images uploaded via admin panel

-- ========== CLEANUP & DEDUPLICATION ==========
-- Remove duplicate menu_items (keep the lowest id per title)
DELETE m1 FROM menu_items m1
INNER JOIN menu_items m2
WHERE m1.id > m2.id AND m1.title = m2.title;

-- Remove duplicate gallery seed entries (keep the lowest id per image_url)
DELETE g1 FROM gallery g1
INNER JOIN gallery g2
WHERE g1.id > g2.id AND g1.image_url = g2.image_url;

-- Remove duplicate testimonials (keep the lowest id per client_name+review)
DELETE t1 FROM testimonials t1
INNER JOIN testimonials t2
WHERE t1.id > t2.id AND t1.client_name = t2.client_name AND t1.review = t2.review;

-- Remove duplicate bookings (keep the lowest id per name+phone+message)
DELETE b1 FROM bookings b1
INNER JOIN bookings b2
WHERE b1.id > b2.id AND b1.name = b2.name AND b1.phone = b2.phone AND b1.message = b2.message;

-- Remove duplicate video_reviews (keep the lowest id per customer_name)
DELETE vr1 FROM video_reviews vr1
INNER JOIN video_reviews vr2
WHERE vr1.id > vr2.id AND vr1.customer_name = vr2.customer_name;

-- Remove duplicate catering_moments (keep the lowest id per title)
DELETE cm1 FROM catering_moments cm1
INNER JOIN catering_moments cm2
WHERE cm1.id > cm2.id AND cm1.title = cm2.title;
