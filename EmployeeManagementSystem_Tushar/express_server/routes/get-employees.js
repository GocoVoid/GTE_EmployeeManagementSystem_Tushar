var express = require('express');
var router = express.Router();
var path = require('path');
var dao = require('../dao/dao.js')

router.get('/', async function(req, res, next) {
  let data = await dao.getEmployees();
  res.send(data);
});

module.exports = router;
