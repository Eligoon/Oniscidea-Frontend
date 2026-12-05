import { useState } from "react";
import { deleteProfile } from "../../api/profileApi.js";

function ProfileCard({
    profile,
    activeProfile,
    setActiveProfile,
    setEditingProfile,
    profiles,
    setProfiles,
    token
}) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const isActive = activeProfile?.id === profile.id;
    const isLastProfile = profiles.length === 1;

    async function handleDelete() {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${profile.name}"?\n\n` +
            "This may also delete associated training programs, calendars and notes."
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setLoading(true);

        try {
            await deleteProfile(profile.id, token);

            const remainingProfiles = profiles.filter(
                (item) => item.id !== profile.id
            );

            setProfiles(remainingProfiles);

            if (isActive) {
                setActiveProfile(remainingProfiles[0]);
            }
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h2>{profile.name}</h2>

            <p>
                Status: {isActive ? "Active profile" : "Inactive profile"}
            </p>

            <button
                onClick={() => setEditingProfile(profile)}
                disabled={loading}
            >
                Edit profile
            </button>

            <button
                onClick={() => setActiveProfile(profile)}
                disabled={isActive || loading}
            >
                Switch profile
            </button>

            <button
                onClick={handleDelete}
                disabled={isLastProfile || loading}
            >
                {loading ? "Deleting..." : "Delete profile"}
            </button>

            {isLastProfile && (
                <p>You cannot delete your last remaining profile.</p>
            )}

            {error && <p>{error}</p>}
        </div>
    );
}

export default ProfileCard;
