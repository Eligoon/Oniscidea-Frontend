
import { useState, useEffect } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import MainLayout from "./components/MainLayout/MainLayout.jsx";
import AuthPage from "./components/Authpage/AuthPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Home from "./components/Home/Home.jsx";
import Profiles from "./components/Profiles/Profiles.jsx";
import Calendar from "./components/Calendar/Calendar.jsx";
import Notes from "./components/Notes/Notes.jsx";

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

    const [loadingProfiles, setLoadingProfiles] = useState(false);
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
    }

    if (user && loadingProfiles) {
        return <p>Loading your profiles...</p>;
    }

    if (user && profileError) {
        return <p>Error loading profiles: {profileError}</p>;
    }

    return (
        <BrowserRouter>
            <Routes>
                {/* Login and registration */}
                <Route
                    path="/"
                    element={
                        user
                            ? <Navigate to="/home" replace />
                            : <AuthPage onLogin={handleLogin} />
                    }
                />

                {/* Protected application pages */}
                <Route element={<ProtectedRoute user={user} />}>
                    <Route
                        element={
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
                        }
                    >
                        <Route path="/home" element={<Home />} />

                        <Route
                            path="/profiles"
                            element={
                                <Profiles
                                    profiles={profiles}
                                    setProfiles={setProfiles}
                                    activeProfile={activeProfile}
                                    setActiveProfile={setActiveProfile}
                                    user={user}
                                />
                            }
                        />

                        <Route
                            path="/calendar"
                            element={
                                <Calendar
                                    trainingSessions={trainingSessions}
                                    activeProfile={activeProfile}
                                />
                            }
                        />

                        <Route
                            path="/notes"
                            element={
                                <Notes
                                    notes={notes}
                                    activeProfile={activeProfile}
                                />
                            }
                        />
                    </Route>
                </Route>

                {/* Redirect unknown URLs */}
                <Route
                    path="*"
                    element={
                        <Navigate to={user ? "/home" : "/"} replace />
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
