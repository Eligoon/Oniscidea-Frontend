import { useState, useEffect } from "react";

import NoteList from "./NoteList.jsx";
import NoteForm from "./NoteForm.jsx";

import {
    getNotes,
    deleteNote
} from "../../api/noteApi.js";

function Notes({ notes, setNotes, activeProfile, user }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingNote, setEditingNote] = useState(null);

    // Load notes from the backend
    useEffect(() => {
        let cancelled = false;

        async function fetchNotes() {
            try {
                setLoading(true);
                setError("");

                const data = await getNotes(user.token);

                if (!cancelled) {
                    setNotes(data);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        if (user?.token) {
            fetchNotes();
        }

        return () => {
            cancelled = true;
        };
    }, [user, setNotes]);

    // Open the form for creating a note
    function handleCreateClick() {
        setEditingNote(null);
        setShowForm(true);
    }

    // Open the form for editing a note
    function handleEdit(note) {
        setEditingNote(note);
        setShowForm(true);
    }

    // Close the form
    function handleCancelEdit() {
        setEditingNote(null);
        setShowForm(false);
    }

    // Delete a note
    async function handleDelete(note) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this note?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setError("");

            await deleteNote(note.id, user.token);

            setNotes((previousNotes) =>
                previousNotes.filter(
                    (item) => item.id !== note.id
                )
            );
        } catch (error) {
            setError(error.message);
        }
    }

    if (!activeProfile) {
        return <p>Please select a profile first.</p>;
    }

    return (
        <div>
            <h1>My Notes</h1>

            <p>Create and manage your training notes.</p>

            <button
                type="button"
                onClick={handleCreateClick}
            >
                Create new note
            </button>

            {loading && <p>Loading notes...</p>}

            {error && <p>Error: {error}</p>}

            <NoteList
                notes={notes}
                activeProfile={activeProfile}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            {showForm && (
                <NoteForm
                    key={editingNote ? editingNote.id : "new"}
                    activeProfile={activeProfile}
                    user={user}
                    setNotes={setNotes}
                    editingNote={editingNote}
                    onCancelEdit={handleCancelEdit}
                />
            )}
        </div>
    );
}

export default Notes;
