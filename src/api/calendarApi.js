import { apiRequest } from "./apiRequest.js";

// Get all calendars belonging to the logged-in user
export function getCalendars(token) {
    return apiRequest(
        "/calendars",
        { method: "GET" },
        token
    );
}

// Create a calendar for a profile
export function createCalendar(name, profileId, token) {
    return apiRequest(
        "/calendars",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                profileId: profileId
            })
        },
        token
    );
}

// Update a calendar
export function updateCalendar(id, name, token) {
    return apiRequest(
        `/calendars/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: name })
        },
        token
    );
}

// Delete a calendar
export function deleteCalendar(id, token) {
    return apiRequest(
        `/calendars/${id}`,
        { method: "DELETE" },
        token
    );
}
