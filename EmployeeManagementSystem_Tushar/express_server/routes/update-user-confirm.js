var express = require('express');
var router = express.Router();
var path = require('path');
var dao = require('../dao/dao.js')

router.post('/', async function(req, res, next) {
  let result = await dao.updateUser(req.body);
  res.send(result);
});

module.exports = router;
