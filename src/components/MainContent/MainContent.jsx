
import Home from "../Home/Home.jsx";
import Profiles from "../Profiles/Profiles.jsx";
import Calendar from "../Calendar/Calendar.jsx";
import Notes from "../Notes/Notes.jsx";

function MainContent({
    profiles,
    setProfiles,
    trainingSessions,
    notes,
    activeProfile,
    setActiveProfile,
    user
}) {
    return (
        <main>
            <Home />

            <Profiles
                profiles={profiles}
                setProfiles={setProfiles}
                activeProfile={activeProfile}
                setActiveProfile={setActiveProfile}
                user={user}
            />

            <Calendar
                trainingSessions={trainingSessions}
                activeProfile={activeProfile}
            />

            <Notes
                notes={notes}
                activeProfile={activeProfile}
            />
        </main>
    );
}

export default MainContent;
