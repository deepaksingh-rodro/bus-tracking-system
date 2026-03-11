const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');

// Public route to get all buses locations
router.get('/location', async (req, res) => {
  try {
    const buses = await Bus.find().select('busNumber latitude longitude lastUpdated');
    res.json(buses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
