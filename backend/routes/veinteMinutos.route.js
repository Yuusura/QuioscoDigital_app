const express = require("express");
const router = express.Router();
const { veinteMinutosAllNews } = require("../controllers/veinteMinutos.controller.js");

router.get("/", veinteMinutosAllNews);

module.exports = router;