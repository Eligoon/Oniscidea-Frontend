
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
import TrainingPrograms from "./components/TrainingPrograms/TrainingPrograms.jsx";

import { getProfiles } from "./api/profileApi.js";
import { getTrainingSessions } from "./api/trainingSessionApi.js";
import { getCalendars } from "./api/calendarApi.js";

// Restore the saved user from localStorage
function getSavedUser() {
    try {
        const savedUser = localStorage.getItem("user");
        return savedUser ? JSON.parse(savedUser) : null;
    } catch {
        localStorage.removeItem("user");
        return null;
    }
}

function App() {
    const [user, setUser] = useState(getSavedUser);

    const [profiles, setProfiles] = useState([]);
    const [activeProfile, setActiveProfile] = useState(null);

    const [loadingProfiles, setLoadingProfiles] = useState(false);
    const [profileError, setProfileError] = useState("");

    const [trainingSessions, setTrainingSessions] = useState([]);
    const [loadingSessions, setLoadingSessions] = useState(false);
    const [sessionError, setSessionError] = useState("");

    const [calendars, setCalendars] = useState([]);
    const [loadingCalendars, setLoadingCalendars] = useState(false);
    const [calendarError, setCalendarError] = useState("");

    // Fetch profiles when the user logs in or is restored
    useEffect(() => {
        let cancelled = false;

        async function fetchProfiles() {
            try {
                setLoadingProfiles(true);
                setProfileError("");

                const fetchedProfiles = await getProfiles(user.token);

                if (cancelled) return;

                setProfiles(fetchedProfiles);

                if (fetchedProfiles.length > 0) {
                    setActiveProfile(fetchedProfiles[0]);
                } else {
                    setActiveProfile(null);
                }
            } catch (error) {
                if (cancelled) return;

                if (error.message === "SESSION_EXPIRED") {
                    handleLogout();
                } else {
                    setProfileError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setLoadingProfiles(false);
                }
            }
        }

        if (user) {
            fetchProfiles();
        }

        return () => {
            cancelled = true;
        };
    }, [user]);

    // Fetch training sessions when the user logs in or is restored
    useEffect(() => {
        let cancelled = false;

        async function fetchSessions() {
            try {
                setLoadingSessions(true);
                setSessionError("");

                const fetchedSessions = await getTrainingSessions(user.token);

                if (!cancelled) {
                    setTrainingSessions(fetchedSessions);
                }
            } catch (error) {
                if (!cancelled) {
                    if (error.message === "SESSION_EXPIRED") {
                        handleLogout();
                    } else {
                        setSessionError(error.message);
                    }
                }
            } finally {
                if (!cancelled) {
                    setLoadingSessions(false);
                }
            }
        }

        if (user) {
            fetchSessions();
        }

        return () => {
            cancelled = true;
        };
    }, [user]);

    // Fetch calendars when the user logs in or is restored
    useEffect(() => {
        let cancelled = false;

        async function fetchCalendars() {
            try {
                setLoadingCalendars(true);
                setCalendarError("");

                const fetchedCalendars = await getCalendars(user.token);

                if (!cancelled) {
                    setCalendars(fetchedCalendars);
                }
            } catch (error) {
                if (!cancelled) {
                    if (error.message === "SESSION_EXPIRED") {
                        handleLogout();
                    } else {
                        setCalendarError(error.message);
                    }
                }
            } finally {
                if (!cancelled) {
                    setLoadingCalendars(false);
                }
            }
        }

        if (user) {
            fetchCalendars();
        }

        return () => {
            cancelled = true;
        };
    }, [user]);

    // Save user after successful login
    function handleLogin(userData) {
        localStorage.setItem("user", JSON.stringify(userData));
        setUser(userData);
    }

    // Remove saved user when logging out
    function handleLogout() {
        localStorage.removeItem("user");

        setUser(null);
        setProfiles([]);
        setActiveProfile(null);
        setTrainingSessions([]);
        setCalendars([]);

        setProfileError("");
        setSessionError("");
        setCalendarError("");
    }

    // Show loading message while profiles are fetched
    if (user && loadingProfiles) {
        return <p>Loading your profiles...</p>;
    }

    // Show an error if fetching profiles fails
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
                                calendars={calendars}
                                activeProfile={activeProfile}
                                setActiveProfile={setActiveProfile}
                                user={user}
                                onLogout={handleLogout}
                            />
                        }
                    >
                        <Route
                            path="/home"
                            element={<Home />}
                        />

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
                                    setTrainingSessions={setTrainingSessions}
                                    calendars={calendars}
                                    setCalendars={setCalendars}
                                    activeProfile={activeProfile}
                                    user={user}
                                    loadingSessions={loadingSessions}
                                    sessionError={sessionError}
                                    loadingCalendars={loadingCalendars}
                                    calendarError={calendarError}
                                />
                            }
                        />

                        <Route
                            path="/notes"
                            element={
                                <Notes
                                    activeProfile={activeProfile}
                                />
                            }
                        />

                        <Route
                            path="/training-programs"
                            element={
                                <TrainingPrograms
                                    activeProfile={activeProfile}
                                    user={user}
                                />
                            }
                        />
                    </Route>
                </Route>

                {/* Redirect unknown URLs */}
                <Route
                    path="*"
                    element={
                        <Navigate
                            to={user ? "/home" : "/"}
                            replace
                        />
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
