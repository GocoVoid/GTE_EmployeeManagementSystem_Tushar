var express = require('express');
var router = express.Router();
var path = require('path');
var dao = require('../dao/dao.js')

router.post('/', async function(req, res, next) {
  let {id,password} = req.body;

  let result = await dao.checkUser({id:id,password:password});
  res.send(result);
});

module.exports = router;
