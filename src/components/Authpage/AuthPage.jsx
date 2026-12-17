import logo from "../../assets/Oniscidea logo.svg";
import Login from "./Login.jsx";
import Register from "./Register.jsx";

import styles from "./AuthPage.module.css";

function AuthPage({ onLogin, sessionExpired }) {
    return (
        <main className={styles.authPage}>
            <div className={styles.logoContainer}>
                <img
                    src={logo}
                    alt="Oniscidea logo"
                    className={styles.logo}
                />

                <h1 className={styles.siteName}>
                    Oniscidea
                </h1>
            </div>

            <div className={styles.authContainer}>
                <Login
                    onLogin={onLogin}
                    sessionExpired={sessionExpired}
                />

                <Register />
            </div>
        </main>
    );
}

export default AuthPage;
