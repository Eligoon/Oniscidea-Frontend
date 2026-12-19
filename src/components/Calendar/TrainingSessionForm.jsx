import { useState } from "react";

import {
    createTrainingSession,
    updateTrainingSession
} from "../../api/trainingSessionApi.js";

import styles from "./TrainingSessionForm.module.css";

function formatDate(date) {
    if (Array.isArray(date)) {
        const [year, month, day] = date;

        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    return date || "";
}

function formatTime(time) {
    if (Array.isArray(time)) {
        const [hours, minutes] = time;

        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    }

    return typeof time === "string" ? time.substring(0, 5) : "";
}

function TrainingSessionForm({
    calendars,
    trainingPrograms,
    user,
    setTrainingSessions,
    loadingPrograms,
    programError,
    editingSession,
    initialCalendarId,
    initialDate,
    onCancelEdit,
    onSessionsUpdated
}) {
    const [calendarId, setCalendarId] = useState(
        () => editingSession
            ? String(editingSession.calendarId)
            : initialCalendarId
                ? String(initialCalendarId)
                : ""
    );

    const [trainingProgramId, setTrainingProgramId] = useState(
        () => editingSession ? String(editingSession.trainingProgramId) : ""
    );

    const [date, setDate] = useState(
        () => editingSession
            ? formatDate(editingSession.date)
            : initialDate || ""
    );

    const [startTime, setStartTime] = useState(
        () => editingSession ? formatTime(editingSession.startTime) : ""
    );

    const [endTime, setEndTime] = useState(
        () => editingSession ? formatTime(editingSession.endTime) : ""
    );

    const [notes, setNotes] = useState(
        () => editingSession ? editingSession.notes || "" : ""
    );

    const [repeatWeekly, setRepeatWeekly] = useState(false);
    const [recurrenceEndDate, setRecurrenceEndDate] = useState("");
    const [editScope, setEditScope] = useState("THIS");

    const isRecurringSession = editingSession?.seriesId != null;

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setSuccess("");

        if (!calendarId || !trainingProgramId || !date || !startTime || !endTime) {
            setError("Please fill in all required fields.");
            return;
        }

        if (endTime <= startTime) {
            setError("End time must be later than start time.");
            return;
        }

        if (repeatWeekly && recurrenceEndDate && recurrenceEndDate < date) {
            setError("Recurrence end date cannot be before the first training date.");
            return;
        }

        const sessionData = {
            calendarId: Number(calendarId),
            trainingProgramId: Number(trainingProgramId),
            date,
            startTime,
            endTime,
            completed: editingSession ? editingSession.completed : false,
            notes: notes.trim()
        };

        if (editingSession && isRecurringSession) {
            sessionData.editScope = editScope;
        }

        if (!editingSession) {
            sessionData.repeatWeekly = repeatWeekly;
            sessionData.recurrenceEndDate = repeatWeekly
                ? recurrenceEndDate || null
                : null;
        }

        setLoading(true);

        try {
            if (editingSession) {
                const updatedSession = await updateTrainingSession(
                    editingSession.id,
                    sessionData,
                    user.token
                );

                setTrainingSessions((previousSessions) =>
                    previousSessions.map((session) =>
                        session.id === updatedSession.id
                            ? updatedSession
                            : session
                    )
                );

                onSessionsUpdated();
                setSuccess("Training session updated successfully!");
                onCancelEdit();
            } else {
                const newSession = await createTrainingSession(
                    sessionData,
                    user.token
                );

                setTrainingSessions((previousSessions) => [
                    ...previousSessions,
                    newSession
                ]);

                onSessionsUpdated();

                setTrainingProgramId("");
                setStartTime("");
                setEndTime("");
                setNotes("");
                setRepeatWeekly(false);
                setRecurrenceEndDate("");

                setSuccess("Training session created successfully!");
            }
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={styles.trainingSessionForm}>
            {loadingPrograms && (
                <p className={styles.trainingFormInfo}>
                    Loading training programs...
                </p>
            )}

            {programError && (
                <p className={styles.trainingFormError} role="alert">
                    Error loading training programs: {programError}
                </p>
            )}

            <form onSubmit={handleSubmit}>
                <div className={styles.calendarFormField}>
                    <label htmlFor="calendarId">Calendar</label>

                    <select
                        id="calendarId"
                        value={calendarId}
                        onChange={(event) => setCalendarId(event.target.value)}
                    >
                        <option value="">Select a calendar</option>

                        {calendars.map((calendar) => (
                            <option key={calendar.id} value={calendar.id}>
                                {calendar.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.calendarFormField}>
                    <label htmlFor="trainingProgramId">Training program</label>

                    <select
                        id="trainingProgramId"
                        value={trainingProgramId}
                        onChange={(event) =>
                            setTrainingProgramId(event.target.value)
                        }
                    >
                        <option value="">Select a training program</option>

                        {trainingPrograms.map((program) => (
                            <option key={program.id} value={program.id}>
                                {program.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.calendarFormField}>
                    <label htmlFor="date">Date</label>

                    <input
                        id="date"
                        type="date"
                        value={date}
                        onChange={(event) => setDate(event.target.value)}
                    />
                </div>

                <div className={styles.calendarFormField}>
                    <label htmlFor="startTime">Start time</label>

                    <input
                        id="startTime"
                        type="time"
                        value={startTime}
                        onChange={(event) => setStartTime(event.target.value)}
                    />
                </div>

                <div className={styles.calendarFormField}>
                    <label htmlFor="endTime">End time</label>

                    <input
                        id="endTime"
                        type="time"
                        value={endTime}
                        onChange={(event) => setEndTime(event.target.value)}
                    />
                </div>

                <div className={styles.calendarFormField}>
                    <label htmlFor="notes">Notes</label>

                    <textarea
                        id="notes"
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        placeholder="Describe your training session"
                    />
                </div>

                {!editingSession && (
                    <>
                        <div className={styles.calendarFormField}>
                            <label className={styles.repeatWeeklyLabel}>
                                <input
                                    className={styles.repeatWeeklyCheckbox}
                                    type="checkbox"
                                    checked={repeatWeekly}
                                    onChange={(event) =>
                                        setRepeatWeekly(event.target.checked)
                                    }
                                />
                                Repeat weekly
                            </label>
                        </div>

                        {repeatWeekly && (
                            <div className={styles.calendarFormField}>
                                <label htmlFor="recurrenceEndDate">
                                    Repeat until (optional)
                                </label>

                                <input
                                    id="recurrenceEndDate"
                                    type="date"
                                    min={date}
                                    value={recurrenceEndDate}
                                    onChange={(event) =>
                                        setRecurrenceEndDate(event.target.value)
                                    }
                                />

                                <p className={styles.trainingFormInfo}>
                                    Leave empty to repeat indefinitely.
                                </p>
                            </div>
                        )}
                    </>
                )}

                {editingSession && isRecurringSession && (
                    <div className={styles.calendarFormField}>
                        <label htmlFor="editScope">Edit recurring sessions</label>

                        <select
                            id="editScope"
                            value={editScope}
                            onChange={(event) =>
                                setEditScope(event.target.value)
                            }
                        >
                            <option value="THIS">This session only</option>

                            {!editingSession.completed && (
                                <option value="THIS_AND_FUTURE">
                                    This and future sessions
                                </option>
                            )}
                        </select>
                    </div>
                )}

                {error && (
                    <p className={styles.trainingFormError} role="alert">
                        Error: {error}
                    </p>
                )}

                {success && (
                    <p className={styles.trainingFormSuccess} role="status">
                        {success}
                    </p>
                )}

                <div className={styles.trainingFormActions}>
                    <button
                        className="calendar-create-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Saving..."
                            : editingSession
                                ? "Save changes"
                                : "Save training session"}
                    </button>

                    {editingSession && (
                        <button
                            className="calendar-manage-button"
                            type="button"
                            onClick={onCancelEdit}
                            disabled={loading}
                        >
                            Cancel editing
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}

export default TrainingSessionForm;
