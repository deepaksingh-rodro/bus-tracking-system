const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  username: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  assignedBus: {
    type: String,
    default: null
  }
});

module.exports = mongoose.model('Driver', driverSchema);
