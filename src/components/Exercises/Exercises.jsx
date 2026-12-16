import { useState, useEffect, useRef } from "react";
import { getExercises, deleteExercise } from "../../api/exerciseApi.js";
import { getBodyParts } from "../../api/bodyPartApi.js";
import ExerciseForm from "./ExerciseForm.jsx";
import ExerciseCard from "./ExerciseCard.jsx";

import styles from "./Exercises.module.css";

function Exercises({ user }) {
    const [exercises, setExercises] = useState([]);
    const [bodyParts, setBodyParts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingExercise, setEditingExercise] = useState(null);
    const [formKey, setFormKey] = useState(0);

    // Search and filter state
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedBodyPartIds, setSelectedBodyPartIds] = useState([]);
    const [bodyPartDropdownOpen, setBodyPartDropdownOpen] = useState(false);
    const [showOnlyMyExercises, setShowOnlyMyExercises] = useState(false);

    // References for scrolling
    const exerciseFormRef = useRef(null);
    const errorRef = useRef(null);

    // Scroll to the form when editing an exercise
    useEffect(() => {
        if (editingExercise && exerciseFormRef.current) {
            exerciseFormRef.current.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [editingExercise]);

    // Scroll to the error message when an error occurs
    useEffect(() => {
        if (error && errorRef.current) {
            errorRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }, [error]);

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
        setError("");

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

    // Add or remove a body part from the selected filters
    function handleBodyPartFilterChange(bodyPartId) {
        setSelectedBodyPartIds((currentSelection) => {
            const alreadySelected = currentSelection.includes(bodyPartId);

            if (alreadySelected) {
                return currentSelection.filter(
                    (id) => id !== bodyPartId
                );
            }

            return [...currentSelection, bodyPartId];
        });
    }

    // Clear all search and body part filters
    function handleClearFilters() {
        setSearchTerm("");
        setSelectedBodyPartIds([]);
        setShowOnlyMyExercises(false);
    }

    // Filter exercises by name, body parts and ownership
    const filteredExercises = exercises.filter((exercise) => {
        const matchesName = exercise.name
            .toLowerCase()
            .includes(searchTerm.trim().toLowerCase());

        const matchesBodyPart =
            selectedBodyPartIds.length === 0 ||
            exercise.bodyParts?.some((bodyPart) =>
                selectedBodyPartIds.includes(String(bodyPart.id))
            );

        const matchesOwnership =
            !showOnlyMyExercises || exercise.custom === true;

        return matchesName && matchesBodyPart && matchesOwnership;
    });

    const hasActiveFilters =
        searchTerm.trim() !== "" ||
        selectedBodyPartIds.length > 0 ||
        showOnlyMyExercises;

    if (loading) {
        return (
            <div className={styles.exercisesPage}>
                <p className={styles.pageInfo}>
                    Loading exercises...
                </p>
            </div>
        );
    }

    return (
        <div className={styles.exercisesPage}>

            {/* Display errors without hiding the exercise library */}
            {error && (
                <div
                    ref={errorRef}
                    className={styles.pageError}
                    role="alert"
                >
                    <span>Error: {error}</span>

                    <button
                        type="button"
                        className={styles.dismissErrorButton}
                        onClick={() => setError("")}
                        aria-label="Dismiss error"
                    >
                        ×
                    </button>
                </div>
            )}

            <header className={styles.exercisesHeader}>
                <h1>Exercises</h1>
                <p>Browse and manage your exercises.</p>
            </header>

            <section
                className={styles.exerciseFormSection}
                ref={exerciseFormRef}
            >
                <ExerciseForm
                    key={`${editingExercise?.id ?? "new"}-${formKey}`}
                    user={user}
                    bodyParts={bodyParts}
                    editingExercise={editingExercise}
                    onSave={handleSave}
                    onCancel={handleFormClose}
                />
            </section>

            <section className={styles.exerciseListSection}>
                <h2>Available exercises</h2>

                {/* Search and filter controls */}
                <div className={styles.exerciseFilters}>
                    <div className={styles.searchField}>
                        <label htmlFor="exerciseSearch">
                            Search by exercise name
                        </label>

                        <input
                            id="exerciseSearch"
                            type="search"
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                            placeholder="e.g. Military Press"
                        />
                    </div>

                    <div className={styles.bodyPartFilter}>
                        <label>Filter by body part</label>

                        <button
                            type="button"
                            className={styles.dropdownButton}
                            onClick={() =>
                                setBodyPartDropdownOpen((open) => !open)
                            }
                            aria-expanded={bodyPartDropdownOpen}
                        >
                            <span>
                                {selectedBodyPartIds.length === 0
                                    ? "Select body parts..."
                                    : `${selectedBodyPartIds.length} body part(s) selected`}
                            </span>

                            <span className={styles.dropdownArrow}>
                                {bodyPartDropdownOpen ? "▲" : "▼"}
                            </span>
                        </button>

                        {bodyPartDropdownOpen && (
                            <div className={styles.bodyPartDropdown}>
                                {bodyParts.map((bodyPart) => (
                                    <label
                                        key={bodyPart.id}
                                        className={styles.filterBodyPartOption}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedBodyPartIds.includes(
                                                String(bodyPart.id)
                                            )}
                                            onChange={() =>
                                                handleBodyPartFilterChange(
                                                    String(bodyPart.id)
                                                )
                                            }
                                        />

                                        <span
                                            className={styles.filterBodyPartColor}
                                            style={{
                                                backgroundColor: bodyPart.color
                                            }}
                                        />

                                        {bodyPart.name}
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Show only exercises owned by the user */}
                    <label className={styles.ownedExercisesFilter}>
                        <input
                            type="checkbox"
                            checked={showOnlyMyExercises}
                            onChange={(event) =>
                                setShowOnlyMyExercises(event.target.checked)
                            }
                        />

                        <span>Show only my exercises</span>
                    </label>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            className={styles.clearFiltersButton}
                            onClick={handleClearFilters}
                        >
                            Clear filters
                        </button>
                    )}
                </div>

                <p className={styles.resultCount}>
                    {filteredExercises.length} of {exercises.length} exercises
                    {hasActiveFilters ? " found" : " available"}
                </p>

                {filteredExercises.length === 0 ? (
                    <p className={styles.emptyMessage}>
                        No exercises match your search. Try changing or clearing
                        your filters.
                    </p>
                ) : (
                    <div className={styles.exerciseGrid}>
                        {filteredExercises.map((exercise) => (
                            <ExerciseCard
                                key={exercise.id}
                                exercise={exercise}
                                onEdit={setEditingExercise}
                                onDelete={handleDeleteExercise}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Exercises;
