import { apiRequest } from "./apiRequest.js";

// Get all profiles belonging to the logged-in user
export function getProfiles(token) {
    return apiRequest("/profiles", {
        method: "GET"
    }, token);
}

// Create a new profile
export function createProfile(name, token) {
    return apiRequest("/profiles", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: name
        })
    }, token);
}

// Update an existing profile
export function updateProfile(id, name, token) {
    return apiRequest(`/profiles/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name: name
        })
    }, token);
}

// Delete a profile
export function deleteProfile(id, token) {
    return apiRequest(`/profiles/${id}`, {
        method: "DELETE"
    }, token);
}

