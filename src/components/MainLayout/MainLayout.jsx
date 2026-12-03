import Navbar from "./Navbar.jsx";
import MainContent from "../MainContent/MainContent.jsx";

function MainLayout({
    profiles,
    setProfiles,
    trainingSessions,
    notes,
    activeProfile,
    setActiveProfile
}) {
    return (
        <div>
            <Navbar />
<MainContent
    profiles={profiles}
    setProfiles={setProfiles}
    trainingSessions={trainingSessions}
    notes={notes}
    activeProfile={activeProfile}
    setActiveProfile={setActiveProfile}
/>
        </div>
    );
}

export default MainLayout;