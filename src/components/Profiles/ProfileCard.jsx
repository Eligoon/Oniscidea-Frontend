import { useState } from "react";
import { deleteProfile } from "../../api/profileApi.js";
import "./ProfileComponents.css";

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
        <article className={`profile-card ${isActive ? "profile-card-active" : ""}`}>
            <div className="profile-card-header">
                <h2>{profile.name}</h2>

                <span className={isActive ? "profile-status-active" : "profile-status-inactive"}>
                    {isActive ? "Active profile" : "Inactive profile"}
                </span>
            </div>

            <div className="profile-card-actions">
                <button
                    className="profile-edit-button"
                    onClick={() => setEditingProfile(profile)}
                    disabled={loading}
                >
                    Edit profile
                </button>

                <button
                    className="profile-switch-button"
                    onClick={() => setActiveProfile(profile)}
                    disabled={isActive || loading}
                >
                    {isActive ? "Current profile" : "Switch profile"}
                </button>

                <button
                    className="profile-delete-button"
                    onClick={handleDelete}
                    disabled={isLastProfile || loading}
                >
                    {loading ? "Deleting..." : "Delete profile"}
                </button>
            </div>

            {isLastProfile && (
                <p className="profile-info">
                    You cannot delete your last remaining profile.
                </p>
            )}

            {error && (
                <p className="profile-error" role="alert">
                    {error}
                </p>
            )}
        </article>
    );
}

export default ProfileCard;
