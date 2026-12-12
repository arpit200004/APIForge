const { HttpError, parseMockPath, hasBody, sleep } = require('./validation');
module.exports = function serveMock(Model, Log) {
  return async (req, res) => {
    const start = performance.now();
    const { id, path } = parseMockPath(req.path);
    const mock = await Model.findById(id).lean();
    if (!mock || mock.path !== path) throw new HttpError(404, 'Mock endpoint not found.');
    if (req.method !== mock.method) {
      res.set('Allow', mock.method);
      throw new HttpError(405, `This endpoint expects ${mock.method}.`);
    }
    await sleep(mock.delay);
    if (res.destroyed) return;
    res.set('Cache-Control', 'no-store');
    // Log only metadata, never headers, query parameters, or request bodies.
    res.once('finish', () => {
      Promise.resolve(Log.create({ endpointId: mock._id, title: mock.title, method: req.method, path, statusCode: mock.statusCode, durationMs: Math.round(performance.now() - start) }))
        .catch(() => console.error('Could not save request log.'));
    });
    if (!hasBody(mock.statusCode)) return res.status(mock.statusCode).end();
    return res.status(mock.statusCode).json(mock.response);
  };
};
