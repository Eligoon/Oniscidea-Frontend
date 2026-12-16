import styles from "./ExerciseCard.module.css";

function ExerciseCard({ exercise, onEdit, onDelete }) {
    return (
        <article className={styles.exerciseCard}>
            <div className={styles.cardContent}>
                <h3 className={styles.exerciseName}>
                    {exercise.name}
                </h3>

                <p className={styles.exerciseDescription}>
                    {exercise.description}
                </p>

                {exercise.bodyParts?.length > 0 && (
                    <div className={styles.bodyParts}>
                        {exercise.bodyParts.map((bodyPart) => (
                            <span
                                key={bodyPart.id}
                                className={styles.bodyPartLabel}
                                style={{
                                    "--body-part-color": bodyPart.color
                                }}
                            >
                                <span
                                    className={styles.bodyPartDot}
                                />
                                {bodyPart.name}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {exercise.custom === true && (
                <div className={styles.cardActions}>
                    <button
                        type="button"
                        className={styles.editButton}
                        onClick={() => onEdit(exercise)}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => onDelete(exercise)}
                    >
                        Delete
                    </button>
                </div>
            )}
        </article>
    );
}

export default ExerciseCard;
