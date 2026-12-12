const express = require('express');
const mongoose = require('mongoose');
const path = require('node:path');
const fs = require('node:fs');
const connectDB = require('./config/db');
const ApiDefinition = require('./models/ApiDefinition');
const RequestLog = require('./models/RequestLog');
const endpointsRouter = require('./routes/endpoints');
const serveMock = require('./services/mockService');
const errorHandler = require('./middleware/errors');
function createApp({ Model = ApiDefinition, Log = RequestLog, isConnected = () => mongoose.connection.readyState === 1 } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '150kb' }));
  // Same-origin UI; permit local development clients on mock URLs only.
  app.use('/mock', (req, res, next) => {
    const origin = req.get('Origin');
    if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.vary('Origin');
      res.set('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,PATCH,OPTIONS');
      res.set('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') return res.status(204).end();
    next();
  });
  app.get('/api/health', (req, res) => {
    const connected = isConnected();
    res.status(connected ? 200 : 503).json({ status: connected ? 'OK' : 'unavailable', database: connected ? 'connected' : 'disconnected' });
  });
  app.use('/api/mocks', endpointsRouter(Model));
  app.get('/api/logs', async (req, res) => res.json(await Log.find().sort({ createdAt: -1 }).limit(100).lean()));
  app.get('/api/stats', async (req, res) => {
    const [endpoints, aggregates] = await Promise.all([Model.countDocuments(), Log.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } } },
      { $group: { _id: null, requests: { $sum: 1 }, errors: { $sum: { $cond: [{ $gte: ['$statusCode', 400] }, 1, 0] } }, avgDuration: { $avg: '$durationMs' } } }
    ])]);
    const a = aggregates[0] || { requests: 0, errors: 0, avgDuration: 0 };
    res.json({ endpoints, requests: a.requests, errors: a.errors, avgDuration: Math.round(a.avgDuration) });
  });
  app.use('/mock', serveMock(Model, Log));
  const dist = path.resolve(__dirname, '../../frontend/dist');
  if (fs.existsSync(dist)) app.use(express.static(dist));
  app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
  app.use(errorHandler);
  return app;
}
async function start() {
  require('dotenv').config({ path: path.resolve(__dirname, '../.env'), quiet: true });
  await connectDB(process.env.MONGODB_URI);
  const port = Number(process.env.PORT || 5000);
  // No authentication in this MVP: do not expose management routes publicly.
  const server = createApp().listen(port, '127.0.0.1', () => console.log(`APIForge running at http://localhost:${port}`));
  server.on('error', err => { console.error('Server failed:', err.code || err.name); process.exit(1); });
  const stop = () => server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  process.on('SIGINT', stop); process.on('SIGTERM', stop);
}
if (require.main === module) start().catch(err => { console.error('Startup failed:', err.name, 'Check database credentials and Atlas IP access.'); process.exit(1); });
module.exports = { createApp };
