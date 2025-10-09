const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  sender: String,
  message: String,
  time: { type: Date, default: Date.now }
}, { _id: false });

// Schema for extracted images
const extractedImageSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  path: { type: String, required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  is_tshirt: { type: Boolean, default: false },
  ocr_colours: [{ type: String }],
  source: { type: String, enum: ['embedded', 'rasterized'] },
  base64: { type: String }
}, { _id: false });

// Schema for extracted colors
const extractedColorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  source: { type: String, enum: ['text', 'image'], required: true },
  confidence: { type: Number, min: 0, max: 1 }
}, { _id: false });

const techpackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  articletype: { type: String, required: true },
  colour: String, // made optional by removing required: true
  fit: String,
  gender: { type: String, required: true },
  status: { type: String, default: 'DRAFT' },
  printTechnique: String, // Making this optional
  brandManager: String,
  designer: { type: String, default: 'Yusuf' },
  styleId: String,
  timestamp: { type: Date, default: Date.now },
  totalPages: Number,
  previewUrl: String,
  pdfBase64: String, // base64 encoded pdf (optional)
  s3Key: String,      // S3 object key for the uploaded PDF
  comments: [commentSchema], // Add comments array
  colors: {
    type: [{
      name: String,
      code: String,
      position: { x: Number, y: Number },
      page: Number
    }],
    default: []
  },
  createdAt: { type: Date, default: Date.now, index: true },

  // Extracted data fields
  extractedImages: [extractedImageSchema],
  extractedColors: [extractedColorSchema],
  extractionStatus: {
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    startedAt: Date,
    completedAt: Date,
    error: String
  } // extractionStatus

});
 
const Techpack = mongoose.model('Techpack', techpackSchema, 'tech--packs');
module.exports = Techpack;