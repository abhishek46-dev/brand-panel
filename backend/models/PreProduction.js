const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  sender: String,
  message: String,
  time: { type: Date, default: Date.now }
}, { _id: false });

const fileSchema = new mongoose.Schema({
  key: String,
  name: String,
  size: Number,
  type: String,
  bucket: String,
  url: String
}, { _id: false });

const preProductionSchema = new mongoose.Schema({
  season: String,
  sampleNumber: String,
  image: String, // legacy base64/path
  file: fileSchema,
  s3Key: String,
  manager: String,
  selectedTechpack: String,
  status: { type: String, default: 'DRAFT' },
  comments: [commentSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'preproductions' });

module.exports = mongoose.model('PreProduction', preProductionSchema); 