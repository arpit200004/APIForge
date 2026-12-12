const mongoose = require('mongoose');
async function connectDB(uri) {
  if (!uri) throw new Error('MONGODB_URI is missing. Configure backend/.env.');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('MongoDB connected');
}
module.exports = connectDB;
