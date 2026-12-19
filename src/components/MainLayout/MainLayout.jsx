import { Outlet } from "react-router-dom";
import Navbar from "./NavBar.jsx";
import "./MainLayout.css";

function MainLayout({ onLogout, theme, onThemeChange, user }) {
    return (
        <div className="main-layout">
            <Navbar
                onLogout={onLogout}
                theme={theme}
                onThemeChange={onThemeChange}
                username={user?.name}
            />

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}

export default MainLayout;
