import logo from "../../assets/Oniscidea logo.svg";
import "./Home.css";

function formatDate(date) {
    if (Array.isArray(date)) {
        const [year, month, day] = date;

        return new Date(year, month - 1, day);
    }

    return new Date(`${date.substring(0, 10)}T12:00:00`);
}

function Home({
    activeProfile,
    calendars,
    trainingSessions
}) {
    const profileCalendars = activeProfile
        ? calendars.filter(
            (calendar) =>
                String(calendar.profileId) === String(activeProfile.id)
        )
        : [];

    const calendarIds = profileCalendars.map(
        (calendar) => String(calendar.id)
    );

    const profileSessions = trainingSessions.filter(
        (session) =>
            calendarIds.includes(String(session.calendarId))
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcomingSessions = profileSessions
        .filter((session) => {
            const sessionDate = formatDate(session.date);
            sessionDate.setHours(0, 0, 0, 0);

            return !session.completed && sessionDate >= today;
        })
        .sort(
            (a, b) =>
                formatDate(a.date) - formatDate(b.date)
        );

    const completedSessions = profileSessions.filter(
        (session) => session.completed
    );

    return (
        <main className="home-page">
            <section className="home-hero">
                <img
                    src={logo}
                    alt="Oniscidea logo"
                    className="home-logo"
                />

                <h1>Welcome to Oniscidea!</h1>

                <p className="home-intro">
                    Manage your training, profiles and notes
                    all in one place.
                </p>
            </section>

            <section className="home-dashboard">
                <div className="dashboard-header">
                    <div>
                        <h2>Your dashboard</h2>

                        {activeProfile && (
                            <p>
                                Overview for{" "}
                                <strong>{activeProfile.name}</strong>
                            </p>
                        )}
                    </div>
                </div>

                {activeProfile ? (
                    <>
                        <div className="dashboard-stats">
                            <article className="dashboard-stat">
                                <span className="dashboard-stat-label">
                                    Calendars
                                </span>
                                <strong>{profileCalendars.length}</strong>
                            </article>

                            <article className="dashboard-stat">
                                <span className="dashboard-stat-label">
                                    Upcoming sessions
                                </span>
                                <strong>{upcomingSessions.length}</strong>
                            </article>

                            <article className="dashboard-stat">
                                <span className="dashboard-stat-label">
                                    Completed sessions
                                </span>
                                <strong>{completedSessions.length}</strong>
                            </article>
                        </div>

                        <div className="dashboard-upcoming">
                            <h3>Upcoming training</h3>

                            {upcomingSessions.length === 0 ? (
                                <p className="dashboard-empty">
                                    No upcoming training sessions.
                                </p>
                            ) : (
                                <ul className="upcoming-list">
                                    {upcomingSessions.slice(0, 5).map((session) => {
                                        const calendar = profileCalendars.find(
                                            (item) =>
                                                String(item.id) ===
                                                String(session.calendarId)
                                        );

                                        return (
                                            <li
                                                key={session.id}
                                                className="upcoming-item"
                                            >
                                                <div className="upcoming-date">
                                                    {formatDate(session.date).toLocaleDateString(
                                                        "en-GB",
                                                        {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric"
                                                        }
                                                    )}
                                                </div>

                                                <div className="upcoming-details">
                                                    <strong>
                                                        {session.trainingProgramName ||
                                                            "Training session"}
                                                    </strong>

                                                    {calendar && (
                                                        <span>
                                                            {calendar.name}
                                                        </span>
                                                    )}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </>
                ) : (
                    <p className="dashboard-empty">
                        Select a profile to see your training dashboard.
                    </p>
                )}
            </section>
        </main>
    );
}

export default Home;
