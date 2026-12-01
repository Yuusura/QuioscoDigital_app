import { NavLink } from "react-router"

function Header() {
    return (
        <>
            <header>
                <nav aria-label="Main navigation">
                    <NavLink to="/" end>
                        Inicio
                    </NavLink>

                    <NavLink to="/saved">
                        Guardados
                    </NavLink>

                    <NavLink to="/for-you">
                        Para ti
                    </NavLink>

                    <NavLink to="/login">
                        Cerrar sesión
                    </NavLink>
                </nav>
            </header>
        </>
    )
}

export default Header