
import { useState, useEffect } from "react";
import "./Statistics.css";

const defaultStats = {
    totalGames: 0,
    wins: 0,
    losses: 0,
    totalPoints: 0,
    totalWinningGuesses: 0,
    currentStreak: 0,
    bestStreak: 0
};

function getSavedStats() {
    try {
        const saved = localStorage.getItem("wordleStats");

        return saved
            ? { ...defaultStats, ...JSON.parse(saved) }
            : defaultStats;
    } catch {
        return defaultStats;
    }
}

const Statistics = () => {

    const [stats, setStats] = useState(getSavedStats);

    // Refresh statistics when the homepage is opened
    useEffect(() => {
        setStats(getSavedStats());
    }, []);

    const winRate = stats.totalGames > 0
        ? ((stats.wins / stats.totalGames) * 100).toFixed(1)
        : "0";

    const averageGuesses = stats.wins > 0
        ? (stats.totalWinningGuesses / stats.wins).toFixed(1)
        : "0";

    const statistics = [
        {
            icon: "🔥",
            title: "Current Streak",
            value: stats.currentStreak
        },
        {
            icon: "🏆",
            title: "Best Streak",
            value: stats.bestStreak
        },
        {
            icon: "🎮",
            title: "Games Played",
            value: stats.totalGames
        },
        {
            icon: "📊",
            title: "Win Rate",
            value: `${winRate}%`
        },
        {
            icon: "⭐",
            title: "Total Points",
            value: stats.totalPoints
        },
        {
            icon: "🥇",
            title: "Total Wins",
            value: stats.wins
        },
        {
            icon: "❌",
            title: "Total Losses",
            value: stats.losses
        },
        {
            icon: "🎯",
            title: "Average Guesses",
            value: averageGuesses
        }
    ];

    return (
        <section className="statistics">

            <h2>YOUR STATISTICS</h2>

            <div className="stats-container">

                {statistics.map((stat, index) => (
                    <div className="stat-card" key={index}>

                        <h3>{stat.icon}</h3>

                        <p>{stat.title}</p>

                        <h2>{stat.value}</h2>

                    </div>
                ))}

            </div>

        </section>
    );
};

export default Statistics;
