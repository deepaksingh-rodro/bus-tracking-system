const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const Bus = require('../models/Bus');
const bcrypt = require('bcryptjs');
const { verifyAdmin } = require('../middleware/auth');

router.use(verifyAdmin);

router.post('/add-driver', async (req, res) => {
  try {
    const { name, username, password, busNumber } = req.body;
    
    // Check if username exists
    const existingDriver = await Driver.findOne({ username });
    if (existingDriver) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newDriver = new Driver({
      name,
      username,
      password: hashedPassword,
      assignedBus: busNumber
    });
    
    const savedDriver = await newDriver.save();
    
    // Create new bus for driver
    if (busNumber) {
      const bus = new Bus({
        busNumber,
        driverId: savedDriver._id,
        latitude: 0,
        longitude: 0
      });
      await bus.save();
    }
    
    res.status(201).json({ message: 'Driver added successfully', driver: { name, username, assignedBus: busNumber } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/drivers', async (req, res) => {
  try {
    const drivers = await Driver.find().select('-password');
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/buses', async (req, res) => {
  try {
    const buses = await Bus.find().populate('driverId', 'name');
    res.json(buses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/edit-driver/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, username, password, busNumber } = req.body;
    
    // Check if new username exists for a different driver
    const existingDriver = await Driver.findOne({ username, _id: { $ne: id } });
    if (existingDriver) {
      return res.status(400).json({ message: 'Username already taken by another driver' });
    }

    const driver = await Driver.findById(id);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });

    driver.name = name;
    driver.username = username;
    if (password) {
      driver.password = await bcrypt.hash(password, 10);
    }
    driver.assignedBus = busNumber;

    await driver.save();

    // Update bus
    if (busNumber) {
      let bus = await Bus.findOne({ driverId: id });
      if (bus) {
        bus.busNumber = busNumber;
        await bus.save();
      } else {
        const newBus = new Bus({
          busNumber,
          driverId: id,
          latitude: 0,
          longitude: 0
        });
        await newBus.save();
      }
    }

    res.json({ message: 'Driver updated successfully', driver });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/delete-driver/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const driver = await Driver.findById(id);
    if (!driver) return res.status(404).json({ message: 'Driver not found' });

    await Driver.findByIdAndDelete(id);
    await Bus.findOneAndDelete({ driverId: id });

    res.json({ message: 'Driver and associated bus deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
