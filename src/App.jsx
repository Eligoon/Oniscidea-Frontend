import { useState, useEffect } from "react";
import MainLayout from "./components/MainLayout/MainLayout.jsx";
import AuthPage from "./components/Authpage/AuthPage.jsx";
import { getProfiles } from "./api/profileApi.js";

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

    const [profiles, setProfiles] = useState([]);
    const [activeProfile, setActiveProfile] = useState(null);

    const [loadingProfiles, setLoadingProfiles] = useState(true);
    const [profileError, setProfileError] = useState("");

    // Fetch profiles when the user logs in
    useEffect(() => {
        async function fetchProfiles() {
            try {
                setLoadingProfiles(true);
                setProfileError("");

                const fetchedProfiles = await getProfiles(user.token);

                setProfiles(fetchedProfiles);

                if (fetchedProfiles.length > 0) {
                    setActiveProfile(fetchedProfiles[0]);
                } else {
                    setActiveProfile(null);
                }
            } catch (error) {
                setProfileError(error.message);
            } finally {
                setLoadingProfiles(false);
            }
        }

        if (user) {
            fetchProfiles();
        }
    }, [user]);

    function handleLogin(userData) {
        setUser(userData);
    }

    function handleLogout() {
        setUser(null);
        setProfiles([]);
        setActiveProfile(null);
        setProfileError("");
        setLoadingProfiles(true);
    }

    // Show login/register page when nobody is logged in
    if (!user) {
        return <AuthPage onLogin={handleLogin} />;
    }

    // Show loading message while profiles are fetched
    if (loadingProfiles) {
        return <p>Loading your profiles...</p>;
    }

    // Show an error if fetching profiles fails
    if (profileError) {
        return <p>Error loading profiles: {profileError}</p>;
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
