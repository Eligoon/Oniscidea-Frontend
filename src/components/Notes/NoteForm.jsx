import { useState } from "react";

import {
    createNote,
    updateNote
} from "../../api/noteApi.js";

import styles from "./NoteForm.module.css";

function NoteForm({
    activeProfile,
    user,
    setNotes,
    editingNote,
    onCancelEdit
}) {
    const [title, setTitle] = useState(
        editingNote?.title || ""
    );

    const [text, setText] = useState(
        editingNote?.text || ""
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        if (!title.trim() || !text.trim()) {
            setError("Please enter both a title and note text.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            if (editingNote) {
                const updatedNote = await updateNote(
                    editingNote.id,
                    title.trim(),
                    text.trim(),
                    user.token
                );

                setNotes((previousNotes) =>
                    previousNotes.map((note) =>
                        note.id === editingNote.id
                            ? updatedNote
                            : note
                    )
                );

                onCancelEdit();
            } else {
                const newNote = await createNote(
                    title.trim(),
                    text.trim(),
                    activeProfile.id,
                    user.token
                );

                setNotes((previousNotes) => [
                    ...previousNotes,
                    newNote
                ]);

                setTitle("");
                setText("");
            }

            setSuccess(
                editingNote
                    ? "Note updated successfully!"
                    : "Note created successfully!"
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className={styles.noteFormSection}>
            <h2>
                {editingNote
                    ? "Edit note"
                    : "Create new note"}
            </h2>

            <form
                className={styles.noteForm}
                onSubmit={handleSubmit}
            >
                <div className={styles.formField}>
                    <label htmlFor="noteTitle">
                        Note title
                    </label>

                    <input
                        id="noteTitle"
                        type="text"
                        value={title}
                        onChange={(event) =>
                            setTitle(event.target.value)
                        }
                        placeholder="Enter note title"
                        disabled={loading}
                    />
                </div>

                <div className={styles.formField}>
                    <label htmlFor="noteText">
                        Note content
                    </label>

                    <textarea
                        id="noteText"
                        value={text}
                        onChange={(event) =>
                            setText(event.target.value)
                        }
                        placeholder="Write your training notes here..."
                        disabled={loading}
                    />
                </div>

                <div className={styles.formActions}>
                    <button
                        className={styles.saveButton}
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Please wait..."
                            : editingNote
                                ? "Save changes"
                                : "Create note"}
                    </button>

                    {editingNote && (
                        <button
                            className={styles.cancelButton}
                            type="button"
                            onClick={onCancelEdit}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>

            {error && (
                <p className={styles.formError} role="alert">
                    Error: {error}
                </p>
            )}

            {success && (
                <p className={styles.formSuccess} role="status">
                    {success}
                </p>
            )}
        </section>
    );
}

export default NoteForm;
