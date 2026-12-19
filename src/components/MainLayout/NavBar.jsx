import { NavLink } from "react-router-dom";
import logo from "../../assets/Oniscidea logo.svg";
import "./NavBar.css";

function Navbar({ onLogout, theme, onThemeChange, username }) {
    return (
        <nav className="navbar">
            <div className="navbar-brand">
                <img
                    src={logo}
                    alt="Oniscidea logo"
                    className="navbar-logo"
                />

                <h2 className="navbar-title">Oniscidea</h2>
            </div>

            <div className="navbar-user">
                {username}
            </div>

            <ul className="navbar-links">
                <li>
                    <NavLink to="/home">Home</NavLink>
                </li>

                <li>
                    <NavLink to="/profiles">Profiles</NavLink>
                </li>

                <li>
                    <NavLink to="/calendar">Calendar</NavLink>
                </li>
                
                <li>
                    <NavLink to="/exercises">Exercises</NavLink>
                </li>

                <li>
                    <NavLink to="/training-programs">
                        Training Programs
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/notes">Notes</NavLink>
                </li>
            </ul>

            <div className="navbar-bottom">
                <button
                    type="button"
                    className="navbar-theme-toggle"
                    onClick={onThemeChange}
                >
                    {theme === "dark"
                        ? "☀ Switch to light mode"
                        : "☾ Switch to dark mode"}
                </button>

                <button
                    type="button"
                    className="navbar-logout"
                    onClick={onLogout}
                >
                    Log out
                </button>
            </div>
        </nav>
    );
}

export default Navbar;
