import { useEffect, useRef } from "react";

import WorkoutCard from "./WorkoutCard.jsx";
import styles from "./WorkoutForm.module.css";

function WorkoutForm({
    exercises,
    actionError,
    finishingSession,
    onClose,
    onToggle,
    onUpdateSet,
    onSaveSet,
    onRemoveSet,
    onAddSet,
    onGetRecommendation,
    onAcceptRecommendation,
    onIgnoreRecommendation,
    onFinishWorkout
}) {
    const errorRef = useRef(null);

    // Automatically scroll to the error when one appears
    useEffect(() => {
        if (actionError && errorRef.current) {
            errorRef.current.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        }
    }, [actionError]);

    return (
        <div className={styles.overlay}>
            <div className={styles.panel}>
                <header className={styles.header}>
                    <div>
                        <p className={styles.eyebrow}>WORKOUT</p>
                        <h2>Training session</h2>

                        <p className={styles.subtitle}>
                            Log as much or as little as you like.
                        </p>
                    </div>

                    <button
                        className={styles.closeButton}
                        onClick={onClose}
                        aria-label="Close workout"
                    >
                        ×
                    </button>
                </header>

                {actionError && (
                    <p
                        ref={errorRef}
                        className={styles.error}
                        role="alert"
                    >
                        {actionError}
                    </p>
                )}

                {exercises.length === 0 ? (
                    <p className={styles.emptyMessage}>
                        This training program has no exercises yet.
                    </p>
                ) : (
                    <div className={styles.exerciseList}>
                        {exercises.map((exercise, exerciseIndex) => (
                            <WorkoutCard
                                key={exercise.id ?? exercise.exerciseId}
                                exercise={exercise}
                                exerciseIndex={exerciseIndex}
                                onToggle={onToggle}
                                onUpdateSet={onUpdateSet}
                                onSaveSet={onSaveSet}
                                onRemoveSet={onRemoveSet}
                                onAddSet={onAddSet}
                                onGetRecommendation={onGetRecommendation}
                                onAcceptRecommendation={onAcceptRecommendation}
                                onIgnoreRecommendation={onIgnoreRecommendation}
                            />
                        ))}
                    </div>
                )}

                <footer className={styles.footer}>
                    <button
                        className={styles.finishButton}
                        onClick={onFinishWorkout}
                        disabled={finishingSession}
                    >
                        {finishingSession
                            ? "Finishing..."
                            : "Finish workout"}
                    </button>
                </footer>
            </div>
        </div>
    );
}

export default WorkoutForm;
