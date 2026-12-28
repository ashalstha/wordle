import "./Leaderboard.css";

function Leaderboard() {
    const players = JSON.parse(localStorage.getItem("players")) || [];

    const topPlayers = [...players]
        .sort((a, b) => b.totalPoints - a.totalPoints)
        .slice(0, 10);

    return (
        <section className="leaderboard">
            <h2>🏆 Top 10 Players</h2>

            {topPlayers.length === 0 ? (
                <p>No players yet. Play a game to enter the leaderboard!</p>
            ) : (
                <div className="leaderboard-list">
                    {topPlayers.map((player, index) => (
                        <div className="leaderboard-item" key={player.name}>
                            <span className="rank">#{index + 1}</span>

                            <span className="player-name">
                                {player.name}
                            </span>

                            <span className="player-points">
                                {player.totalPoints} Points
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

export default Leaderboard;