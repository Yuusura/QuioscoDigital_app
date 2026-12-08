const supabase = require("../config/supabaseAdmin.config.js");

// Guarda el perfil mínimo de Google y actualiza la última fecha de acceso.
async function upsertGoogleUser({ id, email, name }) {
  const { error } = await supabase.from("google_users").upsert(
    {
      google_user_id: id,
      email,
      full_name: name || "",
      last_login_at: new Date().toISOString(),
    },
    { onConflict: "google_user_id" },
  );

  if (error) throw error;
}

module.exports = { upsertGoogleUser };
