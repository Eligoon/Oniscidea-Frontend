import { useState, useEffect } from "react";

import TrainingSessionList from "./TrainingSessionList.jsx";
import TrainingSessionForm from "./TrainingSessionForm.jsx";
import Workout from "../Workout/Workout.jsx";

import {
    createCalendar,
    deleteCalendar
} from "../../api/calendarApi.js";

import {
    getTrainingPrograms
} from "../../api/trainingProgramApi.js";

import {
    deleteTrainingSession,
    updateTrainingSession
} from "../../api/trainingSessionApi.js";

import "./Calendar.css";

// Convert a date from the backend into YYYY-MM-DD format
function formatDate(date) {
    if (Array.isArray(date)) {
        const [year, month, day] = date;

        return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }

    return typeof date === "string" ? date.substring(0, 10) : "";
}

// Format a JavaScript date as YYYY-MM-DD using local date values
function toDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getTrainingSessionRange(displayedMonth) {
    const today = new Date();

    const isCurrentOrPastMonth =
        displayedMonth.getFullYear() < today.getFullYear() ||
        (
            displayedMonth.getFullYear() === today.getFullYear() &&
            displayedMonth.getMonth() <= today.getMonth()
        );

    const startDate = isCurrentOrPastMonth
        ? new Date(
            displayedMonth.getFullYear(),
            displayedMonth.getMonth(),
            1
        )
        : today;

    const lastDayOfTargetMonth = new Date(
        today.getFullYear(),
        today.getMonth() + 3,
        0
    ).getDate();

    const endDate = new Date(
        today.getFullYear(),
        today.getMonth() + 2,
        Math.min(today.getDate(), lastDayOfTargetMonth)
    );

    return {
        from: toDateString(startDate),
        to: toDateString(endDate)
    };
}

// Create the days shown in the monthly calendar
function getCalendarDays(year, month) {
    const firstDay = new Date(year, month, 1);

    // Convert Sunday-first numbering to Monday-first numbering
    const startingDay = (firstDay.getDay() + 6) % 7;

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    // Add empty spaces before the first day of the month
    for (let i = 0; i < startingDay; i++) {
        days.push(null);
    }

    // Add every day in the month
    for (let day = 1; day <= daysInMonth; day++) {
        days.push(day);
    }

    // Add empty spaces after the last day to complete the final week
    while (days.length % 7 !== 0) {
        days.push(null);
    }

    return days;
}

function Calendar({
    trainingSessions,
    setTrainingSessions,
    fetchTrainingSessionsForRange,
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

    const [showCreateCalendar, setShowCreateCalendar] = useState(false);
    const [showManageCalendars, setShowManageCalendars] = useState(false);
    const [showSessionForm, setShowSessionForm] = useState(false);

    const [trainingPrograms, setTrainingPrograms] = useState([]);
    const [loadingPrograms, setLoadingPrograms] = useState(false);
    const [programError, setProgramError] = useState("");

    const [editingSession, setEditingSession] = useState(null);

    // Currently selected workout session
    const [activeWorkout, setActiveWorkout] = useState(null);

    const [selectedCalendarId, setSelectedCalendarId] = useState(null);

    const [displayedMonth, setDisplayedMonth] = useState(() => {
        const today = new Date();

        return new Date(today.getFullYear(), today.getMonth(), 1);
    });

    const [selectedDate, setSelectedDate] = useState(() =>
        toDateString(new Date())
    );

    // Fetch training sessions from today through the following two months
    useEffect(() => {
        const { from, to } = getTrainingSessionRange(displayedMonth);

        fetchTrainingSessionsForRange(from, to);
    }, [fetchTrainingSessionsForRange, displayedMonth]);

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

    // Use the manually selected calendar, or default to the first available calendar
    const selectedCalendar = filteredCalendars.find(
        (calendar) =>
            String(calendar.id) === String(selectedCalendarId)
    ) || filteredCalendars[0] || null;

    // Only show sessions belonging to the selected calendar
    const selectedCalendarSessions = selectedCalendar
        ? trainingSessions.filter(
            (session) =>
                String(session.calendarId) === String(selectedCalendar.id)
        )
        : [];

    // Only show sessions belonging to the selected date
    const selectedDateSessions = selectedCalendarSessions.filter(
        (session) => formatDate(session.date) === selectedDate
    );

    // Generate the days for the currently displayed month
    const calendarDays = getCalendarDays(
        displayedMonth.getFullYear(),
        displayedMonth.getMonth()
    );

    // Get today's date
    const today = toDateString(new Date());

    // Find the dates that contain training sessions
    const sessionDates = selectedCalendarSessions.map(
        (session) => formatDate(session.date)
    );

    // Create a new calendar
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

            setSelectedCalendarId(String(newCalendar.id));
            setCalendarName("");
            setShowCreateCalendar(false);
        } catch (error) {
            setCalendarActionError(error.message);
        } finally {
            setCalendarLoading(false);
        }
    }

    // Delete a calendar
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
                setShowSessionForm(false);
            }

            if (String(selectedCalendarId) === String(calendar.id)) {
                const remainingCalendars = filteredCalendars.filter(
                    (item) => item.id !== calendar.id
                );

                setSelectedCalendarId(
                    remainingCalendars.length > 0
                        ? String(remainingCalendars[0].id)
                        : null
                );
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
        setShowSessionForm(true);
    }

    // Cancel editing or creating
    function handleCancelEdit() {
        setEditingSession(null);
        setShowSessionForm(false);
    }

    // Refresh training sessions from today through the following two months
    function handleRefreshTrainingSessions() {
        const { from, to } = getTrainingSessionRange(displayedMonth);

        fetchTrainingSessionsForRange(from, to);
    }

    // Open the form to create a new training session
    function handleCreateSession() {
        setEditingSession(null);
        setShowSessionForm(true);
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
                setShowSessionForm(false);
            }
        } catch (error) {
            setCalendarActionError(error.message);
        }
    }

    // Toggle a training session between completed and incomplete
    async function handleToggleComplete(session) {
        setCalendarActionError("");

        const updatedSessionData = {
            calendarId: session.calendarId,
            trainingProgramId: session.trainingProgramId,
            date: Array.isArray(session.date)
                ? `${session.date[0]}-${String(session.date[1]).padStart(2, "0")}-${String(session.date[2]).padStart(2, "0")}`
                : session.date,
            startTime: Array.isArray(session.startTime)
                ? `${String(session.startTime[0]).padStart(2, "0")}:${String(session.startTime[1]).padStart(2, "0")}`
                : session.startTime,
            endTime: Array.isArray(session.endTime)
                ? `${String(session.endTime[0]).padStart(2, "0")}:${String(session.endTime[1]).padStart(2, "0")}`
                : session.endTime,
            completed: !session.completed,
            notes: session.notes || ""
        };

        try {
            const updatedSession = await updateTrainingSession(
                session.id,
                updatedSessionData,
                user.token
            );

            setTrainingSessions((previousSessions) =>
                previousSessions.map((item) =>
                    item.id === updatedSession.id
                        ? updatedSession
                        : item
                )
            );
        } catch (error) {
            setCalendarActionError(error.message);
        }
    }

    // Move to the previous month
    function handlePreviousMonth() {
        const newMonth = new Date(
            displayedMonth.getFullYear(),
            displayedMonth.getMonth() - 1,
            1
        );

        setDisplayedMonth(newMonth);
        setSelectedDate(toDateString(newMonth));
    }

    // Move to the next month
    function handleNextMonth() {
        const newMonth = new Date(
            displayedMonth.getFullYear(),
            displayedMonth.getMonth() + 1,
            1
        );

        setDisplayedMonth(newMonth);
        setSelectedDate(toDateString(newMonth));
    }

    // Update the calendar when a workout is finished
    function handleSessionUpdated(updatedSession) {
        setTrainingSessions((previousSessions) =>
            previousSessions.map((item) =>
                item.id === updatedSession.id
                    ? updatedSession
                    : item
            )
        );
    }

    return (
        <div className="calendar-page">
            <header className="calendar-header">
                <h1>Training Calendar</h1>

                <p>
                    Active profile: <strong>{activeProfile.name}</strong>
                </p>
            </header>

            {calendarActionError && (
                <p className="calendar-error" role="alert">
                    Error: {calendarActionError}
                </p>
            )}

            <section className="calendar-management-section">
                <div className="calendar-management-heading">
                    <div>
                        <h2>My calendars</h2>
                        <p>Select which calendar you want to view.</p>
                    </div>

                    <div className="calendar-management-actions">
                        <button
                            type="button"
                            className="calendar-create-button"
                            onClick={() =>
                                setShowCreateCalendar((current) => !current)
                            }
                        >
                            {showCreateCalendar
                                ? "Cancel"
                                : "+ Create calendar"}
                        </button>

                        <button
                            type="button"
                            className="calendar-manage-button"
                            onClick={() =>
                                setShowManageCalendars((current) => !current)
                            }
                        >
                            {showManageCalendars
                                ? "Done"
                                : "Manage calendars"}
                        </button>
                    </div>
                </div>

                {showCreateCalendar && (
                    <form
                        className="calendar-create-form"
                        onSubmit={handleCreateCalendar}
                    >
                        <div className="calendar-form-field">
                            <label htmlFor="calendarName">
                                Calendar name
                            </label>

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
                                : "Save calendar"}
                        </button>
                    </form>
                )}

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
                            {filteredCalendars.map((calendar) => {
                                const isSelected =
                                    String(calendar.id) ===
                                    String(selectedCalendar?.id);

                                return (
                                    <article
                                        className={`calendar-card ${isSelected ? "active" : ""}`}
                                        key={calendar.id}
                                    >
                                        <button
                                            type="button"
                                            className="calendar-select-button"
                                            onClick={() => {
                                                setSelectedCalendarId(
                                                    String(calendar.id)
                                                );
                                                setEditingSession(null);
                                                setShowSessionForm(false);
                                            }}
                                            aria-pressed={isSelected}
                                        >
                                            <span>{calendar.name}</span>

                                            {isSelected && (
                                                <span className="calendar-selected-label">
                                                    Selected
                                                </span>
                                            )}
                                        </button>

                                        {showManageCalendars && (
                                            <button
                                                className="calendar-delete-button"
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteCalendar(calendar)
                                                }
                                                disabled={calendarLoading}
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )
                )}
            </section>

            {filteredCalendars.length > 0 && (
                <>
                    <section className="monthly-calendar-section">
                        <div className="calendar-month-navigation">
                            <button
                                type="button"
                                className="calendar-month-button"
                                onClick={handlePreviousMonth}
                                aria-label="Previous month"
                            >
                                Previous
                            </button>

                            <h2>
                                {displayedMonth.toLocaleDateString("en-GB", {
                                    month: "long",
                                    year: "numeric"
                                })}
                            </h2>

                            <button
                                type="button"
                                className="calendar-month-button"
                                onClick={handleNextMonth}
                                aria-label="Next month"
                            >
                                Next
                            </button>
                        </div>

                        <div className="calendar-weekdays">
                            {[
                                { full: "Monday", short: "Mon" },
                                { full: "Tuesday", short: "Tue" },
                                { full: "Wednesday", short: "Wed" },
                                { full: "Thursday", short: "Thu" },
                                { full: "Friday", short: "Fri" },
                                { full: "Saturday", short: "Sat" },
                                { full: "Sunday", short: "Sun" }
                            ].map((weekday) => (
                                <div key={weekday.full} className="calendar-weekday">
                                    <span className="weekday-full">{weekday.full}</span>
                                    <span className="weekday-short">{weekday.short}</span>
                                </div>
                            ))}
                        </div>

                        <div className="calendar-grid">
                            {calendarDays.map((day, index) => {
                                if (day === null) {
                                    return (
                                        <div
                                            key={`empty-${index}`}
                                            className="calendar-day calendar-day-empty"
                                        />
                                    );
                                }

                                const date = toDateString(
                                    new Date(
                                        displayedMonth.getFullYear(),
                                        displayedMonth.getMonth(),
                                        day
                                    )
                                );

                                const isSelected = date === selectedDate;
                                const isToday = date === today;
                                const hasSessions = sessionDates.includes(date);

                                return (
                                    <button
                                        key={date}
                                        type="button"
                                        className={`calendar-day
                                            ${isSelected ? "selected" : ""}
                                            ${isToday ? "today" : ""}
                                            ${hasSessions ? "has-sessions" : ""}
                                        `}
                                        onClick={() => {
                                            setSelectedDate(date);
                                            setEditingSession(null);
                                            setShowSessionForm(false);
                                        }}
                                    >
                                        <span className="calendar-day-number">
                                            {day}
                                        </span>

                                        {hasSessions && (
                                            <span className="calendar-session-indicator">
                                                Sessions
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </section>

                    <section className="calendar-sessions-section">
                        <div className="calendar-sessions-heading">
                            <div>
                                <h2>
                                    Sessions for{" "}
                                    {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                                        "en-GB",
                                        {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric"
                                        }
                                    )}
                                </h2>

                                {selectedCalendar && (
                                    <p>
                                        Calendar: <strong>{selectedCalendar.name}</strong>
                                    </p>
                                )}
                            </div>

                            <button
                                type="button"
                                className="calendar-create-button"
                                onClick={handleCreateSession}
                                disabled={!selectedCalendar}
                            >
                                + Create session
                            </button>
                        </div>

                        {loadingSessions && (
                            <p>Loading training sessions...</p>
                        )}

                        {sessionError && (
                            <p className="calendar-error">
                                Error loading training sessions: {sessionError}
                            </p>
                        )}

                        {!loadingSessions && !sessionError && (
                            selectedDateSessions.length === 0 ? (
                                <p className="calendar-empty-message">
                                    No training sessions scheduled for this day.
                                </p>
                            ) : (
                                <TrainingSessionList
                                    trainingSessions={selectedDateSessions}
                                    calendars={selectedCalendar ? [selectedCalendar] : []}
                                    onEdit={handleEditSession}
                                    onDelete={handleDeleteSession}
                                    onToggleComplete={handleToggleComplete}
                                    onStartWorkout={(session) => setActiveWorkout(session)}
                                    onSessionsUpdated={handleRefreshTrainingSessions}
                                    user={user}
                                />
                            )
                        )}
                    </section>

                </>
            )}

            {showSessionForm && (
                <section className="calendar-session-form-section">
                    <div className="calendar-form-heading">
                        <h2>
                            {editingSession
                                ? "Edit training session"
                                : "Create a training session"}
                        </h2>

                        <button
                            type="button"
                            className="calendar-manage-button"
                            onClick={handleCancelEdit}
                        >
                            Close
                        </button>
                    </div>

                    <TrainingSessionForm
                        key={
                            editingSession
                                ? `edit-${editingSession.id}`
                                : `new-${selectedCalendar?.id}-${selectedDate}`
                        }
                        calendars={filteredCalendars}
                        trainingPrograms={trainingPrograms}
                        user={user}
                        setTrainingSessions={setTrainingSessions}
                        loadingPrograms={loadingPrograms}
                        programError={programError}
                        editingSession={editingSession}
                        initialCalendarId={selectedCalendar?.id}
                        initialDate={selectedDate}
                        onCancelEdit={handleCancelEdit}
                        onSessionsUpdated={handleRefreshTrainingSessions}
                    />
                </section>
            )}

            {activeWorkout && (
                <Workout
                    session={activeWorkout}
                    user={user}
                    onClose={() => setActiveWorkout(null)}
                    onSessionUpdated={handleSessionUpdated}
                />
            )}
        </div>
    );
}

export default Calendar;
