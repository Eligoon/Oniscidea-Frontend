function ProfileCard({
    profile,
    activeProfile,
    setActiveProfile,
    setEditingProfile
}) {
    const isActive = activeProfile.id === profile.id;

    return (
        <div>
            <h2>{profile.name}</h2>

            <p>
                Status: {isActive ? "Active profile" : "Inactive profile"}
            </p>

            <button onClick={() => setEditingProfile(profile)}>
                Edit profile
            </button>

            <button
                onClick={() => setActiveProfile(profile)}
                disabled={isActive}
            >
                Switch profile
            </button>
        </div>
    );
}

export default ProfileCard;