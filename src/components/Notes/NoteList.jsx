function formatDate(date) {
    if (!date) {
        return "Unknown date";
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
    const filteredNotes = notes.filter(
        (note) => note.profileId === activeProfile.id
    );

    return (
        <div>
            <h2>Your notes</h2>

            {filteredNotes.length === 0 ? (
                <p>No notes found yet.</p>
            ) : (
                filteredNotes.map((note) => (
                    <div key={note.id}>
                        <h3>{note.title}</h3>

                        <p>{note.text}</p>

                        <p>
                            Created: {formatDate(note.createdAt)}
                        </p>

                        <button onClick={() => onEdit(note)}>
                            Edit note
                        </button>

                        <button onClick={() => onDelete(note)}>
                            Delete note
                        </button>
                    </div>
                ))
            )}
        </div>
    );
}

export default NoteList;
