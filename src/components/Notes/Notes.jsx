import { useState, useEffect, useRef } from "react";

import NoteList from "./NoteList.jsx";
import NoteForm from "./NoteForm.jsx";

import {
    getNotes,
    deleteNote
} from "../../api/noteApi.js";

import styles from "./Notes.module.css";

function Notes({ notes, setNotes, activeProfile, user }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingNote, setEditingNote] = useState(null);

    // Reference to the note form, used for scrolling when editing
    const noteFormRef = useRef(null);

    // Scroll to the form when editing a note
    useEffect(() => {
        if (editingNote && noteFormRef.current) {
            noteFormRef.current.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [editingNote]);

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
        return (
            <div className={styles.notesPage}>
                <p>Please select a profile first.</p>
            </div>
        );
    }

    return (
        <div className={styles.notesPage}>
            <header className={styles.notesHeader}>
                <div>
                    <h1>My Notes</h1>
                    <p>Create and manage your training notes.</p>
                </div>

                <button
                    className={styles.createNoteButton}
                    type="button"
                    onClick={handleCreateClick}
                >
                    + Create new note
                </button>
            </header>

            {loading && (
                <p className={styles.notesInfo}>
                    Loading notes...
                </p>
            )}

            {error && (
                <p className={styles.notesError} role="alert">
                    Error: {error}
                </p>
            )}

            {showForm && (
                <div ref={noteFormRef}>
                    <NoteForm
                        key={editingNote ? editingNote.id : "new"}
                        activeProfile={activeProfile}
                        user={user}
                        setNotes={setNotes}
                        editingNote={editingNote}
                        onCancelEdit={handleCancelEdit}
                    />
                </div>
            )}

            <NoteList
                notes={notes}
                activeProfile={activeProfile}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />
        </div>
    );
}

export default Notes;
