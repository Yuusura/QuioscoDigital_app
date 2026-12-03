const express = require("express");
const router = express.Router();

const { getAllNewspapers, getSingleNewspaper } = require("../controllers/allNewspaper.controller.js");

router.get("/", getAllNewspapers);
router.get("/:newspaperName", getSingleNewspaper);

module.exports = router;