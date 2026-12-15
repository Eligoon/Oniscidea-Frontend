import { useState } from "react";
import {
    createProfile,
    updateProfile
} from "../../api/profileApi.js";
import "./ProfileComponents.css";

function ProfileForm({
    profiles,
    setProfiles,
    activeProfile,
    setActiveProfile,
    editingProfile,
    setEditingProfile,
    token
}) {
    const [name, setName] = useState(editingProfile?.name ?? "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            if (editingProfile) {
                // Update the profile in the backend
                const updatedProfile = await updateProfile(
                    editingProfile.id,
                    name,
                    token
                );

                // Update the profiles in React state
                setProfiles(
                    profiles.map((profile) =>
                        profile.id === editingProfile.id
                            ? updatedProfile
                            : profile
                    )
                );

                // Update the active profile if it was edited
                if (activeProfile?.id === editingProfile.id) {
                    setActiveProfile(updatedProfile);
                }

                setEditingProfile(null);
            } else {
                // Create the profile in the backend
                const newProfile = await createProfile(name, token);

                // Add the new profile to React state
                setProfiles([...profiles, newProfile]);

                // Make the new profile active
                setActiveProfile(newProfile);
            }

            setName("");
        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="profile-form-card">
            <h2 className="profile-form-title">
                {editingProfile ? "Edit profile" : "Create a new profile"}
            </h2>

            <form className="profile-form" onSubmit={handleSubmit}>
                <div className="profile-form-field">
                    <label htmlFor="profile-name">Profile name</label>

                    <input
                        id="profile-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Enter profile name"
                        required
                        disabled={loading}
                    />
                </div>

                <div className="profile-form-actions">
                    <button
                        className="profile-save-button"
                        type="submit"
                        disabled={loading}
                    >
                        {loading
                            ? "Saving..."
                            : editingProfile
                                ? "Save changes"
                                : "Save profile"}
                    </button>

                    {editingProfile && (
                        <button
                            className="profile-cancel-button"
                            type="button"
                            onClick={() => setEditingProfile(null)}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    )}
                </div>

                {error && (
                    <p className="profile-error" role="alert">
                        {error}
                    </p>
                )}
            </form>
        </div>
    );
}

export default ProfileForm;
