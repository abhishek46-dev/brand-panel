const mongoose = require('mongoose');

const techpackExcelSchema = new mongoose.Schema({
  s3Key: {
    type: String,
    required: true,
  },
  fileName: {
    type: String,
    required: true,
  },
  techpackIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Techpack',
    },
  ],
  manager: {
    type: String,
  },
  bucketName: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('TechpackExcel', techpackExcelSchema);
