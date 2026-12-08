import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getProfile } from "../../../services/userData.service.js";
import "./profileMenu.scss";

// Carga y presenta el acceso al perfil del usuario.
export default function ProfileMenu() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    let active = true;
    getProfile()
      .then(({ profile: userProfile }) => {
        if (active) setProfile(userProfile);
      })
      .catch((error) => {
        if (error.status !== 401) console.error("No se pudo cargar el perfil:", error);
      });
    return () => {
      active = false;
    };
  }, []);

  const initial = (profile?.username || profile?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <Link className="profile-menu" to="/profile" aria-label="Abrir mi perfil">
      <span className="profile-menu__initial" aria-hidden="true">{initial}</span>
    </Link>
  );
}
