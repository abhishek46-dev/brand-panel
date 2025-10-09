const mongoose = require('mongoose');
const { assortmentDetailSchema } = require('./AssortmentPlan');

// Define fileSchema before use
const fileSchema = new mongoose.Schema({
  name: String,
  fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'attachments.files' },
  size: Number,
  // ... any other fields you want
});
 
// Define commentSchema before use
const commentSchema = new mongoose.Schema({
  sender: String, // Name or ID of commenter
  message: String, // Comment text
  time: { type: Date, default: Date.now },
  role: String, // Optional: e.g., 'manager', 'designer', etc.
}, { _id: false });

// Schema for extracted images (matching the structure from the image data)
const extractedImageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  key: { type: String, required: true },
  page: { type: Number, required: true },
  index: { type: Number, required: true },
  format: { type: String, required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  uploadedAt: { type: Date, default: Date.now }
}, { _id: false });

// Line Sheet Schema
const lineSheetSchema = new mongoose.Schema({
  id: String,
  season: String,
  addedDate: String,
  details: [assortmentDetailSchema],
 
  // Metadata / PDF fields
  name: String,
  description: String,
  articletype: String,
  gender: String,
  status: { type: String, default: 'SUBMITTED' },
  brandManager: { type: mongoose.Schema.Types.ObjectId, ref: 'BrandManager' },
  styleId: String,
  timestamp: { type: Date, default: Date.now },
  totalPages: Number,
  previewUrl: String,
  pdfPath: String,
  pdfOriginalName: String,
  s3Key: String,      // S3 object key for the uploaded PDF (like TechPacks)
  comments: [commentSchema], // Add comments array to line sheet as well
  createdAt: { type: Date, default: Date.now, index: true },
  
  // Extracted images field (matching the structure from the image data)
  extractedImages: [extractedImageSchema],
  imageCount: { type: Number, default: 0 },
  
  // Legacy fields - keeping for backward compatibility but not recommended
  files: [fileSchema],
  images: [String],
});

 
const LineSheet = mongoose.model('line--sheets', lineSheetSchema);

module.exports = LineSheet;
