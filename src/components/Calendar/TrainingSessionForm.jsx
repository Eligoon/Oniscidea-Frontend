function TrainingSessionForm() {
    return (
        <div>
            <h2>Create or edit training session</h2>

            <form>
                <div>
                    <label>Training name</label>
                    <input
                        type="text"
                        placeholder="Enter training name"
                    />
                </div>

                <div>
                    <label>Date</label>
                    <input type="date" />
                </div>

                <div>
                    <label>Start time</label>
                    <input type="time" />
                </div>

                <div>
                    <label>End time</label>
                    <input type="time" />
                </div>

                <div>
                    <label>Description</label>
                    <textarea
                        placeholder="Describe your training session"
                    />
                </div>

                <button type="submit">
                    Save training session
                </button>
            </form>
        </div>
    );
}

export default TrainingSessionForm;