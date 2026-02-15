var express = require('express');
var router = express.Router();
var path = require('path');
var dao = require('../dao/dao.js')

router.post('/', async function(req, res, next) {
    let {id} = req.body;

    let result = await dao.deleteUser(id);
    res.send(result);
});

module.exports = router;
