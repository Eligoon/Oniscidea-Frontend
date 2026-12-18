import { apiRequest } from "./apiRequest.js";

export function createExerciseLog(trainingSessionId, exerciseId, token) {
    return apiRequest(
        `/training-sessions/${trainingSessionId}/logs`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ exerciseId })
        },
        token
    );
}

export function getExerciseLog(id, token) {
    return apiRequest(
        `/exercise-logs/${id}`,
        { method: "GET" },
        token
    );
}

export function getExerciseLogsForSession(trainingSessionId, token) {
    return apiRequest(
        `/training-sessions/${trainingSessionId}/logs`,
        { method: "GET" },
        token
    );
}

export function getRirRecommendation(exerciseLogId, token) {
    return apiRequest(
        `/exercise-logs/${exerciseLogId}/rir-recommendation`,
        { method: "GET" },
        token
    );
}