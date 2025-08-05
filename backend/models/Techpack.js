const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  sender: String,
  message: String,
  time: { type: Date, default: Date.now }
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
  styleId: String,
  timestamp: { type: Date, default: Date.now },
  totalPages: Number,
  previewUrl: String,
  pdfBase64: String, // <-- Add this line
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
  createdAt: { type: Date, default: Date.now, index: true } // Add index for sorting
});
 
const Techpack = mongoose.model('Techpack', techpackSchema, 'tech--packs');
module.exports = Techpack;