import { Outlet } from "react-router-dom";
import Navbar from "./NavBar.jsx";

function MainLayout({ onLogout }) {
    return (
        <div>
            <Navbar onLogout={onLogout} />
            <main>
                <Outlet />
            </main>
        </div>
    );
}

export default MainLayout;