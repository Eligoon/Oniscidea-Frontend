import { apiRequest } from "./apiRequest.js";

// Get all training programs belonging to the logged-in user
export function getTrainingPrograms(token) {
    return apiRequest(
        "/training-programs",
        {
            method: "GET"
        },
        token
    );
}

// Get one training program
export function getTrainingProgram(id, token) {
    return apiRequest(
        `/training-programs/${id}`,
        {
            method: "GET"
        },
        token
    );
}

// Create a training program for a profile
export function createTrainingProgram(name, description, profileId, token) {
    return apiRequest(
        "/training-programs",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                description: description,
                profileId: profileId
            })
        },
        token
    );
}

// Update a training program
export function updateTrainingProgram(id, name, description, token) {
    return apiRequest(
        `/training-programs/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                description: description
            })
        },
        token
    );
}

// Delete a training program
export function deleteTrainingProgram(id, token) {
    return apiRequest(
        `/training-programs/${id}`,
        {
            method: "DELETE"
        },
        token
    );
}
