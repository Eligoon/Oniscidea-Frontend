
import { NavLink } from "react-router-dom";

function Navbar({ onLogout }) {
    return (
        <nav>
            <h2>Menu</h2>

            <ul>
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
                    <NavLink to="/training-programs">
                        Training Programs
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/notes">Notes</NavLink>
                </li>

                <li>
                    <button onClick={onLogout}>
                        Log out
                    </button>
                </li>
            </ul>
        </nav>
    );
}

export default Navbar;
