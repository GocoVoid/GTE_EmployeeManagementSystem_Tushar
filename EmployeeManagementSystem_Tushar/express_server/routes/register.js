var express = require('express');
var router = express.Router();
var path = require('path');
var dao = require('../dao/dao.js')

router.post('/', async function(req, res, next) {
  let checkUser = await dao.checkUser(req.body.id);
  if (checkUser['COUNT(*)']==1) {
    res.send(null);
  } else {
    let result = await dao.addUser(req.body);
    res.send(result);
  }
});

module.exports = router;
