const mongoose = require('mongoose');
const { METHODS } = require('../services/validation');
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 80 },
  method: { type: String, required: true, enum: METHODS },
  path: { type: String, required: true, maxlength: 120 },
  response: { type: mongoose.Schema.Types.Mixed, default: null },
  statusCode: { type: Number, required: true, min: 200, max: 599 },
  delay: { type: Number, required: true, min: 0, max: 5000 }
}, { timestamps: true, minimize: false });
module.exports = mongoose.model('ApiDefinition', schema);
