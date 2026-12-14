const API_URL = import.meta.env.VITE_API_URL;

// Shared handler for expired sessions
let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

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

    // Handle unsuccessful responses
    if (!response.ok) {

        // Handle expired or invalid JWT
        if (response.status === 401) {
            if (unauthorizedHandler) {
                unauthorizedHandler();
            }

            const error = new Error("SESSION_EXPIRED");
            error.status = 401;
            throw error;
        }

        let errorMessage = "Something went wrong. Please try again.";

        try {
            const errorData = await response.json();

            if (response.status === 409) {
                errorMessage =
                    errorData.message ||
                    "This item cannot be deleted because it is being used elsewhere.";
            } else {
                errorMessage =
                    errorData.message ||
                    errorData.error ||
                    errorMessage;
            }
        } catch {
            // Keep the friendly default message.
        }

        const error = new Error(errorMessage);
        error.status = response.status;
        throw error;
    }

    // Handle successful requests without a response body
    if (response.status === 204) {
        return null;
    }

    return await response.json();
}
