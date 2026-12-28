
import Header from "../components/Header";
import HeroSection from "../components/HeroSection";
import Statistics from "../components/Statistics";
import Leaderboard from "../components/Leaderboard";
import PlayerName from "../components/PlayerName";

function Home() {
    return (
        <>
            <Header />
            <PlayerName/>
            <HeroSection />
            <Statistics />
            <Leaderboard />
        </>
    );
}

export default Home;
