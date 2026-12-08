const express = require("express");
const router = express.Router();

const { getAllNewspapers, getSingleNewspaper } = require("../controllers/allNewspaper.controller.js");
const authMiddleware = require("../middlewares/auth.middleware.js");

router.use(authMiddleware); //Protege todas las rutas

router.get("/", getAllNewspapers);
router.get("/:newspaperName", getSingleNewspaper);

module.exports = router;
