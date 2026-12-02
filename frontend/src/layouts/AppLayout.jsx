import { Outlet } from "react-router";
import Footer from "../components/UI/footer/Footer";
import Header from "../components/UI/header/Header"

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
