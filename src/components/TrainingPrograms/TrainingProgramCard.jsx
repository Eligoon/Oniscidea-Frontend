import { Link } from "react-router-dom";
import styles from "./TrainingProgramCard.module.css";

function TrainingProgramCard({ program, loading, onEdit, onDelete }) {
    return (
        <article className={styles.card}>
            <div>
                <h3>
                    <Link
                        className={styles.programLink}
                        to={`/training-programs/${program.id}`}
                    >
                        {program.name}
                    </Link>
                </h3>

                <p className={styles.description}>
                    {program.description || "No description available."}
                </p>
            </div>

            <div className={styles.actions}>
                <Link
                    className={styles.detailsButton}
                    to={`/training-programs/${program.id}`}
                >
                    View details
                </Link>

                <button
                    type="button"
                    className={styles.editButton}
                    onClick={() => onEdit(program)}
                    disabled={loading}
                >
                    Edit
                </button>

                <button
                    type="button"
                    className={styles.deleteButton}
                    onClick={() => onDelete(program.id)}
                    disabled={loading}
                >
                    Delete
                </button>
            </div>
        </article>
    );
}

export default TrainingProgramCard;
