import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getTrainingProgram } from "../../api/trainingProgramApi.js";
import { getExercises } from "../../api/exerciseApi.js";
import { getBodyParts } from "../../api/bodyPartApi.js";
import ExerciseForm from "../Exercises/ExerciseForm.jsx";
import {
    getTrainingProgramExercises,
    addExerciseToTrainingProgram,
    removeExerciseFromTrainingProgram
} from "../../api/trainingProgramExerciseApi.js";

function TrainingProgramDetails({ user }) {
    const { id } = useParams();

    const [program, setProgram] = useState(null);
    const [exercises, setExercises] = useState([]);
    const [availableExercises, setAvailableExercises] = useState([]);
    const [bodyParts, setBodyParts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    const [selectedExerciseId, setSelectedExerciseId] = useState("");
    const [plannedSets, setPlannedSets] = useState(3);
    const [plannedReps, setPlannedReps] = useState(12);
    const [restSeconds, setRestSeconds] = useState(60);

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newExerciseSets, setNewExerciseSets] = useState(3);
    const [newExerciseReps, setNewExerciseReps] = useState(12);
    const [newExerciseRest, setNewExerciseRest] = useState(60);
    const [formKey, setFormKey] = useState(0);

    // Fetch training program, assigned exercises and available exercises
    useEffect(() => {
        let cancelled = false;

        async function fetchProgramDetails() {
            try {
                setLoading(true);
                setError("");

                const [
                    programData,
                    exerciseData,
                    availableExerciseData,
                    bodyPartData
                ] = await Promise.all([
                    getTrainingProgram(id, user.token),
                    getTrainingProgramExercises(id, user.token),
                    getExercises(user.token),
                    getBodyParts(user.token)
                ]);

                if (!cancelled) {
                    setProgram(programData);
                    setExercises(exerciseData);
                    setAvailableExercises(availableExerciseData);
                    setBodyParts(bodyPartData);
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

        fetchProgramDetails();

        return () => {
            cancelled = true;
        };
    }, [id, user.token]);

    // Refresh exercises after adding or removing one
    async function refreshProgramExercises() {
        const [programExerciseData, availableExerciseData] =
            await Promise.all([
                getTrainingProgramExercises(id, user.token),
                getExercises(user.token)
            ]);

        setExercises(programExerciseData);
        setAvailableExercises(availableExerciseData);
    }

    // Add an existing exercise to the training program
    async function handleAddExercise(event) {
        event.preventDefault();

        if (!selectedExerciseId) {
            setFormError("Please select an exercise.");
            return;
        }

        try {
            setSaving(true);
            setFormError("");

            const exerciseData = {
                exerciseId: Number(selectedExerciseId),
                exerciseOrder: exercises.length + 1,
                plannedSets: Number(plannedSets),
                plannedReps: Number(plannedReps),
                restSeconds: Number(restSeconds)
            };

            await addExerciseToTrainingProgram(
                id,
                exerciseData,
                user.token
            );

            await refreshProgramExercises();

            setSelectedExerciseId("");
            setPlannedSets(3);
            setPlannedReps(12);
            setRestSeconds(60);
        } catch (error) {
            setFormError(error.message);
        } finally {
            setSaving(false);
        }
    }

    // Create a new exercise and add it to the training program
    async function handleCreateExercise(exercise) {
        try {
            setSaving(true);
            setFormError("");

            const exerciseData = {
                exerciseId: exercise.id,
                exerciseOrder: exercises.length + 1,
                plannedSets: Number(newExerciseSets),
                plannedReps: Number(newExerciseReps),
                restSeconds: Number(newExerciseRest)
            };

            await addExerciseToTrainingProgram(
                id,
                exerciseData,
                user.token
            );

            await refreshProgramExercises();

            setShowCreateForm(false);
            setFormKey((currentKey) => currentKey + 1);

            setNewExerciseSets(3);
            setNewExerciseReps(12);
            setNewExerciseRest(60);
        } catch (error) {
            setFormError(error.message);
        } finally {
            setSaving(false);
        }
    }

    // Remove an exercise from the training program
    async function handleRemoveExercise(exercise) {
        const confirmed = window.confirm(
            `Are you sure you want to remove "${exercise.exerciseName}" from this program?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await removeExerciseFromTrainingProgram(
                id,
                exercise.exerciseId,
                user.token
            );

            await refreshProgramExercises();
        } catch (error) {
            setError(error.message);
        }
    }

    // Cancel creating a new exercise
    function handleCancelCreate() {
        setShowCreateForm(false);
        setFormError("");
        setFormKey((currentKey) => currentKey + 1);
    }

    if (loading) {
        return <p>Loading training program...</p>;
    }

    if (error && !program) {
        return <p>Error: {error}</p>;
    }

    if (!program) {
        return <p>Training program not found.</p>;
    }

    // Exclude exercises that are already part of this program
    const exercisesNotAdded = availableExercises.filter(
        (availableExercise) =>
            !exercises.some(
                (programExercise) =>
                    programExercise.exerciseId === availableExercise.id
            )
    );

    return (
        <div>
            <h1>{program.name}</h1>

            <p>{program.description || "No description available."}</p>

            <h2>Exercises</h2>

            {exercises.length === 0 ? (
                <p>No exercises have been added to this program yet.</p>
            ) : (
                exercises.map((exercise) => (
                    <div key={exercise.id}>
                        <h3>{exercise.exerciseName}</h3>

                        <p>
                            {exercise.plannedSets ?? "-"} sets ×{" "}
                            {exercise.plannedReps ?? "-"} reps
                        </p>

                        <p>
                            Rest: {exercise.restSeconds ?? "-"} seconds
                        </p>

                        <p>Order: {exercise.exerciseOrder}</p>

                        {exercise.bodyParts?.length > 0 && (
                            <div>
                                {exercise.bodyParts.map((bodyPart) => (
                                    <span
                                        key={bodyPart.id}
                                        style={{
                                            backgroundColor: bodyPart.color,
                                            color: "#ffffff",
                                            padding: "4px 8px",
                                            marginRight: "6px",
                                            borderRadius: "6px"
                                        }}
                                    >
                                        {bodyPart.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => handleRemoveExercise(exercise)}
                        >
                            Remove exercise
                        </button>
                    </div>
                ))
            )}

            <section>
                <h2>Add an existing exercise</h2>

                {exercisesNotAdded.length === 0 ? (
                    <p>All available exercises have been added.</p>
                ) : (
                    <form onSubmit={handleAddExercise}>
                        <div>
                            <label htmlFor="exercise">
                                Select exercise
                            </label>

                            <select
                                id="exercise"
                                value={selectedExerciseId}
                                onChange={(event) =>
                                    setSelectedExerciseId(event.target.value)
                                }
                                required
                            >
                                <option value="">Choose an exercise</option>

                                {exercisesNotAdded.map((exercise) => (
                                    <option
                                        key={exercise.id}
                                        value={exercise.id}
                                    >
                                        {exercise.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="plannedSets">
                                Planned sets
                            </label>

                            <input
                                id="plannedSets"
                                type="number"
                                min="1"
                                value={plannedSets}
                                onChange={(event) =>
                                    setPlannedSets(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="plannedReps">
                                Planned reps
                            </label>

                            <input
                                id="plannedReps"
                                type="number"
                                min="1"
                                value={plannedReps}
                                onChange={(event) =>
                                    setPlannedReps(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="restSeconds">
                                Rest time (seconds)
                            </label>

                            <input
                                id="restSeconds"
                                type="number"
                                min="0"
                                value={restSeconds}
                                onChange={(event) =>
                                    setRestSeconds(event.target.value)
                                }
                                required
                            />
                        </div>

                        {formError && <p>{formError}</p>}

                        <button type="submit" disabled={saving}>
                            {saving ? "Adding..." : "Add exercise"}
                        </button>
                    </form>
                )}
            </section>

            <section>
                <h2>Create a new exercise</h2>

                {!showCreateForm ? (
                    <button
                        type="button"
                        onClick={() => setShowCreateForm(true)}
                    >
                        Create new exercise
                    </button>
                ) : (
                    <>
                        <h3>Training details for this program</h3>

                        <div>
                            <label htmlFor="newExerciseSets">
                                Planned sets
                            </label>

                            <input
                                id="newExerciseSets"
                                type="number"
                                min="1"
                                value={newExerciseSets}
                                onChange={(event) =>
                                    setNewExerciseSets(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="newExerciseReps">
                                Planned reps
                            </label>

                            <input
                                id="newExerciseReps"
                                type="number"
                                min="1"
                                value={newExerciseReps}
                                onChange={(event) =>
                                    setNewExerciseReps(event.target.value)
                                }
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="newExerciseRest">
                                Rest time (seconds)
                            </label>

                            <input
                                id="newExerciseRest"
                                type="number"
                                min="0"
                                value={newExerciseRest}
                                onChange={(event) =>
                                    setNewExerciseRest(event.target.value)
                                }
                                required
                            />
                        </div>

                        <ExerciseForm
                            key={formKey}
                            user={user}
                            bodyParts={bodyParts}
                            editingExercise={null}
                            onSave={handleCreateExercise}
                            onCancel={handleCancelCreate}
                            showCancelButton={true}
                        />
                    </>
                )}
            </section>

            {formError && <p>{formError}</p>}

            <Link to="/training-programs">
                Back to training programs
            </Link>
        </div>
    );
}

export default TrainingProgramDetails;
