import { useState, useRef, useEffect } from "react";
import ProfileCard from "./ProfileCard.jsx";
import ProfileForm from "./ProfileForm.jsx";
import "./Profiles.css";

function Profiles({
    profiles,
    setProfiles,
    activeProfile,
    setActiveProfile,
    user
}) {
    const [editingProfile, setEditingProfile] = useState(null);

    // Reference to the profile form
    const profileFormRef = useRef(null);

    // Scroll down after React has updated the form
    useEffect(() => {
        if (editingProfile) {
            profileFormRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    }, [editingProfile]);

    // Reset the form to create a new profile
    function handleCreateProfile() {
        setEditingProfile(null);

        profileFormRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    return (
        <div className="profiles-page">
            <header className="profiles-header">
                <h1>My Profiles</h1>
                <p>Manage your training profiles.</p>
            </header>

            <button
                className="profiles-create-button"
                onClick={handleCreateProfile}
            >
                Create new profile
            </button>

            <section className="profiles-list">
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
            </section>

            <section
                className="profiles-form-section"
                ref={profileFormRef}
            >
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
            </section>
        </div>
    );
}

export default Profiles;
