const express = require("express");
const router = express.Router();
const { abcAllNews } = require("../controllers/abc.controller.js");

router.get("/", abcAllNews);

module.exports = router;