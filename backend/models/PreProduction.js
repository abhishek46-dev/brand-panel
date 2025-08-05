const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  sender: String,
  message: String,
  time: { type: Date, default: Date.now }
}, { _id: false });

const preProductionSchema = new mongoose.Schema({
  season: String,
  sampleNumber: String,
  image: String, // stores image path or base64
  manager: String,
  selectedTechpack: String,
  comments: [commentSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'preproductions' });

module.exports = mongoose.model('PreProduction', preProductionSchema); 