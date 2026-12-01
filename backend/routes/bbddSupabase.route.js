const express = require("express");
const router = express.Router();
const supabase = require("../config/bbddSupabase.config.js");

router.get("/", async (_req, res) => {
  const { data, error } = await supabase
    .from("prueba_conexion")
    .select("id, mensaje")
    .limit(1);

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  

  res.json({ conectado: true, data });
});

module.exports = router;