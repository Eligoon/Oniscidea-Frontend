
import { useState } from "react";
import ProfileCard from "./ProfileCard.jsx";
import ProfileForm from "./ProfileForm.jsx";

function Profiles({
    profiles,
    setProfiles,
    activeProfile,
    setActiveProfile,
    user
}) {
    const [editingProfile, setEditingProfile] = useState(null);

    return (
        <div>
            <h1>My Profiles</h1>

            <p>Manage your training profiles.</p>

            <button onClick={() => setEditingProfile(null)}>
                Create new profile
            </button>

            {profiles.map((profile) => (
                <ProfileCard
                    key={profile.id}
                    profile={profile}
                    profiles={profiles}
                    setProfiles={setProfiles}
                    activeProfile={activeProfile}
                    setActiveProfile={setActiveProfile}
                    setEditingProfile={setEditingProfile}
                    token={user.token}
                />
            ))}

            <ProfileForm
                key={editingProfile?.id ?? "new"}
                profiles={profiles}
                setProfiles={setProfiles}
                activeProfile={activeProfile}
                setActiveProfile={setActiveProfile}
                editingProfile={editingProfile}
                setEditingProfile={setEditingProfile}
                token={user.token}
            />
        </div>
    );
}

export default Profiles;
