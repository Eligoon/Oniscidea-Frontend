import { useState, useEffect, useCallback, useRef } from "react";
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
import {
    getTrainingSessions,
    getTrainingSessionsForRange
} from "./api/trainingSessionApi.js";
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

    // Track whether the user was logged out because the session expired
    const [sessionExpired, setSessionExpired] = useState(false);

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
    const sessionRequestId = useRef(0);

    const [calendars, setCalendars] = useState([]);
    const [loadingCalendars, setLoadingCalendars] = useState(false);
    const [calendarError, setCalendarError] = useState("");

    const [notes, setNotes] = useState([]);

    // Save user after successful login
    function handleLogin(userData) {
        localStorage.setItem("user", JSON.stringify(userData));
        setSessionExpired(false);
        setUser(userData);
    }

    // Remove saved user when logging out
    const handleLogout = useCallback((expired = false) => {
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

        // Only show the expiration message when the session actually expired
        setSessionExpired(expired);
    }, []);

    // Change and save the selected theme
    function handleThemeChange() {
        setTheme((currentTheme) => {
            const newTheme =
                currentTheme === "dark" ? "light" : "dark";

            localStorage.setItem("theme", newTheme);

            return newTheme;
        });
    }

    // Register automatic logout when an API request returns 401
    useEffect(() => {
        setUnauthorizedHandler(() => {
            handleLogout(true);
        });

        return () => {
            setUnauthorizedHandler(null);
        };
    }, [handleLogout]);

    // Automatically log out when the JWT reaches its expiration time
    useEffect(() => {
        if (!user?.token) {
            return;
        }

        let timeout;

        try {
            // Decode the JWT payload
            const payload = JSON.parse(
                atob(user.token.split(".")[1])
            );

            // Calculate remaining time until expiration
            const expirationTime = payload.exp * 1000;
            const remainingTime = expirationTime - Date.now();

            // Schedule logout if the token is expired or invalid
            if (!payload.exp || remainingTime <= 0) {
                timeout = setTimeout(() => {
                    handleLogout(true);
                }, 0);
            } else {
                // Schedule automatic logout at expiration
                timeout = setTimeout(() => {
                    handleLogout(true);
                }, Math.min(remainingTime, 2147483647));
            }

        } catch {
            // Invalid token
            timeout = setTimeout(() => {
                handleLogout(true);
            }, 0);
        }

        // Clear timer if user logs in or out
        return () => clearTimeout(timeout);

    }, [user, handleLogout]);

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

    const fetchTrainingSessionsForRange = useCallback(async (from, to) => {
        if (!user) {
            return;
        }

        const requestId = ++sessionRequestId.current;

        try {
            setLoadingSessions(true);
            setSessionError("");

            await getTrainingSessionsForRange(
                from,
                to,
                user.token
            );

            const fetchedSessions = await getTrainingSessions(
                user.token
            );

            if (requestId === sessionRequestId.current) {
                setTrainingSessions(fetchedSessions);
            }

        } catch (error) {
            if (
                requestId === sessionRequestId.current &&
                error.message !== "SESSION_EXPIRED"
            ) {
                setSessionError(error.message);
            }

        } finally {
            if (requestId === sessionRequestId.current) {
                setLoadingSessions(false);
            }
        }
    }, [user]);

    // Fetch training sessions when the user logs in or is restored
    useEffect(() => {
        if (!user) {
            return;
        }

        let cancelled = false;

        async function fetchInitialTrainingSessions() {
            await Promise.resolve();

            if (cancelled) {
                return;
            }

            const today = new Date();

            const startDate = new Date(
                today.getFullYear(),
                today.getMonth(),
                1
            );

            const lastDayOfTargetMonth = new Date(
                today.getFullYear(),
                today.getMonth() + 3,
                0
            ).getDate();

            const endDate = new Date(
                today.getFullYear(),
                today.getMonth() + 2,
                Math.min(today.getDate(), lastDayOfTargetMonth)
            );

            function formatDate(date) {
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, "0");
                const day = String(date.getDate()).padStart(2, "0");

                return `${year}-${month}-${day}`;
            }

            fetchTrainingSessionsForRange(
                formatDate(startDate),
                formatDate(endDate)
            );
        }

        fetchInitialTrainingSessions();

        return () => {
            cancelled = true;
        };
    }, [user, fetchTrainingSessionsForRange]);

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
                            : (
                                <AuthPage
                                    onLogin={handleLogin}
                                    sessionExpired={sessionExpired}
                                />
                            )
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
                                onLogout={() => handleLogout(false)}
                                theme={theme}
                                onThemeChange={handleThemeChange}
                            />
                        }
                    >

                        <Route
                            path="/home"
                            element={
                                <Home
                                    activeProfile={activeProfile}
                                    calendars={calendars}
                                    trainingSessions={trainingSessions}
                                />
                            }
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
                                    fetchTrainingSessionsForRange={fetchTrainingSessionsForRange}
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
