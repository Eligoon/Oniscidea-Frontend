import { apiRequest } from "./apiRequest.js";

// Get all exercises belonging to a training program
export function getTrainingProgramExercises(
    trainingProgramId,
    token
) {
    return apiRequest(
        `/training-programs/${trainingProgramId}/exercises`,
        {
            method: "GET"
        },
        token
    );
}

// Add an exercise to a training program
export function addExerciseToTrainingProgram(
    trainingProgramId,
    exerciseData,
    token
) {
    return apiRequest(
        `/training-programs/${trainingProgramId}/exercises`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(exerciseData)
        },
        token
    );
}

// Remove an exercise from a training program
export function removeExerciseFromTrainingProgram(
    trainingProgramId,
    exerciseId,
    token
) {
    return apiRequest(
        `/training-programs/${trainingProgramId}/exercises/${exerciseId}`,
        {
            method: "DELETE"
        },
        token
    );
}

export function updatePlannedWeight(
    trainingProgramId,
    exerciseId,
    plannedWeight,
    token
) {
    return apiRequest(
        `/training-programs/${trainingProgramId}/exercises/${exerciseId}/planned-weight`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                plannedWeight: plannedWeight
            })
        },
        token
    );
}
