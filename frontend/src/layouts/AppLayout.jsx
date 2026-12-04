import { Outlet } from "react-router";
import Footer from "../components/UI/footer/Footer";
import Header from "../components/UI/header/Header"
import { ReadingListProvider } from "../context/ReadingListContext.jsx";

function AppLayout() {
  return (
    <ReadingListProvider>
      <div className="app-layout">
        <Header />
        <div className="app-content">
          <Outlet />
        </div>
        <Footer />
      </div>
    </ReadingListProvider>
  );
}

export default AppLayout;
