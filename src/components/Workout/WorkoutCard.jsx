import styles from "./WorkoutCard.module.css";

function WorkoutCard({
    exercise,
    exerciseIndex,
    onToggle,
    onUpdateSet,
    onSaveSet,
    onRemoveSet,
    onAddSet,
    onGetRecommendation,
    onAcceptRecommendation,
    onIgnoreRecommendation
}) {
    return (
        <section className={styles.exerciseCard}>
            <button
                className={styles.exerciseHeading}
                onClick={() => onToggle(exerciseIndex)}
            >
                <span>
                    <strong>
                        {exercise.exerciseOrder}. {exercise.exerciseName}
                    </strong>

                    <small>
                        Planned: {exercise.plannedSets ?? "—"}
                        {" × "}
                        {exercise.plannedReps ?? "—"}
                        {" reps"}

                        {exercise.plannedWeight != null &&
                            ` · ${exercise.plannedWeight} kg`}

                        {exercise.targetRir !== null &&
                            exercise.targetRir !== undefined &&
                            ` · Target RIR ${exercise.targetRir}`}
                    </small>
                </span>

                <span>
                    {exercise.expanded ? "−" : "+"}
                </span>
            </button>

            {exercise.expanded && (
                <div className={styles.exerciseContent}>
                    {exercise.restSeconds > 0 && (
                        <p className={styles.restInfo}>
                            Planned rest: {exercise.restSeconds}s
                        </p>
                    )}

                    <div className={styles.setHeader}>
                        <span>Set</span>
                        <span>Weight (kg)</span>
                        <span>Reps</span>
                        <span>Actual RIR</span>
                        <span>Done</span>
                        <span></span>
                    </div>

                    {exercise.sets.map((set, setIndex) => (
                        <div
                            className={styles.setRow}
                            key={
                                set.id ??
                                `${exercise.exerciseId}-${set.setNumber}`
                            }
                        >
                            <span className={styles.setNumber}>
                                {set.setNumber}
                            </span>

                            <input
                                type="number"
                                min="0"
                                step="0.5"
                                placeholder="—"
                                value={set.weight}
                                onChange={(event) =>
                                    onUpdateSet(
                                        exerciseIndex,
                                        setIndex,
                                        { weight: event.target.value }
                                    )
                                }
                                aria-label={`Set ${set.setNumber} weight`}
                            />

                            <input
                                type="number"
                                min="0"
                                step="1"
                                placeholder="—"
                                value={set.reps}
                                onChange={(event) =>
                                    onUpdateSet(
                                        exerciseIndex,
                                        setIndex,
                                        { reps: event.target.value }
                                    )
                                }
                                aria-label={`Set ${set.setNumber} reps`}
                            />

                            <select
                                value={set.rir}
                                onChange={(event) =>
                                    onUpdateSet(
                                        exerciseIndex,
                                        setIndex,
                                        { rir: event.target.value }
                                    )
                                }
                                aria-label={`Set ${set.setNumber} actual RIR`}
                            >
                                <option value="">—</option>
                                <option value="0">0</option>
                                <option value="1">1</option>
                                <option value="2">2</option>
                                <option value="3">3</option>
                                <option value="4">4+</option>
                            </select>

                            <input
                                type="checkbox"
                                checked={set.completed}
                                onChange={(event) =>
                                    onUpdateSet(
                                        exerciseIndex,
                                        setIndex,
                                        { completed: event.target.checked }
                                    )
                                }
                                aria-label={`Set ${set.setNumber} completed`}
                            />

                            <button
                                className={styles.deleteSetButton}
                                onClick={() =>
                                    onRemoveSet(exerciseIndex, setIndex)
                                }
                                aria-label={`Delete set ${set.setNumber}`}
                            >
                                ×
                            </button>

                            <div className={styles.setActions}>
                                <button
                                    className={styles.saveSetButton}
                                    onClick={() =>
                                        onSaveSet(exerciseIndex, setIndex)
                                    }
                                    disabled={set.saving}
                                >
                                    {set.saving
                                        ? "Saving..."
                                        : set.id
                                            ? "Update"
                                            : "Save set"}
                                </button>
                            </div>
                        </div>
                    ))}

                    <button
                        className={styles.addSetButton}
                        onClick={() => onAddSet(exerciseIndex)}
                    >
                        + Add another set
                    </button>

                    <div className={styles.recommendationArea}>
                        <button
                            className={styles.recommendationButton}
                            onClick={() => onGetRecommendation(exerciseIndex)}
                            disabled={exercise.loadingRecommendation}
                        >
                            {exercise.loadingRecommendation
                                ? "Calculating..."
                                : "Get weight recommendation"}
                        </button>

                        {exercise.recommendationError && (
                            <p className={styles.error}>
                                {exercise.recommendationError}
                            </p>
                        )}

                        {exercise.recommendation && (
                            <div className={styles.recommendation}>
                                <strong>Weight recommendation</strong>

                                <p>
                                    {exercise.recommendation.recommendation}
                                </p>

                                {exercise.recommendation.recommendedWeight != null && (
                                    <>
                                        <p>
                                            Suggested weight:{" "}
                                            <strong>
                                                {exercise.recommendation.recommendedWeight} kg
                                            </strong>
                                        </p>

                                        <div className={styles.recommendationActions}>
                                            <button
                                                onClick={() =>
                                                    onAcceptRecommendation(exerciseIndex)
                                                }
                                                disabled={exercise.acceptingRecommendation}
                                            >
                                                {exercise.acceptingRecommendation
                                                    ? "Accepting..."
                                                    : "Accept"}
                                            </button>

                                            <button
                                                onClick={() =>
                                                    onIgnoreRecommendation(exerciseIndex)
                                                }
                                            >
                                                Ignore
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}

export default WorkoutCard;
