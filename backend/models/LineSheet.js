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
  comments: [commentSchema], // Add comments array to line sheet as well
  createdAt: { type: Date, default: Date.now, index: true },
  files: [fileSchema], // <-- Store extracted images as objects
});

 
const LineSheet = mongoose.model('line--sheets', lineSheetSchema);

module.exports = LineSheet;
