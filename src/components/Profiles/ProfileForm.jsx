
import { useState } from "react";

function ProfileForm({
    profiles,
    setProfiles,
    activeProfile,
    setActiveProfile,
    editingProfile,
    setEditingProfile
}) {
    const [name, setName] = useState(editingProfile?.name ?? "");

    function handleSubmit(event) {
        event.preventDefault();

        if (editingProfile) {
            const updatedProfile = {
                ...editingProfile,
                name: name
            };

            setProfiles(
                profiles.map((profile) =>
                    profile.id === editingProfile.id
                        ? updatedProfile
                        : profile
                )
            );

            if (activeProfile.id === editingProfile.id) {
                setActiveProfile(updatedProfile);
            }

            setEditingProfile(null);
        } else {
            const newProfile = {
                id: Date.now(),
                name: name
            };

            setProfiles([...profiles, newProfile]);
            setActiveProfile(newProfile);
        }

        setName("");
    }

    return (
        <div>
            <h2>
                {editingProfile ? "Edit profile" : "Create a new profile"}
            </h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Profile name</label>

                    <input
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Enter profile name"
                        required
                    />
                </div>

                <button type="submit">
                    {editingProfile ? "Save changes" : "Save profile"}
                </button>

                {editingProfile && (
                    <button
                        type="button"
                        onClick={() => setEditingProfile(null)}
                    >
                        Cancel
                    </button>
                )}
            </form>
        </div>
    );
}

export default ProfileForm;
