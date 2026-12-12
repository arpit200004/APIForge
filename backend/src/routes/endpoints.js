const express = require('express');
const endpointController = require('../controllers/endpoints');
module.exports = function endpointsRouter(Model) {
  const router = express.Router();
  const c = endpointController(Model);
  router.route('/').get(c.list).post(c.create);
  router.route('/:id').put(c.update).delete(c.remove);
  return router;
};
