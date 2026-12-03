import TrainingSessionList from "./TrainingSessionList.jsx";
import TrainingSessionForm from "./TrainingSessionForm.jsx";

function Calendar({ trainingSessions, activeProfile }) {
    return (
        <div>
            <h1>Training Calendar</h1>

            <p>
                View and manage your training sessions.
            </p>

            <button>
                Create training session
            </button>

            <TrainingSessionList
    trainingSessions={trainingSessions}
    activeProfile={activeProfile}
/>

            <TrainingSessionForm />
        </div>
    );
}

export default Calendar;