import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";

import {
    getTrainingPrograms,
    createTrainingProgram,
    updateTrainingProgram,
    deleteTrainingProgram
} from "../../api/trainingProgramApi.js";

function TrainingPrograms({ activeProfile, user }) {
    const [searchParams, setSearchParams] = useSearchParams();

    // Read the profile ID from the URL
    const profileId = searchParams.get("profileId");

    const [trainingPrograms, setTrainingPrograms] = useState([]);
    const [programName, setProgramName] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [editingProgramId, setEditingProgramId] = useState(null);

    // Keep the URL synchronized with the active profile
    useEffect(() => {
        if (activeProfile && profileId !== String(activeProfile.id)) {
            setSearchParams({
                profileId: String(activeProfile.id)
            });
        }
    }, [activeProfile, profileId, setSearchParams]);

    // Fetch training programs for the selected profile
    useEffect(() => {
        let cancelled = false;

        async function fetchPrograms() {
            try {
                setLoading(true);
                setError("");

                const programs = await getTrainingPrograms(user.token);

                if (!cancelled) {
                    setTrainingPrograms(
                        programs.filter(
                            (program) =>
                                program.profileId === Number(profileId)
                        )
                    );
                }
            } catch (error) {
                if (!cancelled) {
                    setError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        if (activeProfile && user && profileId) {
            fetchPrograms();
        }

        return () => {
            cancelled = true;
        };
    }, [activeProfile, user, profileId]);

    async function handleCreateProgram(event) {
        event.preventDefault();

        if (!programName.trim()) {
            setError("Please enter a training program name.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const newProgram = await createTrainingProgram(
                programName.trim(),
                description.trim(),
                activeProfile.id,
                user.token
            );

            setTrainingPrograms((previousPrograms) => [
                ...previousPrograms,
                newProgram
            ]);

            setProgramName("");
            setDescription("");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    function handleEditClick(program) {
        setEditingProgramId(program.id);
        setProgramName(program.name);
        setDescription(program.description || "");
    }

    function handleCancelEdit() {
        setEditingProgramId(null);
        setProgramName("");
        setDescription("");
        setError("");
    }

    async function handleUpdateProgram(event) {
        event.preventDefault();

        if (!programName.trim()) {
            setError("Please enter a training program name.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const updatedProgram = await updateTrainingProgram(
                editingProgramId,
                programName.trim(),
                description.trim(),
                user.token
            );

            setTrainingPrograms((previousPrograms) =>
                previousPrograms.map((program) =>
                    program.id === editingProgramId
                        ? updatedProgram
                        : program
                )
            );

            handleCancelEdit();
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleDeleteProgram(programId) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this training program?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setLoading(true);
            setError("");

            await deleteTrainingProgram(programId, user.token);

            setTrainingPrograms((previousPrograms) =>
                previousPrograms.filter(
                    (program) => program.id !== programId
                )
            );

            if (editingProgramId === programId) {
                handleCancelEdit();
            }
        } catch (error) {
            console.error("Delete training program error:", error);

            if (error.status === 409 || error.message.includes("409")) {
                setError(
                    "This training program is still being used by one or more of your training sessions. It can't be deleted, but your training history is safe!"
                );
            } else {
                setError(
                    "We couldn't delete your training program. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    }

    if (!activeProfile) {
        return <p>Please select a profile first.</p>;
    }

    return (
        <div>
            <h1>Training Programs</h1>

            <p>Active profile: {activeProfile.name}</p>

            <h2>
                {editingProgramId !== null
                    ? "Edit training program"
                    : "Create training program"}
            </h2>

            <form
                onSubmit={
                    editingProgramId !== null
                        ? handleUpdateProgram
                        : handleCreateProgram
                }
            >
                <div>
                    <label htmlFor="programName">
                        Program name
                    </label>

                    <input
                        id="programName"
                        type="text"
                        value={programName}
                        onChange={(event) =>
                            setProgramName(event.target.value)
                        }
                        placeholder="Enter program name"
                    />
                </div>

                <div>
                    <label htmlFor="description">
                        Description
                    </label>

                    <textarea
                        id="description"
                        value={description}
                        onChange={(event) =>
                            setDescription(event.target.value)
                        }
                        placeholder="Describe your training program"
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading
                        ? "Please wait..."
                        : editingProgramId !== null
                            ? "Save changes"
                            : "Create program"}
                </button>

                {editingProgramId !== null && (
                    <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                )}
            </form>

            {error && <p>Error: {error}</p>}

            <h2>Your training programs</h2>

            {loading && <p>Loading training programs...</p>}

            {!loading && trainingPrograms.length === 0 && (
                <p>No training programs found.</p>
            )}
            {trainingPrograms.map((program) => (
                <div key={program.id}>
                    <h3>
                        <Link to={`/training-programs/${program.id}`}>
                            {program.name}
                        </Link>
                    </h3>

                    <p>{program.description}</p>

                    <button
                        type="button"
                        onClick={() => handleEditClick(program)}
                        disabled={loading}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => handleDeleteProgram(program.id)}
                        disabled={loading}
                    >
                        Delete
                    </button>
                </div>
            ))}
        </div>
    );
}

export default TrainingPrograms;
