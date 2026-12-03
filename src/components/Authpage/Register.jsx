function Register() {
    return (
        <div>
            <h2>Create account</h2>

            <form>
                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Create a password"
                    />
                </div>

                <div>
                    <label>Confirm password</label>
                    <input
                        type="password"
                        placeholder="Confirm your password"
                    />
                </div>

                <button type="submit">
                    Create account
                </button>
            </form>
        </div>
    );
}

export default Register;