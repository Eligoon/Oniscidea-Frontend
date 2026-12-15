import { apiRequest } from "./apiRequest.js";

// Get all notes belonging to the logged-in user
export function getNotes(token) {
    return apiRequest(
        "/notes",
        {
            method: "GET"
        },
        token
    );
}

// Get one note
export function getNote(id, token) {
    return apiRequest(
        `/notes/${id}`,
        {
            method: "GET"
        },
        token
    );
}

// Create a note
export function createNote(title, text, profileId, token) {
    return apiRequest(
        "/notes",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                text,
                profileId
            })
        },
        token
    );
}

// Update a note
export function updateNote(id, title, text, token) {
    return apiRequest(
        `/notes/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title,
                text
            })
        },
        token
    );
}

// Delete a note
export function deleteNote(id, token) {
    return apiRequest(
        `/notes/${id}`,
        {
            method: "DELETE"
        },
        token
    );
}
