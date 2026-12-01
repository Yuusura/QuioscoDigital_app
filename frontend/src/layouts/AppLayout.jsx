import { Outlet } from "react-router";
import Footer from "./footer/Footer";
import Header from "./header/Header.jsx"

function AppLayout() {

    return (
        < >
            <Header />
            <main >
                <Outlet /> 
                {/* Renderiza a los children de AppLayout que están en router.js */}
            </main>
            <Footer />
        </>
    );
}

export default AppLayout;
