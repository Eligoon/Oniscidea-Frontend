import { useState, useEffect } from "react";

import TrainingSessionList from "./TrainingSessionList.jsx";
import TrainingSessionForm from "./TrainingSessionForm.jsx";

import {
    createCalendar,
    deleteCalendar
} from "../../api/calendarApi.js";

import {
    getTrainingPrograms
} from "../../api/trainingProgramApi.js";

import {
    deleteTrainingSession
} from "../../api/trainingSessionApi.js";

import "./Calendar.css";

function Calendar({
    trainingSessions,
    setTrainingSessions,
    calendars,
    setCalendars,
    activeProfile,
    user,
    loadingSessions,
    sessionError,
    loadingCalendars,
    calendarError
}) {
    const [calendarName, setCalendarName] = useState("");
    const [calendarLoading, setCalendarLoading] = useState(false);
    const [calendarActionError, setCalendarActionError] = useState("");

    const [trainingPrograms, setTrainingPrograms] = useState([]);
    const [loadingPrograms, setLoadingPrograms] = useState(false);
    const [programError, setProgramError] = useState("");

    const [editingSession, setEditingSession] = useState(null);

    // Fetch training programs for the active profile
    useEffect(() => {
        let cancelled = false;

        async function fetchPrograms() {
            try {
                setLoadingPrograms(true);
                setProgramError("");

                const programs = await getTrainingPrograms(user.token);

                if (!cancelled) {
                    setTrainingPrograms(
                        programs.filter(
                            (program) =>
                                program.profileId === activeProfile.id
                        )
                    );
                }
            } catch (error) {
                if (!cancelled && error.message !== "SESSION_EXPIRED") {
                    setProgramError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setLoadingPrograms(false);
                }
            }
        }

        if (user && activeProfile) {
            fetchPrograms();
        }

        return () => {
            cancelled = true;
        };
    }, [user, activeProfile]);

    if (!activeProfile) {
        return (
            <div className="calendar-page">
                <h1>Training Calendar</h1>
                <p>Please create or select a profile first.</p>
            </div>
        );
    }

    const filteredCalendars = calendars.filter(
        (calendar) => calendar.profileId === activeProfile.id
    );

    async function handleCreateCalendar(event) {
        event.preventDefault();

        if (!calendarName.trim()) {
            setCalendarActionError("Please enter a calendar name.");
            return;
        }

        setCalendarLoading(true);
        setCalendarActionError("");

        try {
            const newCalendar = await createCalendar(
                calendarName.trim(),
                activeProfile.id,
                user.token
            );

            setCalendars((previousCalendars) => [
                ...previousCalendars,
                newCalendar
            ]);

            setCalendarName("");
        } catch (error) {
            setCalendarActionError(error.message);
        } finally {
            setCalendarLoading(false);
        }
    }

    async function handleDeleteCalendar(calendar) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${calendar.name}"?\n\n` +
            "All training sessions belonging to this calendar will also be permanently deleted."
        );

        if (!confirmed) {
            return;
        }

        setCalendarLoading(true);
        setCalendarActionError("");

        try {
            await deleteCalendar(calendar.id, user.token);

            setCalendars((previousCalendars) =>
                previousCalendars.filter(
                    (item) => item.id !== calendar.id
                )
            );

            setTrainingSessions((previousSessions) =>
                previousSessions.filter(
                    (session) => session.calendarId !== calendar.id
                )
            );

            if (
                editingSession &&
                editingSession.calendarId === calendar.id
            ) {
                setEditingSession(null);
            }
        } catch (error) {
            setCalendarActionError(error.message);
        } finally {
            setCalendarLoading(false);
        }
    }

    // Select a session for editing
    function handleEditSession(session) {
        setEditingSession(session);
    }

    // Cancel editing
    function handleCancelEdit() {
        setEditingSession(null);
    }

    // Delete a training session
    async function handleDeleteSession(session) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this training session?"
        );

        if (!confirmed) {
            return;
        }

        setCalendarActionError("");

        try {
            await deleteTrainingSession(session.id, user.token);

            setTrainingSessions((previousSessions) =>
                previousSessions.filter(
                    (item) => item.id !== session.id
                )
            );

            if (editingSession?.id === session.id) {
                setEditingSession(null);
            }
        } catch (error) {
            setCalendarActionError(error.message);
        }
    }

    return (
        <div className="calendar-page">
            <header className="calendar-header">
                <h1>Training Calendar</h1>
                <p>
                    Active profile: <strong>{activeProfile.name}</strong>
                </p>
            </header>

            <section className="calendar-create-section">
                <h2>Create a calendar</h2>

                <form
                    className="calendar-create-form"
                    onSubmit={handleCreateCalendar}
                >
                    <div className="calendar-form-field">
                        <label htmlFor="calendarName">Calendar name</label>

                        <input
                            id="calendarName"
                            type="text"
                            value={calendarName}
                            onChange={(event) =>
                                setCalendarName(event.target.value)
                            }
                            placeholder="Enter calendar name"
                        />
                    </div>

                    <button
                        className="calendar-create-button"
                        type="submit"
                        disabled={calendarLoading}
                    >
                        {calendarLoading
                            ? "Please wait..."
                            : "Create calendar"}
                    </button>
                </form>
            </section>

            {calendarActionError && (
                <p className="calendar-error" role="alert">
                    Error: {calendarActionError}
                </p>
            )}

            <section className="calendar-list-section">
                <h2>Your calendars</h2>

                {loadingCalendars && (
                    <p>Loading your calendars...</p>
                )}

                {calendarError && (
                    <p className="calendar-error">
                        Error loading calendars: {calendarError}
                    </p>
                )}

                {!loadingCalendars && !calendarError && (
                    filteredCalendars.length === 0 ? (
                        <p className="calendar-empty-message">
                            No calendars found for this profile yet.
                        </p>
                    ) : (
                        <div className="calendar-list">
                            {filteredCalendars.map((calendar) => (
                                <article
                                    className="calendar-card"
                                    key={calendar.id}
                                >
                                    <h3>{calendar.name}</h3>

                                    <button
                                        className="calendar-delete-button"
                                        onClick={() =>
                                            handleDeleteCalendar(calendar)
                                        }
                                        disabled={calendarLoading}
                                    >
                                        Delete calendar
                                    </button>
                                </article>
                            ))}
                        </div>
                    )
                )}
            </section>

            <section className="calendar-sessions-section">
                <h2>Your training sessions</h2>

                {loadingSessions && (
                    <p>Loading training sessions...</p>
                )}

                {sessionError && (
                    <p className="calendar-error">
                        Error loading training sessions: {sessionError}
                    </p>
                )}

                {!loadingSessions && !sessionError && (
                    <TrainingSessionList
                        trainingSessions={trainingSessions}
                        calendars={filteredCalendars}
                        onEdit={handleEditSession}
                        onDelete={handleDeleteSession}
                    />
                )}
            </section>

            <section className="calendar-session-form-section">
                <TrainingSessionForm
                    key={editingSession ? editingSession.id : "new"}
                    calendars={filteredCalendars}
                    trainingPrograms={trainingPrograms}
                    user={user}
                    setTrainingSessions={setTrainingSessions}
                    loadingPrograms={loadingPrograms}
                    programError={programError}
                    editingSession={editingSession}
                    onCancelEdit={handleCancelEdit}
                />
            </section>
        </div>
    );
}

export default Calendar;
