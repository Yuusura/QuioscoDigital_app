const express = require("express");
const router = express.Router();

const { allNewspapersNews } = require("../controllers/allNewspaper.controller.js");

router.get("/", allNewspapersNews);

module.exports = router;