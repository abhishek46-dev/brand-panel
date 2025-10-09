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
  url: String // legacy/debug only; do not expose to clients
}, { _id: false });

const pantoneSchema = new mongoose.Schema({
  season: String,
  pantoneNumber: String,
  image: String, // legacy: base64/path
  // New S3 storage for image
  file: fileSchema,
  s3Key: String, // optional direct key
  manager: String,
  selectedTechpack: String,
  status: { type: String, default: 'DRAFT' },
  comments: [commentSchema],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, { collection: 'pantones' });

module.exports = mongoose.model('Pantone', pantoneSchema); 