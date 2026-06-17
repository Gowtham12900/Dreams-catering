const express = require('express');
const router = express.Router();
const db = require('../db');

// POST /enquiry
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, event_type, event_date, guests, budget, message } = req.body;
    
    // DEBUG LOGGING
    console.log('[ENQUIRY POST] ========== NEW REQUEST ==========');
    console.log('[ENQUIRY POST] Request body received:', JSON.stringify({
      name,
      phone,
      email,
      event_type,
      event_date,
      guests,
      budget,
      message
    }, null, 2));
    
    console.log('[ENQUIRY POST] Budget analysis:');
    console.log('[ENQUIRY POST]   - Value: "' + budget + '"');
    console.log('[ENQUIRY POST]   - Type:', typeof budget);
    console.log('[ENQUIRY POST]   - Is null:', budget === null);
    console.log('[ENQUIRY POST]   - Is undefined:', budget === undefined);
    console.log('[ENQUIRY POST]   - Is empty string:', budget === '');
    console.log('[ENQUIRY POST]   - Truthy:', !!budget);
    
    if (!name || (!phone && !email) || !message) {
      console.log('[ENQUIRY POST] Validation failed - missing required fields');
      return res.status(400).json({ message: 'Missing required fields' });
    }

    console.log('[ENQUIRY POST] About to execute INSERT with budget:', budget);
    console.log('[ENQUIRY POST] Budget will be inserted as:', budget || null);
    
    const [result] = await db.execute(
      'INSERT INTO bookings (name, phone, email, event_type, event_date, guests, budget, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, phone || null, email || null, event_type || 'Other', event_date || null, guests || null, budget || null, message, 'pending']
    );
    
    console.log('[ENQUIRY POST] INSERT successful, ID:', result.insertId);

    // Fetch the saved record to verify
    const [savedRecord] = await db.query('SELECT * FROM bookings WHERE id = ?', [result.insertId]);
    console.log('[ENQUIRY POST] Saved record from database:', JSON.stringify(savedRecord[0] || {}, null, 2));
    
    if (savedRecord[0]) {
      console.log('[ENQUIRY POST] Budget in saved record: "' + savedRecord[0].budget + '" (Type: ' + typeof savedRecord[0].budget + ')');
      console.log('[ENQUIRY POST] Budget is NULL in DB:', savedRecord[0].budget === null);
    }
    
    console.log('[ENQUIRY POST] ========== REQUEST COMPLETE ==========\n');

    res.status(201).json({ message: 'Enquiry submitted successfully', id: result.insertId });
  } catch (error) {
    console.error('[ENQUIRY POST] Error submitting enquiry:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /enquiry/public/create
router.post('/public/create', async (req, res) => {
  try {
    const { name, phone, email, event_type, event_date, guests, budget, message } = req.body;
    
    // DEBUG LOGGING
    console.log('[ENQUIRY PUBLIC CREATE] ========== NEW REQUEST ==========');
    console.log('[ENQUIRY PUBLIC CREATE] Request body received:', JSON.stringify({
      name,
      phone,
      email,
      event_type,
      event_date,
      guests,
      budget,
      message
    }, null, 2));
    
    console.log('[ENQUIRY PUBLIC CREATE] Budget analysis:');
    console.log('[ENQUIRY PUBLIC CREATE]   - Value: "' + budget + '"');
    console.log('[ENQUIRY PUBLIC CREATE]   - Type:', typeof budget);
    console.log('[ENQUIRY PUBLIC CREATE]   - Is null:', budget === null);
    console.log('[ENQUIRY PUBLIC CREATE]   - Is undefined:', budget === undefined);
    console.log('[ENQUIRY PUBLIC CREATE]   - Is empty string:', budget === '');
    console.log('[ENQUIRY PUBLIC CREATE]   - Truthy:', !!budget);
    
    if (!name || (!phone && !email) || !message) {
      console.log('[ENQUIRY PUBLIC CREATE] Validation failed - missing required fields');
      return res.status(400).json({ message: 'Missing required fields' });
    }

    console.log('[ENQUIRY PUBLIC CREATE] About to execute INSERT with budget:', budget);
    console.log('[ENQUIRY PUBLIC CREATE] Budget will be inserted as:', budget || null);
    
    const [result] = await db.execute(
      'INSERT INTO bookings (name, phone, email, event_type, event_date, guests, budget, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, phone || null, email || null, event_type || 'Other', event_date || null, guests || null, budget || null, message, 'pending']
    );
    
    console.log('[ENQUIRY PUBLIC CREATE] INSERT successful, ID:', result.insertId);

    // Fetch the saved record to verify
    const [savedRecord] = await db.query('SELECT * FROM bookings WHERE id = ?', [result.insertId]);
    console.log('[ENQUIRY PUBLIC CREATE] Saved record from database:', JSON.stringify(savedRecord[0] || {}, null, 2));
    
    if (savedRecord[0]) {
      console.log('[ENQUIRY PUBLIC CREATE] Budget in saved record: "' + savedRecord[0].budget + '" (Type: ' + typeof savedRecord[0].budget + ')');
      console.log('[ENQUIRY PUBLIC CREATE] Budget is NULL in DB:', savedRecord[0].budget === null);
    }
    
    console.log('[ENQUIRY PUBLIC CREATE] ========== REQUEST COMPLETE ==========\n');

    res.status(201).json({ message: 'Enquiry submitted successfully', id: result.insertId });
  } catch (error) {
    console.error('[ENQUIRY PUBLIC CREATE] Error submitting enquiry:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// ===== DIAGNOSTIC TEST ROUTES =====

// TEST 1: Echo endpoint - shows exactly what frontend sends
router.post('/test/echo', async (req, res) => {
  console.log('[TEST ECHO] Received request body:', JSON.stringify(req.body, null, 2));
  console.log('[TEST ECHO] Budget field value:', req.body.budget);
  console.log('[TEST ECHO] Budget type:', typeof req.body.budget);
  
  res.json({
    success: true,
    received: req.body,
    budgetAnalysis: {
      value: req.body.budget,
      type: typeof req.body.budget,
      isNull: req.body.budget === null,
      isUndefined: req.body.budget === undefined,
      isEmpty: req.body.budget === ''
    }
  });
});

// TEST 2: Direct database insert to verify column works
router.post('/test/direct-insert', async (req, res) => {
  try {
    console.log('[TEST DIRECT] Direct INSERT with hardcoded budget');
    
    const testBudget = '₹50,000 – ₹1,00,000 [TEST]';
    const [result] = await db.execute(
      'INSERT INTO bookings (name, phone, email, event_type, event_date, guests, budget, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      ['TEST_DIRECT_' + Date.now(), '+91 98765 43210', 'direct@test.com', 'Test', null, 50, testBudget, 'Direct test', 'pending']
    );
    
    console.log('[TEST DIRECT] Insert ID:', result.insertId);
    
    // Immediately retrieve it
    const [record] = await db.query('SELECT id, name, budget FROM bookings WHERE id = ?', [result.insertId]);
    console.log('[TEST DIRECT] Retrieved record:', record[0]);
    
    res.json({ 
      success: true, 
      insertId: result.insertId,
      savedRecord: record[0],
      budgetSavedCorrectly: record[0]?.budget === testBudget
    });
  } catch (error) {
    console.error('[TEST DIRECT] Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// TEST 3: Show last 10 bookings with NULL analysis
router.get('/test/show-nulls', async (req, res) => {
  try {
    const [bookings] = await db.query(
      'SELECT id, name, email, budget, ISNULL(budget) as is_null, CHAR_LENGTH(budget) as budget_length FROM bookings ORDER BY created_at DESC LIMIT 10'
    );
    
    console.log('[TEST NULLS] Last 10 bookings:');
    bookings.forEach((b, i) => {
      console.log(`[${i+1}] ID: ${b.id}, Name: ${b.name}, Budget: "${b.budget}", IsNull: ${b.is_null}`);
    });
    
    res.json({
      success: true,
      bookings: bookings
    });
  } catch (error) {
    console.error('[TEST NULLS] Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
