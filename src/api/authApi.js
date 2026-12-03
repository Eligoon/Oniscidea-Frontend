
const API_URL = import.meta.env.VITE_API_URL;

// Log in with email and password
export async function loginUser(email, password) {
    const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    });

    if (!response.ok) {
        throw new Error("Login failed. Please check your credentials.");
    }

    return await response.json();
}
