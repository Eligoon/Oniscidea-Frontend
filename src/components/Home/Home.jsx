
import logo from "../../assets/Oniscidea logo.svg";
import "./Home.css";

function Home() {
    return (
        <main className="home-page">
            <section className="home-hero">
                <img
                    src={logo}
                    alt="Oniscidea logo"
                    className="home-logo"
                />

                <h1>Welcome to Oniscidea!</h1>

                <p className="home-intro">
                    Manage your training, profiles and notes
                    all in one place.
                </p>
            </section>

            <section className="home-dashboard">
                <h2>Your dashboard</h2>

                <p>
                    Here you will get an overview of your
                    training activities.
                </p>
            </section>
        </main>
    );
}

export default Home;
