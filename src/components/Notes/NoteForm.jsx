function NoteForm() {
    return (
        <div>
            <h2>Create or edit note</h2>

            <form>
                <div>
                    <label>Note title</label>
                    <input
                        type="text"
                        placeholder="Enter note title"
                    />
                </div>

                <div>
                    <label>Note content</label>
                    <textarea
                        placeholder="Write your training notes here..."
                    />
                </div>

                <div>
                    <label>Profile</label>
                    <select>
                        <option>Personal</option>
                        <option>Professional</option>
                    </select>
                </div>

                <button type="submit">
                    Save note
                </button>
            </form>
        </div>
    );
}

export default NoteForm;