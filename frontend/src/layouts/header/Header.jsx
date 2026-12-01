import { NavLink } from "react-router";

export default function Header() {
    return (
        <>
            <NavLink to="/" >Inicio</NavLink>
            <NavLink to="/saved" >Guardados</NavLink>
            <NavLink to="/for-you" >Para ti</NavLink>
            <NavLink to="/abc" >ABC</NavLink>
            <NavLink to="/el-diario" >El Diario</NavLink>
            <NavLink to="/el-pais" >El País</NavLink>
            <NavLink to="/el-mundo" >El Mundo</NavLink>
            <NavLink to="/la-vanguardia" >La Vanguardia</NavLink>
            <NavLink to="/veinte-minutos" >20 Minutos</NavLink>
            <NavLink to="/logout" >Salir</NavLink>
        </>
    )
}