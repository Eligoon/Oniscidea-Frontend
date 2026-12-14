import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getTrainingProgram } from "../../api/trainingProgramApi.js";

function TrainingProgramDetails({ user }) {
    const { id } = useParams();

    const [program, setProgram] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function fetchProgram() {
            try {
                setLoading(true);
                setError("");

                const data = await getTrainingProgram(id, user.token);

                if (!cancelled) {
                    setProgram(data);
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

        fetchProgram();

        return () => {
            cancelled = true;
        };
    }, [id, user.token]);

    if (loading) {
        return <p>Loading training program...</p>;
    }

    if (error) {
        return <p>Error: {error}</p>;
    }

    if (!program) {
        return <p>Training program not found.</p>;
    }

    return (
        <div>
            <h1>{program.name}</h1>

            <p>{program.description || "No description available."}</p>

            <Link to="/training-programs">
                Back to training programs
            </Link>
        </div>
    );
}

export default TrainingProgramDetails;
