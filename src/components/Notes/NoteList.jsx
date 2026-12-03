function NoteList({ notes, activeProfile }) {

    const filteredNotes = notes.filter(
        (note) => note.profileId === activeProfile.id
    );

    return (
        <div>
            <h2>Your notes</h2>

            {filteredNotes.map((note) => (
                <div key={note.id}>
                    <h3>{note.title}</h3>

                    <p>{note.content}</p>

                    <p>Date: {note.date}</p>

                    <button>Edit note</button>
                    <button>Delete note</button>
                </div>
            ))}
        </div>
    );
}

export default NoteList;