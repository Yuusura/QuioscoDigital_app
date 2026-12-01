const { createClient } = require("@supabase/supabase-js");

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error("Faltan SUPABASE_URL o SUPABASE_PUBLISHABLE_KEY en el .env");
} else {
    console.log("BBDD Supabase habilitada")
}

module.exports = createClient(url, key);