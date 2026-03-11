const express = require('express');
const router = express.Router();
const Bus = require('../models/Bus');
const { verifyDriver } = require('../middleware/auth');

router.use(verifyDriver);

router.post('/update-location', async (req, res) => {
  try {
    const { busId, latitude, longitude } = req.body; // Can be busNumber or Bus document id, let's use driverId since we know who is sending it
    const driverId = req.userId;

    let bus = await Bus.findOne({ driverId });
    if (!bus) {
       // if we have busId optionally from req body? Let's just create if not found for robustness, or assume assigned bus is there.
       return res.status(404).json({ message: 'Bus not found for this driver' });
    }

    bus.latitude = Number(latitude);
    bus.longitude = Number(longitude);
    bus.lastUpdated = Date.now();
    await bus.save();

    res.json({ message: 'Location updated', bus });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Endpoint to find driver's bus info
router.get('/my-bus', async (req, res) => {
  try {
    const driverId = req.userId;
    const bus = await Bus.findOne({ driverId });
    if (!bus) return res.status(404).json({ message: 'No bus assigned' });
    res.json(bus);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
