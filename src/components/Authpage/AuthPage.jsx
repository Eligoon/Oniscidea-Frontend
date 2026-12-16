import Login from "./Login.jsx";
import Register from "./Register.jsx";

function AuthPage({ onLogin, sessionExpired }) {
    return (
        <div>
            <Login
                onLogin={onLogin}
                sessionExpired={sessionExpired}
            />
            <Register />
        </div>
    );
}

export default AuthPage;
