import { useState } from "react";
import { loginUser } from "../../api/authApi.js";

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
        <div>
            <h2>Login</h2>

            {sessionExpired && (
                <div role="alert">
                    Your login session has expired. Please log in again.
                </div>
            )}

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Enter your email"
                        required
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Enter your password"
                        required
                    />
                </div>

                <button type="submit">
                    Log in
                </button>

                {error && <p>{error}</p>}
            </form>
        </div>
    );
}

export default Login;
