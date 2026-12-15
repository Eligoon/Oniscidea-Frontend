import { apiRequest } from "./apiRequest.js";

// Get all available body parts
export function getBodyParts(token) {
    return apiRequest(
        "/body-parts",
        {
            method: "GET"
        },
        token
    );
}

// Add a body part to an exercise
export function addBodyPartToExercise(
    exerciseId,
    bodyPartId,
    token
) {
    return apiRequest(
        `/exercises/${exerciseId}/body-parts/${bodyPartId}`,
        {
            method: "POST"
        },
        token
    );
}

// Remove a body part from an exercise
export function removeBodyPartFromExercise(
    exerciseId,
    bodyPartId,
    token
) {
    return apiRequest(
        `/exercises/${exerciseId}/body-parts/${bodyPartId}`,
        {
            method: "DELETE"
        },
        token
    );
}
