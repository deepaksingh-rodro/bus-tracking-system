const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Driver = require('../models/Driver');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Initial setup to create a default admin
router.post('/setup', async (req, res) => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = new User({
        username: 'admin',
        password: hashedPassword,
        role: 'admin'
      });
      await admin.save();
      return res.status(201).json({ message: 'Default admin created (admin / admin123)' });
    }
    res.status(400).json({ message: 'Admin already exists' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/admin-login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username, role: 'admin' });
    
    if (!user) return res.status(404).json({ message: 'Admin not found' });
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
    
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, role: user.role });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/driver-login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const driver = await Driver.findOne({ username });
    
    if (!driver) return res.status(404).json({ message: 'Driver not found' });
    
    const isMatch = await bcrypt.compare(password, driver.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });
    
    const token = jwt.sign({ id: driver._id, role: 'driver' }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, role: 'driver', driverId: driver._id, name: driver.name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
