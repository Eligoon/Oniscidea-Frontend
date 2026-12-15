import { useState, useEffect } from "react";
import { getExercises, deleteExercise } from "../../api/exerciseApi.js";
import { getBodyParts } from "../../api/bodyPartApi.js";
import ExerciseForm from "./ExerciseForm.jsx";
import ExerciseCard from "./ExerciseCard.jsx";

function Exercises({ user }) {
    const [exercises, setExercises] = useState([]);
    const [bodyParts, setBodyParts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingExercise, setEditingExercise] = useState(null);
    const [formKey, setFormKey] = useState(0);

    // Fetch all available exercises and body parts
    async function fetchExercises() {
        try {
            setError("");

            const data = await getExercises(user.token);
            setExercises(data);
        } catch (error) {
            setError(error.message);
        }
    }

    useEffect(() => {
        let cancelled = false;

        async function loadData() {
            try {
                setLoading(true);
                setError("");

                const [exerciseData, bodyPartData] = await Promise.all([
                    getExercises(user.token),
                    getBodyParts(user.token)
                ]);

                if (!cancelled) {
                    setExercises(exerciseData);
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

        loadData();

        return () => {
            cancelled = true;
        };
    }, [user.token]);

    // Reset the form after saving or cancelling
    function handleFormClose() {
        setEditingExercise(null);
        setFormKey((currentKey) => currentKey + 1);
    }

    // Refresh the exercise list after creating or editing
    async function handleSave() {
        await fetchExercises();
        handleFormClose();
    }

    // Delete a custom exercise
    async function handleDeleteExercise(exercise) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${exercise.name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            await deleteExercise(exercise.id, user.token);
            setExercises((currentExercises) =>
                currentExercises.filter(
                    (item) => item.id !== exercise.id
                )
            );
        } catch (error) {
            setError(error.message);
        }
    }

    if (loading) {
        return <p>Loading exercises...</p>;
    }

    if (error) {
        return <p>Error: {error}</p>;
    }

    return (
        <div>
            <h1>Exercises</h1>
            <p>Browse and manage your exercises.</p>

            <ExerciseForm
                key={`${editingExercise?.id ?? "new"}-${formKey}`}
                user={user}
                bodyParts={bodyParts}
                editingExercise={editingExercise}
                onSave={handleSave}
                onCancel={handleFormClose}
            />

            <section>
                <h2>Available exercises</h2>

                {exercises.length === 0 ? (
                    <p>No exercises found.</p>
                ) : (
                    exercises.map((exercise) => (
                        <ExerciseCard
                            key={exercise.id}
                            exercise={exercise}
                            onEdit={setEditingExercise}
                            onDelete={handleDeleteExercise}
                        />
                    ))
                )}
            </section>
        </div>
    );
}

export default Exercises;
