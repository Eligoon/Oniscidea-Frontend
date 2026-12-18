import { useEffect, useState } from "react";

import {
    getTrainingProgramExercises,
    updatePlannedWeight
} from "../../api/trainingProgramExerciseApi.js";

import {
    createExerciseLog,
    getExerciseLogsForSession,
    getRirRecommendation
} from "../../api/exerciseLogApi.js";

import {
    createSetLog,
    getSetLogsForExercise,
    updateSetLog,
    deleteSetLog
} from "../../api/setLogApi.js";

import { updateTrainingSession } from "../../api/trainingSessionApi.js";

import WorkoutForm from "./WorkoutForm.jsx";
import styles from "./Workout.module.css";

// Create an empty set
function createEmptySet(setNumber) {
    return {
        id: null,
        setNumber,
        weight: "",
        reps: "",
        rir: "",
        completed: false,
        saving: false,
        error: ""
    };
}

// Convert backend dates to the format expected by the update API
function formatSessionDate(date) {
    if (Array.isArray(date)) {
        const [year, month, day] = date;

        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    return typeof date === "string" ? date.substring(0, 10) : date;
}

// Convert backend times to HH:mm
function formatSessionTime(time) {
    if (Array.isArray(time)) {
        const [hours, minutes] = time;

        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }

    return time;
}

function Workout({ session, user, onClose, onSessionUpdated }) {
    const [exercises, setExercises] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionError, setActionError] = useState("");
    const [finishingSession, setFinishingSession] = useState(false);

    // Load program exercises and previously saved workout logs
    useEffect(() => {
        let cancelled = false;

        async function loadWorkout() {
            try {
                setLoading(true);
                setError("");

                if (!session.trainingProgramId) {
                    throw new Error(
                        "This training session has no training program."
                    );
                }

                const [programExercises, exerciseLogs] = await Promise.all([
                    getTrainingProgramExercises(
                        session.trainingProgramId,
                        user.token
                    ),
                    getExerciseLogsForSession(session.id, user.token)
                ]);

                // Load the sets belonging to each existing exercise log
                const logsWithSets = await Promise.all(
                    exerciseLogs.map(async (log) => {
                        const sets = await getSetLogsForExercise(
                            log.id,
                            user.token
                        );

                        return {
                            ...log,
                            sets: Array.isArray(sets) ? sets : []
                        };
                    })
                );

                if (cancelled) return;

                const preparedExercises = programExercises
                    .slice()
                    .sort(
                        (a, b) =>
                            (a.exerciseOrder ?? 0) -
                            (b.exerciseOrder ?? 0)
                    )
                    .map((exercise) => {
                        const existingLog = logsWithSets.find(
                            (log) =>
                                log.exerciseId === exercise.exerciseId
                        );

                        const savedSets = existingLog
                            ? existingLog.sets.map((set) => ({
                                id: set.id,
                                setNumber: set.setNumber,
                                weight: set.weight ?? "",
                                reps: set.reps ?? "",
                                rir: set.rir ?? "",
                                completed: set.completed,
                                saving: false,
                                error: ""
                            }))
                            : [];

                        const plannedSets = Math.max(
                            0,
                            exercise.plannedSets ?? 0
                        );

                        // Only generate planned sets when the exercise
                        // has never been started before.
                        const emptySets = existingLog
                            ? []
                            : Array.from(
                                { length: plannedSets },
                                (_, index) =>
                                    createEmptySet(index + 1)
                            );

                        return {
                            ...exercise,
                            exerciseLogId: existingLog?.id ?? null,
                            sets: [...savedSets, ...emptySets],
                            recommendation: null,
                            recommendationError: "",
                            loadingRecommendation: false,
                            acceptingRecommendation: false,
                            expanded: true
                        };
                    });

                setExercises(preparedExercises);
            } catch (err) {
                if (!cancelled && err.message !== "SESSION_EXPIRED") {
                    setError(err.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        if (session && user?.token) {
            loadWorkout();
        }

        return () => {
            cancelled = true;
        };
    }, [session, user]);

    // Update a set in the local state
    function updateExerciseSet(exerciseIndex, setIndex, changes) {
        setExercises((current) =>
            current.map((exercise, index) => {
                if (index !== exerciseIndex) return exercise;

                return {
                    ...exercise,
                    sets: exercise.sets.map((set, currentSetIndex) =>
                        currentSetIndex === setIndex
                            ? { ...set, ...changes, error: "" }
                            : set
                    )
                };
            })
        );
    }

    // Add another set, even beyond the planned number
    function addSet(exerciseIndex) {
        setExercises((current) =>
            current.map((exercise, index) => {
                if (index !== exerciseIndex) return exercise;

                const nextSetNumber =
                    exercise.sets.reduce(
                        (highest, set) =>
                            Math.max(highest, set.setNumber),
                        0
                    ) + 1;

                return {
                    ...exercise,
                    sets: [
                        ...exercise.sets,
                        createEmptySet(nextSetNumber)
                    ]
                };
            })
        );
    }

    // Ensure an exercise log exists in the backend
    async function ensureExerciseLog(exerciseIndex) {
        const exercise = exercises[exerciseIndex];

        if (exercise.exerciseLogId) {
            return exercise.exerciseLogId;
        }

        const newLog = await createExerciseLog(
            session.id,
            exercise.exerciseId,
            user.token
        );

        const exerciseLogId = newLog.id;

        setExercises((current) =>
            current.map((item, index) =>
                index === exerciseIndex
                    ? { ...item, exerciseLogId }
                    : item
            )
        );

        return exerciseLogId;
    }

    // Save a new set or update an existing set
    async function saveSet(exerciseIndex, setIndex) {
        const exercise = exercises[exerciseIndex];
        const set = exercise.sets[setIndex];

        const setData = {
            setNumber: set.setNumber,
            weight: set.weight === "" ? null : Number(set.weight),
            reps: set.reps === "" ? null : Number(set.reps),
            rir: set.rir === "" ? null : Number(set.rir),
            completed: set.completed
        };

        // Validate optional values and create a specific error message
        let validationMessage = "";

        if (
            setData.weight !== null &&
            (!Number.isFinite(setData.weight) ||
                setData.weight < 0)
        ) {
            validationMessage = "Weight cannot be negative.";
        } else if (
            setData.reps !== null &&
            (!Number.isInteger(setData.reps) ||
                setData.reps < 0)
        ) {
            validationMessage = "Reps must be a non-negative whole number.";
        } else if (
            setData.rir !== null &&
            (!Number.isInteger(setData.rir) ||
                setData.rir < 0 ||
                setData.rir > 4)
        ) {
            validationMessage = "RIR must be between 0 and 4.";
        }

        if (validationMessage) {
            setActionError(
                `${exercise.exerciseName} – Set ${set.setNumber}: ${validationMessage}`
            );

            return;
        }

        setActionError("");

        updateExerciseSet(exerciseIndex, setIndex, {
            saving: true,
            error: ""
        });

        try {
            const exerciseLogId = await ensureExerciseLog(exerciseIndex);

            let savedSet;

            if (set.id) {
                savedSet = await updateSetLog(
                    set.id,
                    setData,
                    user.token
                );
            } else {
                savedSet = await createSetLog(
                    exerciseLogId,
                    setData,
                    user.token
                );
            }

            updateExerciseSet(exerciseIndex, setIndex, {
                id: savedSet.id,
                saving: false,
                error: ""
            });
        } catch (err) {
            updateExerciseSet(exerciseIndex, setIndex, {
                saving: false,
                error:
                    err.message === "SESSION_EXPIRED"
                        ? ""
                        : err.message
            });
        }
    }

    // Delete a set immediately and preserve the remaining set count
    async function removeSet(exerciseIndex, setIndex) {
        const exercise = exercises[exerciseIndex];
        const set = exercise.sets[setIndex];

        const confirmed = window.confirm(
            "Are you sure you want to delete this set?"
        );

        if (!confirmed) return;

        setActionError("");

        try {
            // Make sure the exercise is registered in the backend.
            const exerciseLogId = await ensureExerciseLog(exerciseIndex);

            // Delete the selected set if it has already been saved.
            if (set.id) {
                await deleteSetLog(set.id, user.token);
            }

            // Get all remaining sets.
            const remainingSets = exercise.sets.filter(
                (_, currentIndex) => currentIndex !== setIndex
            );

            // Save remaining unsaved sets as empty records.
            // This preserves the user's chosen number of sets.
            const updatedSets = await Promise.all(
                remainingSets.map(async (remainingSet) => {
                    if (remainingSet.id) {
                        return remainingSet;
                    }

                    const savedSet = await createSetLog(
                        exerciseLogId,
                        {
                            setNumber: remainingSet.setNumber,
                            weight: null,
                            reps: null,
                            rir: null,
                            completed: false
                        },
                        user.token
                    );

                    return {
                        ...remainingSet,
                        id: savedSet.id,
                        saving: false,
                        error: ""
                    };
                })
            );

            setExercises((current) =>
                current.map((item, index) =>
                    index === exerciseIndex
                        ? {
                            ...item,
                            exerciseLogId,
                            sets: updatedSets
                        }
                        : item
                )
            );
        } catch (err) {
            if (err.message !== "SESSION_EXPIRED") {
                setActionError(err.message);
            }
        }
    }

    // Request an RIR-based weight recommendation
    async function getRecommendation(exerciseIndex) {
        const exercise = exercises[exerciseIndex];

        if (!exercise.exerciseLogId) {
            setExercises((current) =>
                current.map((item, index) =>
                    index === exerciseIndex
                        ? {
                            ...item,
                            recommendationError:
                                "Log at least one set before requesting a recommendation."
                        }
                        : item
                )
            );

            return;
        }

        setExercises((current) =>
            current.map((item, index) =>
                index === exerciseIndex
                    ? {
                        ...item,
                        loadingRecommendation: true,
                        recommendationError: "",
                        recommendation: null
                    }
                    : item
            )
        );

        try {
            const recommendation = await getRirRecommendation(
                exercise.exerciseLogId,
                user.token
            );

            setExercises((current) =>
                current.map((item, index) =>
                    index === exerciseIndex
                        ? {
                            ...item,
                            recommendation,
                            loadingRecommendation: false
                        }
                        : item
                )
            );
        } catch (err) {
            setExercises((current) =>
                current.map((item, index) =>
                    index === exerciseIndex
                        ? {
                            ...item,
                            loadingRecommendation: false,
                            recommendationError:
                                err.message === "SESSION_EXPIRED"
                                    ? ""
                                    : err.message
                        }
                        : item
                )
            );
        }
    }

    // Accept a recommendation and save it as the program's planned weight
    async function acceptRecommendation(exerciseIndex) {
        const exercise = exercises[exerciseIndex];

        const recommendedWeight =
            exercise.recommendation?.recommendedWeight;

        if (
            exercise.id == null ||
            exercise.exerciseId == null ||
            recommendedWeight == null
        ) {
            setExercises((current) =>
                current.map((item, index) =>
                    index === exerciseIndex
                        ? {
                            ...item,
                            recommendationError:
                                "Unable to accept this recommendation. Exercise information is missing."
                        }
                        : item
                )
            );

            return;
        }

        setActionError("");

        setExercises((current) =>
            current.map((item, index) =>
                index === exerciseIndex
                    ? {
                        ...item,
                        acceptingRecommendation: true,
                        recommendationError: ""
                    }
                    : item
            )
        );

        try {
            const updatedExercise = await updatePlannedWeight(
                session.trainingProgramId,
                exercise.exerciseId,
                recommendedWeight,
                user.token
            );

            setExercises((current) =>
                current.map((item, index) =>
                    index === exerciseIndex
                        ? {
                            ...item,
                            plannedWeight: updatedExercise.plannedWeight,
                            recommendation: null,
                            recommendationError: "",
                            acceptingRecommendation: false
                        }
                        : item
                )
            );
        } catch (err) {
            setExercises((current) =>
                current.map((item, index) =>
                    index === exerciseIndex
                        ? {
                            ...item,
                            acceptingRecommendation: false,
                            recommendationError:
                                err.message === "SESSION_EXPIRED"
                                    ? ""
                                    : err.message
                        }
                        : item
                )
            );
        }
    }

    // Ignore a recommendation without changing the training program
    function ignoreRecommendation(exerciseIndex) {
        setExercises((current) =>
            current.map((item, index) =>
                index === exerciseIndex
                    ? {
                        ...item,
                        recommendation: null,
                        recommendationError: "",
                        acceptingRecommendation: false
                    }
                    : item
            )
        );
    }

    // Finish the entire training session
    async function finishWorkout() {
        const confirmed = window.confirm(
            "Finish this workout and mark the training session as completed?"
        );

        if (!confirmed) return;

        setFinishingSession(true);
        setActionError("");

        try {
            const updatedSession = await updateTrainingSession(
                session.id,
                {
                    date: formatSessionDate(session.date),
                    startTime: formatSessionTime(session.startTime),
                    endTime: formatSessionTime(session.endTime),
                    calendarId: session.calendarId,
                    trainingProgramId: session.trainingProgramId,
                    completed: true,
                    notes: session.notes ?? ""
                },
                user.token
            );

            if (onSessionUpdated) {
                onSessionUpdated(updatedSession);
            }

            onClose();
        } catch (err) {
            if (err.message !== "SESSION_EXPIRED") {
                setActionError(err.message);
            }
        } finally {
            setFinishingSession(false);
        }
    }

    // Expand or collapse an exercise
    function toggleExercise(exerciseIndex) {
        setExercises((current) =>
            current.map((exercise, index) =>
                index === exerciseIndex
                    ? { ...exercise, expanded: !exercise.expanded }
                    : exercise
            )
        );
    }

    // Loading screen
    if (loading) {
        return (
            <div className={styles.overlay}>
                <div className={styles.panel}>
                    <p>Loading workout...</p>
                </div>
            </div>
        );
    }

    // Initial loading error screen
    if (error) {
        return (
            <div className={styles.overlay}>
                <div className={styles.panel}>
                    <button
                        className={styles.closeButton}
                        onClick={onClose}
                    >
                        Close
                    </button>

                    <p className={styles.error}>{error}</p>
                </div>
            </div>
        );
    }

    // Main workout interface
    return (
        <WorkoutForm
            exercises={exercises}
            actionError={actionError}
            finishingSession={finishingSession}
            onClose={onClose}
            onToggle={toggleExercise}
            onUpdateSet={updateExerciseSet}
            onSaveSet={saveSet}
            onRemoveSet={removeSet}
            onAddSet={addSet}
            onGetRecommendation={getRecommendation}
            onAcceptRecommendation={acceptRecommendation}
            onIgnoreRecommendation={ignoreRecommendation}
            onFinishWorkout={finishWorkout}
        />
    );
}

export default Workout;
