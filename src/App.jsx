
import { useState } from "react";
import MainLayout from "./components/MainLayout/MainLayout.jsx";
import AuthPage from "./components/Authpage/AuthPage.jsx";

const trainingSessions = [
    {
        id: 1,
        name: "Strength training",
        date: "2026-12-10",
        startTime: "10:00",
        endTime: "11:00",
        profileId: 1
    },
    {
        id: 2,
        name: "Running",
        date: "2026-12-12",
        startTime: "14:00",
        endTime: "15:00",
        profileId: 2
    }
];

const notes = [
    {
        id: 1,
        title: "Training progress",
        content: "I improved my endurance today.",
        date: "2026-12-10",
        profileId: 1
    },
    {
        id: 2,
        title: "Training goals",
        content: "I want to improve my strength.",
        date: "2026-12-12",
        profileId: 2
    }
];

function App() {
    const [user, setUser] = useState(null);

    const [profiles, setProfiles] = useState([
        { id: 1, name: "Personal" },
        { id: 2, name: "Professional" }
    ]);

    const [activeProfile, setActiveProfile] = useState(profiles[0]);

    function handleLogin(userData) {
        setUser(userData);
    }

    function handleLogout() {
        setUser(null);
        setProfiles([]);
        setActiveProfile(null);
    }

    if (!user) {
        return <AuthPage onLogin={handleLogin} />;
    }

    return (
        <div>
            <MainLayout
                profiles={profiles}
                setProfiles={setProfiles}
                trainingSessions={trainingSessions}
                notes={notes}
                activeProfile={activeProfile}
                setActiveProfile={setActiveProfile}
                user={user}
                onLogout={handleLogout}
            />
        </div>
    );
}

export default App;
