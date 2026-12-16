import styles from "./TrainingProgramForm.module.css";

function TrainingProgramForm({
    programName,
    setProgramName,
    description,
    setDescription,
    editingProgramId,
    loading,
    error,
    onSubmit,
    onCancel
}) {
    return (
        <section className={styles.formSection}>
            <h2>
                {editingProgramId !== null
                    ? "Edit training program"
                    : "Create training program"}
            </h2>

            <form className={styles.form} onSubmit={onSubmit}>
                <div className={styles.field}>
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
                        required
                    />
                </div>

                <div className={styles.field}>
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

                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}

                <div className={styles.actions}>
                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : editingProgramId !== null
                                ? "Save changes"
                                : "Create program"}
                    </button>

                    {editingProgramId !== null && (
                        <button
                            type="button"
                            className={styles.cancelButton}
                            onClick={onCancel}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </section>
    );
}

export default TrainingProgramForm;
