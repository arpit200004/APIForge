const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  endpointId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  title: String, method: String, path: String, statusCode: Number, durationMs: Number,
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 7 }
}, { versionKey: false });
schema.index({ createdAt: -1 });
module.exports = mongoose.model('RequestLog', schema);
