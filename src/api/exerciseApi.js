import { apiRequest } from "./apiRequest.js";

// Get all available exercises
export function getExercises(token) {
    return apiRequest(
        "/exercises",
        {
            method: "GET"
        },
        token
    );
}

// Create a new exercise
export function createExercise(name, description, token) {
    return apiRequest(
        "/exercises",
        {
            method: "POST",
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

// Update an existing exercise
export function updateExercise(id, name, description, token) {
    return apiRequest(
        `/exercises/${id}`,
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

// Delete an exercise
export function deleteExercise(id, token) {
    return apiRequest(
        `/exercises/${id}`,
        {
            method: "DELETE"
        },
        token
    );
}
