import NoteList from "./NoteList.jsx";
import NoteForm from "./NoteForm.jsx";

function Notes({ notes, activeProfile }) {
    return (
        <div>
            <h1>My Notes</h1>

            <p>
                Create and manage your training notes.
            </p>

            <button>
                Create new note
            </button>

            <NoteList
    notes={notes}
    activeProfile={activeProfile}
/>

            <NoteForm />
        </div>
    );
}

export default Notes;