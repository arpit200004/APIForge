function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON body.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request body too large.' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: 'Invalid endpoint configuration.' });
  const status = Number.isInteger(err.status) && err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) console.error('Request failed:', err.name);
  res.status(status).json({ message: status === 500 ? 'Internal server error.' : err.message });
}
module.exports = errorHandler;
