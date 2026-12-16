import styles from "./NoteList.module.css";

function parseDate(date) {
    if (!date) {
        return null;
    }

    let parsedDate;

    if (Array.isArray(date)) {
        const [year, month, day, hours = 0, minutes = 0, seconds = 0] = date;

        parsedDate = new Date(
            year,
            month - 1,
            day,
            hours,
            minutes,
            seconds
        );
    } else {
        parsedDate = new Date(date);
    }

    if (Number.isNaN(parsedDate.getTime())) {
        return null;
    }

    return parsedDate;
}

function formatDate(date) {
    const parsedDate = parseDate(date);

    if (!parsedDate) {
        return "Unknown date";
    }

    return parsedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function NoteList({
    notes,
    activeProfile,
    onEdit,
    onDelete
}) {
    const filteredNotes = notes
        .filter(
            (note) => note.profileId === activeProfile.id
        )
        .sort((a, b) => {
            const dateA = parseDate(a.createdAt)?.getTime() ?? 0;
            const dateB = parseDate(b.createdAt)?.getTime() ?? 0;

            return dateB - dateA;
        });

    return (
        <div className={styles.noteList}>
            <h2>Your notes</h2>

            {filteredNotes.length === 0 ? (
                <p className={styles.emptyMessage}>
                    No notes found yet.
                </p>
            ) : (
                <div className={styles.noteGrid}>
                    {filteredNotes.map((note) => (
                        <article
                            key={note.id}
                            className={styles.noteCard}
                        >
                            <h3>{note.title}</h3>

                            <p className={styles.noteText}>
                                {note.text}
                            </p>

                            <p className={styles.noteDate}>
                                Created: {formatDate(note.createdAt)}
                            </p>

                            <div className={styles.noteActions}>
                                <button
                                    type="button"
                                    className={styles.editButton}
                                    onClick={() => onEdit(note)}
                                >
                                    Edit note
                                </button>

                                <button
                                    type="button"
                                    className={styles.deleteButton}
                                    onClick={() => onDelete(note)}
                                >
                                    Delete note
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export default NoteList;
