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
import TrainingProgramDetails from "./components/TrainingPrograms/TrainingProgramDetails.jsx";
import Exercises from "./components/Exercises/Exercises.jsx";

import { getProfiles } from "./api/profileApi.js";
import { getTrainingSessions } from "./api/trainingSessionApi.js";
import { getCalendars } from "./api/calendarApi.js";
import { setUnauthorizedHandler } from "./api/apiRequest.js";

// Restore the saved user from localStorage
function getSavedUser() {
    try {
        const savedUser = localStorage.getItem("user");

        if (!savedUser) {
            return null;
        }

        const user = JSON.parse(savedUser);

        // Make sure the user has a token
        if (!user.token) {
            localStorage.removeItem("user");
            return null;
        }

        // Decode the JWT payload
        const payload = JSON.parse(
            atob(user.token.split(".")[1])
        );

        // Check whether the token has expired
        const currentTime = Date.now() / 1000;

        if (!payload.exp || payload.exp <= currentTime) {
            localStorage.removeItem("user");
            return null;
        }

        return user;

    } catch {
        localStorage.removeItem("user");
        return null;
    }
}

function App() {
    const [user, setUser] = useState(getSavedUser);

    // Restore saved theme, defaulting to dark mode
    const [theme, setTheme] = useState(
        () => localStorage.getItem("theme") || "dark"
    );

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

    const [notes, setNotes] = useState([]);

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
        setNotes([]);

        setProfileError("");
        setSessionError("");
        setCalendarError("");
    }

    // Change and save the selected theme
    function handleThemeChange() {
        setTheme((currentTheme) => {
            const newTheme =
                currentTheme === "dark" ? "light" : "dark";

            localStorage.setItem("theme", newTheme);

            return newTheme;
        });
    }

    // Register automatic logout when the JWT expires
    useEffect(() => {
        setUnauthorizedHandler(handleLogout);

        return () => {
            setUnauthorizedHandler(null);
        };
    }, []);

    // Apply the selected theme to the document
    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
    }, [theme]);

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

                if (error.message !== "SESSION_EXPIRED") {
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
                if (!cancelled && error.message !== "SESSION_EXPIRED") {
                    setSessionError(error.message);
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
                if (!cancelled && error.message !== "SESSION_EXPIRED") {
                    setCalendarError(error.message);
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
                                theme={theme}
                                onThemeChange={handleThemeChange}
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
                                    notes={notes}
                                    setNotes={setNotes}
                                    activeProfile={activeProfile}
                                    user={user}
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

                        <Route
                            path="/training-programs/:id"
                            element={<TrainingProgramDetails user={user} />}
                        />

                        <Route
                            path="/exercises"
                            element={<Exercises user={user} />}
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
