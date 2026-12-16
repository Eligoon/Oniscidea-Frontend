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
    onCancelEdit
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

        const sessionData = {
            calendarId: Number(calendarId),
            trainingProgramId: Number(trainingProgramId),
            date,
            startTime,
            endTime,
            completed: editingSession ? editingSession.completed : false,
            notes: notes.trim()
        };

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

                setTrainingProgramId("");
                setStartTime("");
                setEndTime("");
                setNotes("");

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
