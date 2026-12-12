const { validateMock, requireId, HttpError } = require('../services/validation');
function endpointController(Model) {
  return {
    list: async (req, res) => res.json(await Model.find().sort({ updatedAt: -1 }).limit(200).lean()),
    create: async (req, res) => res.status(201).json(await Model.create(validateMock(req.body))),
    update: async (req, res) => {
      const doc = await Model.findByIdAndUpdate(requireId(req.params.id), { $set: validateMock(req.body) }, { new: true, runValidators: true });
      if (!doc) throw new HttpError(404, 'Endpoint not found.');
      res.json(doc);
    },
    remove: async (req, res) => {
      const doc = await Model.findByIdAndDelete(requireId(req.params.id));
      if (!doc) throw new HttpError(404, 'Endpoint not found.');
      res.status(204).end();
    }
  };
}
module.exports = endpointController;
