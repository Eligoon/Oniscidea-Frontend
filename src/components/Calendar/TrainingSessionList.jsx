import { useState, useEffect } from "react";

import { getTrainingProgramExercises } from "../../api/trainingProgramExerciseApi.js";
import { stopTrainingSessionSeries } from "../../api/trainingSessionApi.js";

import styles from "./TrainingSessionList.module.css";

function formatTime(time) {
    // Java LocalTime may arrive as an array: [hour, minute]
    if (Array.isArray(time)) {
        const [hours, minutes] = time;

        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }

    // Also support a string such as "09:00:00"
    if (typeof time === "string") {
        return time.substring(0, 5);
    }

    return "";
}

function TrainingSessionList({
    trainingSessions,
    calendars,
    onEdit,
    onDelete,
    onToggleComplete,
    onStartWorkout,
    onSessionsUpdated,
    user
}) {
    const [programBodyParts, setProgramBodyParts] = useState({});
    const [loadingBodyParts, setLoadingBodyParts] = useState(false);
    const [bodyPartError, setBodyPartError] = useState("");
    const [stoppingSeriesId, setStoppingSeriesId] = useState(null);
    const [seriesError, setSeriesError] = useState("");

    const calendarIds = calendars.map((calendar) => calendar.id);

    const filteredSessions = trainingSessions.filter(
        (session) => calendarIds.includes(session.calendarId)
    );

    // Fetch body parts for every unique training program in the displayed sessions
    useEffect(() => {
        let cancelled = false;

        async function fetchBodyParts() {
            // Filter sessions using the selected calendars
            const currentFilteredSessions = trainingSessions.filter(
                (session) =>
                    calendars.some(
                        (calendar) =>
                            calendar.id === session.calendarId
                    )
            );

            // Get unique training program IDs from the filtered sessions
            const programIds = [
                ...new Set(
                    currentFilteredSessions.map(
                        (session) => session.trainingProgramId
                    )
                )
            ];

            if (programIds.length === 0) {
                setProgramBodyParts({});
                setLoadingBodyParts(false);
                return;
            }

            try {
                setLoadingBodyParts(true);
                setBodyPartError("");

                const results = await Promise.all(
                    programIds.map(async (programId) => {
                        const exercises = await getTrainingProgramExercises(
                            programId,
                            user.token
                        );

                        // Collect body parts from all exercises in this program
                        const bodyParts = exercises.flatMap(
                            (exercise) => exercise.bodyParts || []
                        );

                        // Remove duplicate body parts using their IDs
                        const uniqueBodyParts = [
                            ...new Map(
                                bodyParts.map((bodyPart) => [
                                    bodyPart.id,
                                    bodyPart
                                ])
                            ).values()
                        ];

                        return [programId, uniqueBodyParts];
                    })
                );

                if (!cancelled) {
                    setProgramBodyParts(
                        Object.fromEntries(results)
                    );
                }
            } catch (error) {
                if (!cancelled && error.message !== "SESSION_EXPIRED") {
                    setBodyPartError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setLoadingBodyParts(false);
                }
            }
        }

        if (user?.token) {
            fetchBodyParts();
        }

        return () => {
            cancelled = true;
        };
    }, [trainingSessions, calendars, user]);

    async function handleStopSeries(session, removeFutureUncompleted) {
        const message = removeFutureUncompleted
            ? "Stop this recurring series and remove all future incomplete sessions? Completed sessions and their workout logs will be kept."
            : "Stop this recurring series? All existing sessions will be kept.";

        const confirmed = window.confirm(message);

        if (!confirmed) {
            return;
        }

        setStoppingSeriesId(session.seriesId);
        setSeriesError("");

        try {
            await stopTrainingSessionSeries(
                session.seriesId,
                removeFutureUncompleted,
                user.token
            );

            onSessionsUpdated();
        } catch (error) {
            setSeriesError(error.message);
        } finally {
            setStoppingSeriesId(null);
        }
    }

    return (
        <div className={styles.trainingSessionList}>
            <h2>Your training sessions</h2>

            {filteredSessions.length === 0 ? (
                <p>No training sessions found yet.</p>
            ) : (
                filteredSessions.map((session) => {
                    const bodyParts =
                        programBodyParts[session.trainingProgramId] || [];

                    return (
                        <article
                            key={session.id}
                            className={styles.trainingSessionCard}
                        >
                            <h3>{session.date}</h3>

                            <p>
                                Time: {formatTime(session.startTime)} - {formatTime(session.endTime)}
                            </p>

                            {bodyParts.length > 0 && (
                                <div className={styles.trainingSessionBodyParts}>
                                    {bodyParts.map((bodyPart) => (
                                        <span
                                            key={bodyPart.id}
                                            className={styles.trainingSessionBodyPart}
                                            style={{
                                                "--body-part-color": bodyPart.color
                                            }}
                                        >
                                            {bodyPart.name}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {loadingBodyParts && bodyParts.length === 0 && (
                                <p>Loading body parts...</p>
                            )}

                            {bodyPartError && (
                                <p className={styles.bodyPartError}>
                                    Could not load body parts: {bodyPartError}
                                </p>
                            )}

                            {session.notes && (
                                <p>Notes: {session.notes}</p>
                            )}

                            <p>
                                Status: {session.completed ? "Completed" : "Incomplete"}
                            </p>

                            <div className={styles.trainingSessionActions}>
                                <button
                                    type="button"
                                    className={styles.startWorkoutButton}
                                    onClick={() => onStartWorkout(session)}
                                >
                                    Start workout
                                </button>

                                <button
                                    type="button"
                                    className={styles.completeButton}
                                    onClick={() => onToggleComplete(session)}
                                >
                                    {session.completed
                                        ? "Mark as incomplete"
                                        : "Mark as complete"}
                                </button>

                                <button
                                    type="button"
                                    className={styles.editButton}
                                    onClick={() => onEdit(session)}
                                >
                                    Edit session
                                </button>

                                <button
                                    type="button"
                                    className={styles.deleteButton}
                                    onClick={() => onDelete(session)}
                                >
                                    Delete session
                                </button>

                                {session.seriesId != null && (
                                    <>
                                        <button
                                            type="button"
                                            className={styles.deleteButton}
                                            onClick={() =>
                                                handleStopSeries(session, false)
                                            }
                                            disabled={stoppingSeriesId === session.seriesId}
                                        >
                                            {stoppingSeriesId === session.seriesId
                                                ? "Stopping..."
                                                : "Stop series"}
                                        </button>

                                        <button
                                            type="button"
                                            className={styles.deleteButton}
                                            onClick={() =>
                                                handleStopSeries(session, true)
                                            }
                                            disabled={stoppingSeriesId === session.seriesId}
                                        >
                                            {stoppingSeriesId === session.seriesId
                                                ? "Stopping..."
                                                : "Stop and remove future incomplete"}
                                        </button>
                                    </>
                                )}
                            </div>

                            {seriesError && (
                                <p className={styles.bodyPartError} role="alert">
                                    Could not stop recurring series: {seriesError}
                                </p>
                            )}
                        </article>
                    );
                })
            )}
        </div>
    );
}

export default TrainingSessionList;
