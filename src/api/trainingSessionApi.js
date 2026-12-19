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

// Get training sessions within a date range
export function getTrainingSessionsForRange(from, to, token) {
    return apiRequest(
        `/training-sessions/range?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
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

// Stop a recurring training session series
export function stopTrainingSessionSeries(seriesId, removeFutureUncompleted, token) {
    return apiRequest(
        `/training-session-series/${seriesId}/stop?removeFutureUncompleted=${removeFutureUncompleted}`,
        {
            method: "POST"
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
