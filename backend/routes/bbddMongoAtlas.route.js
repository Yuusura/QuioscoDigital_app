const express = require("express");
const router = express.Router();
const { getDb } = require("../config/bbddMongoAtlas.config.js");

router.get("/", async (_req, res) => {
  try {
    const noticias = await getDb()
      .collection("noticias")
      .find({})
      .limit(10)
      .toArray();

    res.json(noticias);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;