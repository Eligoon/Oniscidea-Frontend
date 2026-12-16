import { useState } from "react";
import { loginUser } from "../../api/authApi.js";

import styles from "./Login.module.css";

function Login({ onLogin, sessionExpired }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        try {
            const user = await loginUser(email, password);
            onLogin(user);
        } catch (error) {
            setError(error.message);
        }
    }

    return (
        <section className={styles.card}>
            <h2 className={styles.heading}>Login</h2>

            <p className={styles.description}>
                Welcome back! Log in to access your account.
            </p>

            {sessionExpired && (
                <div className={styles.sessionExpired} role="alert">
                    Your login session has expired. Please log in again.
                </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label htmlFor="loginEmail">Email</label>
                    <input
                        id="loginEmail"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Enter your email"
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="loginPassword">Password</label>
                    <input
                        id="loginPassword"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter your password"
                        required
                    />
                </div>

                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}

                <button className={styles.submitButton} type="submit">
                    Log in
                </button>
            </form>
        </section>
    );
}

export default Login;
