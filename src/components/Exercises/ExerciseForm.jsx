import { useState } from "react";
import {
    createExercise,
    updateExercise
} from "../../api/exerciseApi.js";
import {
    addBodyPartToExercise,
    removeBodyPartFromExercise
} from "../../api/bodyPartApi.js";

import styles from "./ExerciseForm.module.css";

function ExerciseForm({
    user,
    bodyParts,
    editingExercise,
    onSave,
    onCancel,
    showCancelButton = false
}) {
    const [exerciseName, setExerciseName] = useState(
        editingExercise?.name || ""
    );

    const [exerciseDescription, setExerciseDescription] = useState(
        editingExercise?.description || ""
    );

    const [selectedBodyParts, setSelectedBodyParts] = useState(
        editingExercise?.bodyParts?.map((bodyPart) => bodyPart.id) || []
    );

    const [formError, setFormError] = useState("");
    const [formSuccess, setFormSuccess] = useState("");
    const [saving, setSaving] = useState(false);

    // Add or remove a body part from the selected list
    function handleBodyPartChange(bodyPartId) {
        setSelectedBodyParts((currentSelection) => {
            if (currentSelection.includes(bodyPartId)) {
                return currentSelection.filter(
                    (id) => id !== bodyPartId
                );
            }

            return [...currentSelection, bodyPartId];
        });
    }

    // Create a new exercise or update an existing one
    async function handleSubmit(event) {
        event.preventDefault();

        setFormError("");
        setFormSuccess("");

        if (!exerciseName.trim()) {
            setFormError("Please enter an exercise name.");
            return;
        }

        try {
            setSaving(true);

            let exercise;

            if (editingExercise) {
                // Update the exercise details
                exercise = await updateExercise(
                    editingExercise.id,
                    exerciseName.trim(),
                    exerciseDescription.trim(),
                    user.token
                );

                // Compare the old and new body part selections
                const oldBodyPartIds = editingExercise.bodyParts?.map(
                    (bodyPart) => bodyPart.id
                ) || [];

                const bodyPartsToAdd = selectedBodyParts.filter(
                    (id) => !oldBodyPartIds.includes(id)
                );

                const bodyPartsToRemove = oldBodyPartIds.filter(
                    (id) => !selectedBodyParts.includes(id)
                );

                // Add newly selected body parts
                for (const bodyPartId of bodyPartsToAdd) {
                    await addBodyPartToExercise(
                        editingExercise.id,
                        bodyPartId,
                        user.token
                    );
                }

                // Remove deselected body parts
                for (const bodyPartId of bodyPartsToRemove) {
                    await removeBodyPartFromExercise(
                        editingExercise.id,
                        bodyPartId,
                        user.token
                    );
                }

                setFormSuccess("Exercise updated successfully!");
            } else {
                // First create the exercise
                exercise = await createExercise(
                    exerciseName.trim(),
                    exerciseDescription.trim(),
                    user.token
                );

                // Then assign the selected body parts
                for (const bodyPartId of selectedBodyParts) {
                    await addBodyPartToExercise(
                        exercise.id,
                        bodyPartId,
                        user.token
                    );
                }

                setFormSuccess("Exercise created successfully!");
            }

            // Pass the saved exercise back to the parent component
            await onSave(exercise);

        } catch (error) {
            setFormError(error.message);
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className={styles.exerciseForm}>
            <h2>
                {editingExercise ? "Edit exercise" : "Create a custom exercise"}
            </h2>

            <form onSubmit={handleSubmit}>
                <div className={styles.formField}>
                    <label htmlFor="exerciseName">
                        Exercise name
                    </label>

                    <input
                        id="exerciseName"
                        type="text"
                        value={exerciseName}
                        onChange={(event) =>
                            setExerciseName(event.target.value)
                        }
                        placeholder="e.g. Dumbbell shoulder press"
                        disabled={saving}
                    />
                </div>

                <div className={styles.formField}>
                    <label htmlFor="exerciseDescription">
                        Description
                    </label>

                    <textarea
                        id="exerciseDescription"
                        value={exerciseDescription}
                        onChange={(event) =>
                            setExerciseDescription(event.target.value)
                        }
                        placeholder="Describe how to perform the exercise..."
                        disabled={saving}
                    />
                </div>

                <div className={styles.bodyPartsSection}>
                    <h3>Targeted body parts</h3>

                    <div className={styles.bodyPartsList}>
                        {bodyParts.map((bodyPart) => (
                            <label
                                key={bodyPart.id}
                                className={styles.bodyPartOption}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedBodyParts.includes(bodyPart.id)}
                                    onChange={() =>
                                        handleBodyPartChange(bodyPart.id)
                                    }
                                    disabled={saving}
                                />

                                <span
                                    className={styles.bodyPartColor}
                                    style={{
                                        backgroundColor: bodyPart.color
                                    }}
                                />

                                {bodyPart.name}
                            </label>
                        ))}
                    </div>
                </div>

                {formError && (
                    <p className={styles.formError} role="alert">
                        {formError}
                    </p>
                )}

                {formSuccess && (
                    <p className={styles.formSuccess} role="status">
                        {formSuccess}
                    </p>
                )}

                <div className={styles.formActions}>
                    <button
                        className={styles.saveButton}
                        type="submit"
                        disabled={saving}
                    >
                        {saving
                            ? "Saving..."
                            : editingExercise
                                ? "Save changes"
                                : "Create exercise"}
                    </button>

                    {(editingExercise || showCancelButton) && onCancel && (
                        <button
                            className={styles.cancelButton}
                            type="button"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </section>
    );
}

export default ExerciseForm;
