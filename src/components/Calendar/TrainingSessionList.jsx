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
    onDelete
}) {
    const calendarIds = calendars.map((calendar) => calendar.id);

    const filteredSessions = trainingSessions.filter(
        (session) => calendarIds.includes(session.calendarId)
    );

    return (
        <div>
            <h2>Your training sessions</h2>

            {filteredSessions.length === 0 ? (
                <p>No training sessions found yet.</p>
            ) : (
                filteredSessions.map((session) => (
                    <div key={session.id}>
                        <h3>{session.date}</h3>

                        <p>
                            Time: {formatTime(session.startTime)} - {formatTime(session.endTime)}
                        </p>

                        {session.notes && (
                            <p>Notes: {session.notes}</p>
                        )}

                        <p>
                            Status: {session.completed ? "Completed" : "Not completed"}
                        </p>

                        <button onClick={() => onEdit(session)}>
                            Edit session
                        </button>

                        <button onClick={() => onDelete(session)}>
                            Delete session
                        </button>
                    </div>
                ))
            )}
        </div>
    );
}

export default TrainingSessionList;
