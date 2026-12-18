import { useEffect, useState } from "react";

import { getTrainingProgramExercises } from "../../api/trainingProgramExerciseApi.js";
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

                        const emptySetCount = Math.max(
                            0,
                            plannedSets - savedSets.length
                        );

                        const emptySets = Array.from(
                            { length: emptySetCount },
                            (_, index) =>
                                createEmptySet(savedSets.length + index + 1)
                        );

                        return {
                            ...exercise,
                            exerciseLogId: existingLog?.id ?? null,
                            sets: [...savedSets, ...emptySets],
                            recommendation: null,
                            recommendationError: "",
                            loadingRecommendation: false,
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

        // Validate optional values
        if (
            (setData.weight !== null &&
                (!Number.isFinite(setData.weight) ||
                    setData.weight < 0)) ||
            (setData.reps !== null &&
                (!Number.isInteger(setData.reps) ||
                    setData.reps < 0)) ||
            (setData.rir !== null &&
                (!Number.isInteger(setData.rir) ||
                    setData.rir < 0 ||
                    setData.rir > 4))
        ) {
            updateExerciseSet(exerciseIndex, setIndex, {
                error: "Please check the weight, reps and RIR values."
            });

            return;
        }

        updateExerciseSet(exerciseIndex, setIndex, {
            saving: true,
            error: ""
        });

        try {
            let exerciseLogId = exercise.exerciseLogId;

            // Create an exercise log only when the first set is saved
            if (!exerciseLogId) {
                const newLog = await createExerciseLog(
                    session.id,
                    exercise.exerciseId,
                    user.token
                );

                exerciseLogId = newLog.id;

                setExercises((current) =>
                    current.map((item, index) =>
                        index === exerciseIndex
                            ? { ...item, exerciseLogId }
                            : item
                    )
                );
            }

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

    // Delete a set
    async function removeSet(exerciseIndex, setIndex) {
        const exercise = exercises[exerciseIndex];
        const set = exercise.sets[setIndex];

        if (set.id) {
            const confirmed = window.confirm(
                "Are you sure you want to delete this set?"
            );

            if (!confirmed) return;

            try {
                await deleteSetLog(set.id, user.token);
            } catch (err) {
                if (err.message !== "SESSION_EXPIRED") {
                    setActionError(err.message);
                }

                return;
            }
        }

        // Preserve the original numbers of saved sets.
        // This avoids mismatches with the database.
        setExercises((current) =>
            current.map((item, index) => {
                if (index !== exerciseIndex) return item;

                return {
                    ...item,
                    sets: item.sets.filter(
                        (_, currentIndex) => currentIndex !== setIndex
                    )
                };
            })
        );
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

    if (loading) {
        return (
            <div className={styles.overlay}>
                <div className={styles.panel}>
                    <p>Loading workout...</p>
                </div>
            </div>
        );
    }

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

    return (
        <div className={styles.overlay}>
            <div className={styles.panel}>
                <header className={styles.header}>
                    <div>
                        <p className={styles.eyebrow}>WORKOUT</p>
                        <h2>Training session</h2>

                        <p className={styles.subtitle}>
                            Log as much or as little as you like.
                        </p>
                    </div>

                    <button
                        className={styles.closeButton}
                        onClick={onClose}
                        aria-label="Close workout"
                    >
                        ×
                    </button>
                </header>

                {actionError && (
                    <p className={styles.error} role="alert">
                        {actionError}
                    </p>
                )}

                {exercises.length === 0 ? (
                    <p className={styles.emptyMessage}>
                        This training program has no exercises yet.
                    </p>
                ) : (
                    <div className={styles.exerciseList}>
                        {exercises.map((exercise, exerciseIndex) => (
                            <section
                                className={styles.exerciseCard}
                                key={exercise.id ?? exercise.exerciseId}
                            >
                                <button
                                    className={styles.exerciseHeading}
                                    onClick={() =>
                                        toggleExercise(exerciseIndex)
                                    }
                                >
                                    <span>
                                        <strong>
                                            {exercise.exerciseOrder}.
                                            {" "}
                                            {exercise.exerciseName}
                                        </strong>

                                        <small>
                                            Planned: {exercise.plannedSets ?? "—"}
                                            {" × "}
                                            {exercise.plannedReps ?? "—"}
                                            {" reps"}

                                            {exercise.targetRir !== null &&
                                                exercise.targetRir !== undefined &&
                                                ` · Target RIR ${exercise.targetRir}`}
                                        </small>
                                    </span>

                                    <span>
                                        {exercise.expanded ? "−" : "+"}
                                    </span>
                                </button>

                                {exercise.expanded && (
                                    <div className={styles.exerciseContent}>
                                        {exercise.restSeconds > 0 && (
                                            <p className={styles.restInfo}>
                                                Planned rest: {exercise.restSeconds}s
                                            </p>
                                        )}

                                        <div className={styles.setHeader}>
                                            <span>Set</span>
                                            <span>Weight (kg)</span>
                                            <span>Reps</span>
                                            <span>Actual RIR</span>
                                            <span>Done</span>
                                            <span></span>
                                        </div>

                                        {exercise.sets.map((set, setIndex) => (
                                            <div
                                                className={styles.setRow}
                                                key={
                                                    set.id ??
                                                    `${exercise.exerciseId}-${set.setNumber}`
                                                }
                                            >
                                                <span className={styles.setNumber}>
                                                    {set.setNumber}
                                                </span>

                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.5"
                                                    placeholder="—"
                                                    value={set.weight}
                                                    onChange={(event) =>
                                                        updateExerciseSet(
                                                            exerciseIndex,
                                                            setIndex,
                                                            {
                                                                weight: event.target.value
                                                            }
                                                        )
                                                    }
                                                    aria-label={`Set ${set.setNumber} weight`}
                                                />

                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="1"
                                                    placeholder="—"
                                                    value={set.reps}
                                                    onChange={(event) =>
                                                        updateExerciseSet(
                                                            exerciseIndex,
                                                            setIndex,
                                                            {
                                                                reps: event.target.value
                                                            }
                                                        )
                                                    }
                                                    aria-label={`Set ${set.setNumber} reps`}
                                                />

                                                <select
                                                    value={set.rir}
                                                    onChange={(event) =>
                                                        updateExerciseSet(
                                                            exerciseIndex,
                                                            setIndex,
                                                            {
                                                                rir: event.target.value
                                                            }
                                                        )
                                                    }
                                                    aria-label={`Set ${set.setNumber} actual RIR`}
                                                >
                                                    <option value="">—</option>
                                                    <option value="0">0</option>
                                                    <option value="1">1</option>
                                                    <option value="2">2</option>
                                                    <option value="3">3</option>
                                                    <option value="4">4+</option>
                                                </select>

                                                <input
                                                    type="checkbox"
                                                    checked={set.completed}
                                                    onChange={(event) =>
                                                        updateExerciseSet(
                                                            exerciseIndex,
                                                            setIndex,
                                                            {
                                                                completed: event.target.checked
                                                            }
                                                        )
                                                    }
                                                    aria-label={`Set ${set.setNumber} completed`}
                                                />

                                                <button
                                                    className={styles.deleteSetButton}
                                                    onClick={() =>
                                                        removeSet(
                                                            exerciseIndex,
                                                            setIndex
                                                        )
                                                    }
                                                    aria-label={`Delete set ${set.setNumber}`}
                                                >
                                                    ×
                                                </button>

                                                <div className={styles.setActions}>
                                                    <button
                                                        className={styles.saveSetButton}
                                                        onClick={() =>
                                                            saveSet(
                                                                exerciseIndex,
                                                                setIndex
                                                            )
                                                        }
                                                        disabled={set.saving}
                                                    >
                                                        {set.saving
                                                            ? "Saving..."
                                                            : set.id
                                                                ? "Update"
                                                                : "Save set"}
                                                    </button>

                                                    {set.error && (
                                                        <small className={styles.error}>
                                                            {set.error}
                                                        </small>
                                                    )}
                                                </div>
                                            </div>
                                        ))}

                                        <button
                                            className={styles.addSetButton}
                                            onClick={() =>
                                                addSet(exerciseIndex)
                                            }
                                        >
                                            + Add another set
                                        </button>

                                        <div className={styles.recommendationArea}>
                                            <button
                                                className={styles.recommendationButton}
                                                onClick={() =>
                                                    getRecommendation(exerciseIndex)
                                                }
                                                disabled={
                                                    exercise.loadingRecommendation
                                                }
                                            >
                                                {exercise.loadingRecommendation
                                                    ? "Calculating..."
                                                    : "Get weight recommendation"}
                                            </button>

                                            {exercise.recommendationError && (
                                                <p className={styles.error}>
                                                    {exercise.recommendationError}
                                                </p>
                                            )}

                                            {exercise.recommendation && (
                                                <div className={styles.recommendation}>
                                                    <strong>
                                                        Weight recommendation
                                                    </strong>

                                                    <p>
                                                        {exercise.recommendation.recommendation}
                                                    </p>

                                                    {exercise.recommendation.recommendedWeight !== null &&
                                                        exercise.recommendation.recommendedWeight !== undefined && (
                                                            <p>
                                                                Suggested weight:{" "}
                                                                <strong>
                                                                    {exercise.recommendation.recommendedWeight} kg
                                                                </strong>
                                                            </p>
                                                        )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </section>
                        ))}
                    </div>
                )}

                <footer className={styles.footer}>
                    <button
                        className={styles.finishButton}
                        onClick={finishWorkout}
                        disabled={finishingSession}
                    >
                        {finishingSession
                            ? "Finishing..."
                            : "Finish workout"}
                    </button>
                </footer>
            </div>
        </div>
    );
}

export default Workout;
