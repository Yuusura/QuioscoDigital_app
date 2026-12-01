const express = require("express");
const router = express.Router();
const { laVanguardiaAllNews } = require("../controllers/LaVanguardia.controller.js");

router.get("/", laVanguardiaAllNews);

module.exports = router;