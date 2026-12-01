import { Outlet } from "react-router";
import Header from "./header/Header";
import Footer from "./footer/Footer";

function AppLayout() {
    return (
        <>
            <Header/>
            <main>
                <Outlet />
            </main>
            <Footer/>
        </>
    );
}

export default AppLayout