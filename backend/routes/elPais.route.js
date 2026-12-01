const express = require("express");
const router = express.Router();
const { elPaisAllNews } = require("../controllers/elPais.controller.js");

router.get("/", elPaisAllNews);

module.exports = router;