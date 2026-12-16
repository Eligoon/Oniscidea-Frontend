import { useState } from "react";
import { registerUser } from "../../api/authApi.js";

import styles from "./Register.module.css";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await registerUser(name, email, password);

            setSuccess("Account created successfully! You can now log in.");

            setName("");
            setEmail("");
            setPassword("");
            setConfirmPassword("");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className={styles.card}>
            <h2 className={styles.heading}>Create an account</h2>

            <p className={styles.description}>
                Join Oniscidea and start organizing your training.
            </p>

            <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.field}>
                    <label htmlFor="registerName">Name</label>
                    <input
                        id="registerName"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Enter your name"
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="registerEmail">Email</label>
                    <input
                        id="registerEmail"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Enter your email"
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="registerPassword">Password</label>
                    <input
                        id="registerPassword"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter your password"
                        required
                    />
                </div>

                <div className={styles.field}>
                    <label htmlFor="confirmPassword">Confirm password</label>
                    <input
                        id="confirmPassword"
                        type="password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        placeholder="Confirm your password"
                        required
                    />
                </div>

                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}

                {success && (
                    <p className={styles.success} role="status">
                        {success}
                    </p>
                )}

                <button
                    className={styles.submitButton}
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "Creating account..." : "Create account"}
                </button>
            </form>
        </section>
    );
}

export default Register;
