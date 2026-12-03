import Login from "./Login.jsx";
import Register from "./Register.jsx";

function AuthPage({ onLogin }) {
    return (
        <div>
            <Login onLogin={onLogin} />
            <Register />
        </div>
    );
}

export default AuthPage;