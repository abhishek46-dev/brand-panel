const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  id: Number,
  name: String,
  totalPantones: Number,
  addedDate: String
});

module.exports = mongoose.model('Vendor', vendorSchema); 