const express = require("express");
const router = express.Router();
const { elMundoAllNews } = require("../controllers/elMundo.controller.js");

router.get("/", elMundoAllNews);

module.exports = router;