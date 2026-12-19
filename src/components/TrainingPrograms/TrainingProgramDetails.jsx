import { useState, useEffect, useRef } from "react";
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

import styles from "./TrainingProgramDetails.module.css";

function TrainingProgramDetails({ user }) {
    const { id } = useParams();

    const exercisesSectionRef = useRef(null);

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
    const [plannedWeight, setPlannedWeight] = useState("");
    const [targetRir, setTargetRir] = useState("");
    const [restSeconds, setRestSeconds] = useState(60);

    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newExerciseSets, setNewExerciseSets] = useState(3);
    const [newExerciseReps, setNewExerciseReps] = useState(12);
    const [newExerciseWeight, setNewExerciseWeight] = useState("");
    const [newExerciseTargetRir, setNewExerciseTargetRir] = useState("");
    const [newExerciseRest, setNewExerciseRest] = useState(60);
    const [formKey, setFormKey] = useState(0);

    // Scroll to the assigned exercises section
    function scrollToExercises() {
        exercisesSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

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

        if (plannedWeight !== "" && Number(plannedWeight) < 1) {
            setFormError("Planned weight must be at least 1 kg.");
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
                plannedWeight:
                    plannedWeight === "" ? null : Number(plannedWeight),
                targetRir: targetRir === "" ? null : Number(targetRir),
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
            setPlannedWeight("");
            setTargetRir("");
            setRestSeconds(60);

            // Scroll to the updated exercise overview
            requestAnimationFrame(scrollToExercises);
        } catch (error) {
            setFormError(error.message);
        } finally {
            setSaving(false);
        }
    }

    // Create a new exercise and add it to the training program
    async function handleCreateExercise(exercise) {
        if (newExerciseWeight !== "" && Number(newExerciseWeight) < 1) {
            setFormError("Planned weight must be at least 1 kg.");
            return;
        }

        try {
            setSaving(true);
            setFormError("");

            const exerciseData = {
                exerciseId: exercise.id,
                exerciseOrder: exercises.length + 1,
                plannedSets: Number(newExerciseSets),
                plannedReps: Number(newExerciseReps),
                plannedWeight:
                    newExerciseWeight === "" ? null : Number(newExerciseWeight),
                targetRir:
                    newExerciseTargetRir === ""
                        ? null
                        : Number(newExerciseTargetRir),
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
            setNewExerciseWeight("");
            setNewExerciseTargetRir("");
            setNewExerciseRest(60);

            // Scroll to the updated exercise overview
            requestAnimationFrame(scrollToExercises);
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

        setNewExerciseSets(3);
        setNewExerciseReps(12);
        setNewExerciseWeight("");
        setNewExerciseTargetRir("");
        setNewExerciseRest(60);
    }

    if (loading) {
        return (
            <p className={styles.message}>
                Loading training program...
            </p>
        );
    }

    if (error && !program) {
        return (
            <p className={styles.error}>
                Error: {error}
            </p>
        );
    }

    if (!program) {
        return (
            <p className={styles.message}>
                Training program not found.
            </p>
        );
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
        <div className={styles.page}>
            <h1>{program.name}</h1>

            <p className={styles.description}>
                {program.description || "No description available."}
            </p>

            <section
                ref={exercisesSectionRef}
                className={styles.section}
            >
                <h2>Exercises</h2>

                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}

                {exercises.length === 0 ? (
                    <p className={styles.message}>
                        No exercises have been added to this program yet.
                    </p>
                ) : (
                    <div className={styles.exerciseList}>
                        {exercises.map((exercise) => (
                            <article
                                className={styles.exerciseCard}
                                key={exercise.id}
                            >
                                <h3>{exercise.exerciseName}</h3>

                                <p>
                                    {exercise.plannedSets ?? "-"} sets ×{" "}
                                    {exercise.plannedReps ?? "-"} reps
                                </p>

                                <p>
                                    Planned weight:{" "}
                                    {exercise.plannedWeight != null
                                        ? `${exercise.plannedWeight} kg`
                                        : "Not set"}
                                </p>

                                <p>
                                    Target RIR:{" "}
                                    {exercise.targetRir == null
                                        ? "Not set"
                                        : exercise.targetRir === 4
                                            ? "4+"
                                            : exercise.targetRir}
                                </p>

                                <p>
                                    Rest: {exercise.restSeconds ?? "-"} seconds
                                </p>

                                <p>Order: {exercise.exerciseOrder}</p>

                                {exercise.bodyParts?.length > 0 && (
                                    <div className={styles.bodyParts}>
                                        {exercise.bodyParts.map((bodyPart) => (
                                            <span
                                                className={styles.bodyPart}
                                                key={bodyPart.id}
                                                data-body-part-color={bodyPart.color}
                                                style={{
                                                    "--body-part-color": bodyPart.color
                                                }}
                                            >
                                                {bodyPart.name}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <button
                                    type="button"
                                    className={styles.removeButton}
                                    onClick={() =>
                                        handleRemoveExercise(exercise)
                                    }
                                >
                                    Remove exercise
                                </button>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <section className={styles.section}>
                <h2>Add an existing exercise</h2>

                {exercisesNotAdded.length === 0 ? (
                    <p className={styles.message}>
                        All available exercises have been added.
                    </p>
                ) : (
                    <form
                        className={styles.form}
                        onSubmit={handleAddExercise}
                    >
                        <div className={styles.field}>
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
                                <option value="">
                                    Choose an exercise
                                </option>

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

                        <div className={styles.field}>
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

                        <div className={styles.field}>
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

                        <div className={styles.field}>
                            <label htmlFor="plannedWeight">
                                Planned weight (kg, optional)
                            </label>

                            <input
                                id="plannedWeight"
                                type="number"
                                min="1"
                                step="0.5"
                                placeholder="e.g. 50"
                                value={plannedWeight}
                                onChange={(event) =>
                                    setPlannedWeight(event.target.value)
                                }
                            />
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="targetRir">
                                Target RIR (optional)
                            </label>

                            <select
                                id="targetRir"
                                value={targetRir}
                                onChange={(event) =>
                                    setTargetRir(event.target.value)
                                }
                            >
                                <option value="">No target RIR</option>
                                <option value="0">0</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4+</option>
                            </select>
                        </div>

                        <div className={styles.field}>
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

                        {formError && (
                            <p className={styles.error} role="alert">
                                {formError}
                            </p>
                        )}

                        <button type="submit" disabled={saving}>
                            {saving ? "Adding..." : "Add exercise"}
                        </button>
                    </form>
                )}
            </section>

            <section className={styles.section}>
                <h2>Create a new exercise</h2>

                {!showCreateForm ? (
                    <button
                        type="button"
                        className={styles.actionButton}
                        onClick={() => setShowCreateForm(true)}
                    >
                        Create new exercise
                    </button>
                ) : (
                    <>
                        <h3>Training details for this program</h3>

                        <div className={styles.form}>
                            <div className={styles.field}>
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

                            <div className={styles.field}>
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

                            <div className={styles.field}>
                                <label htmlFor="newExerciseWeight">
                                    Planned weight (kg, optional)
                                </label>

                                <input
                                    id="newExerciseWeight"
                                    type="number"
                                    min="1"
                                    step="0.5"
                                    placeholder="e.g. 50"
                                    value={newExerciseWeight}
                                    onChange={(event) =>
                                        setNewExerciseWeight(event.target.value)
                                    }
                                />
                            </div>

                            <div className={styles.field}>
                                <label htmlFor="newExerciseTargetRir">
                                    Target RIR (optional)
                                </label>

                                <select
                                    id="newExerciseTargetRir"
                                    value={newExerciseTargetRir}
                                    onChange={(event) =>
                                        setNewExerciseTargetRir(event.target.value)
                                    }
                                >
                                    <option value="">No target RIR</option>
                                    <option value="0">0</option>
                                    <option value="1">1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                    <option value="4">4+</option>
                                </select>
                            </div>

                            <div className={styles.field}>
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

            {formError && (
                <p className={styles.error} role="alert">
                    {formError}
                </p>
            )}

            <Link
                className={styles.backLink}
                to="/training-programs"
            >
                Back to training programs
            </Link>
        </div>
    );
}

export default TrainingProgramDetails;
