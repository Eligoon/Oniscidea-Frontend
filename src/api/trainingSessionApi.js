import { apiRequest } from "./apiRequest.js";

// Get all training sessions
export function getTrainingSessions(token) {
    return apiRequest(
        "/training-sessions",
        {
            method: "GET"
        },
        token
    );
}

// Create a training session
export function createTrainingSession(sessionData, token) {
    return apiRequest(
        "/training-sessions",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(sessionData)
        },
        token
    );
}

// Update a training session
export function updateTrainingSession(id, sessionData, token) {
    return apiRequest(
        `/training-sessions/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(sessionData)
        },
        token
    );
}

// Delete a training session
export function deleteTrainingSession(id, token) {
    return apiRequest(
        `/training-sessions/${id}`,
        {
            method: "DELETE"
        },
        token
    );
}
