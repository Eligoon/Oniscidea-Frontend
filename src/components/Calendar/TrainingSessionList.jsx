function TrainingSessionList({ trainingSessions, activeProfile }) {

    const filteredSessions = trainingSessions.filter(
        (session) => session.profileId === activeProfile.id
    );

    return (
        <div>
            <h2>Your training sessions</h2>

            {filteredSessions.map((session) => (
                <div key={session.id}>
                    <h3>{session.name}</h3>

                    <p>Date: {session.date}</p>

                    <p>
                        Time: {session.startTime} - {session.endTime}
                    </p>

                    <button>Edit session</button>
                    <button>Delete session</button>
                </div>
            ))}
        </div>
    );
}

export default TrainingSessionList;