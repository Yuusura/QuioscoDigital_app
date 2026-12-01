const express = require("express");
const router = express.Router();
const { elDiarioAllNews } = require("../controllers/elDiario.controller.js");

router.get("/", elDiarioAllNews);

module.exports = router;