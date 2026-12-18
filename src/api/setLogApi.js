import { apiRequest } from "./apiRequest.js";

export function createSetLog(exerciseLogId, setData, token) {
    return apiRequest(
        `/exercise-logs/${exerciseLogId}/sets`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(setData)
        },
        token
    );
}

export function getSetLog(id, token) {
    return apiRequest(
        `/set-logs/${id}`,
        { method: "GET" },
        token
    );
}

export function getSetLogsForExercise(exerciseLogId, token) {
    return apiRequest(
        `/exercise-logs/${exerciseLogId}/sets`,
        { method: "GET" },
        token
    );
}

export function updateSetLog(id, setData, token) {
    return apiRequest(
        `/set-logs/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(setData)
        },
        token
    );
}

export function deleteSetLog(id, token) {
    return apiRequest(
        `/set-logs/${id}`,
        { method: "DELETE" },
        token
    );
}