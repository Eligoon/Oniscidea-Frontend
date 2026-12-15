
function ExerciseCard({ exercise, onEdit, onDelete }) {
    return (
        <div>
            <h3>{exercise.name}</h3>
            <p>{exercise.description}</p>

            {exercise.bodyParts?.length > 0 && (
                <div>
                    {exercise.bodyParts.map((bodyPart) => (
                        <span
                            key={bodyPart.id}
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "5px",
                                marginRight: "12px"
                            }}
                        >
                            <span
                                style={{
                                    width: "10px",
                                    height: "10px",
                                    borderRadius: "50%",
                                    backgroundColor: bodyPart.color
                                }}
                            />
                            {bodyPart.name}
                        </span>
                    ))}
                </div>
            )}

            {exercise.custom === true && (
                <div>
                    <button onClick={() => onEdit(exercise)}>
                        Edit
                    </button>

                    <button onClick={() => onDelete(exercise)}>
                        Delete
                    </button>
                </div>
            )}
        </div>
    );
}

export default ExerciseCard;
