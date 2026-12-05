
import Navbar from "./NavBar.jsx";
import MainContent from "../MainContent/MainContent.jsx";

function MainLayout({
    profiles,
    setProfiles,
    trainingSessions,
    notes,
    activeProfile,
    setActiveProfile,
    user,
    onLogout
}) {
    return (
        <div>
            <Navbar onLogout={onLogout} />

            <MainContent
                profiles={profiles}
                setProfiles={setProfiles}
                trainingSessions={trainingSessions}
                notes={notes}
                activeProfile={activeProfile}
                setActiveProfile={setActiveProfile}
                user={user}
            />
        </div>
    );
}

export default MainLayout;
