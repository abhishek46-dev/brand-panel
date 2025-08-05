const mongoose = require('mongoose');

const bestSellingStyleSchema = new mongoose.Schema({
  styleId: String,
  vendor: String,
  manager: String,
  color: String,
  fabricType: String,
  fabricContent: String,
  pattern: String,
  gsm: String,
  targetCost: String,
  uploadedDate: { type: Date, default: Date.now },
  fileName: String,
  originalFileName: String
}, { collection: 'best-selling-styles' });

module.exports = mongoose.model('BestSellingStyle', bestSellingStyleSchema); 