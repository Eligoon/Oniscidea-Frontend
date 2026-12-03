
const API_URL = import.meta.env.VITE_API_URL;

export async function apiRequest(endpoint, options = {}, token = null) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            ...options.headers,
            ...(token && {
                Authorization: `Bearer ${token}`
            })
        }
    });

    if (response.status === 401) {
        throw new Error("SESSION_EXPIRED");
    }

    if (!response.ok) {
        throw new Error("Something went wrong with the request.");
    }

    if (response.status === 204) {
        return null;
    }

    return await response.json();
}
