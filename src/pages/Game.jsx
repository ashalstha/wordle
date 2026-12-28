
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import "./Game.css";
import wordList from "../data/word.txt?raw";
import { calculatePoints } from "../utils/scoring";

// ========================================
// WORD DICTIONARY
// ========================================

const validWords = [
    ...new Set(
        wordList
            .trim()
            .toLowerCase()
            .split(/\s+/)
            .filter(word => /^[a-z]{5}$/.test(word))
    )
];

function getRandomWord() {
    const randomIndex = Math.floor(
        Math.random() * validWords.length
    );

    return validWords[randomIndex].toUpperCase();
}

// ========================================
// KEYBOARD LAYOUT
// ========================================

const keyboardRows = [
    "QWERTYUIOP",
    "ASDFGHJKL",
    "ZXCVBNM"
];

// ========================================
// DEFAULT PLAYER STATISTICS
// ========================================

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
            : { ...defaultStats };
    } catch {
        return { ...defaultStats };
    }
}

// ========================================
// GAME COMPONENT
// ========================================

function Game() {
    const navigate = useNavigate();

    // Player name
    const [playerName] = useState(
        () => localStorage.getItem("playerName") || "Player"
    );

    // Game board
    const [answer, setAnswer] = useState(getRandomWord);

    const [currentGuess, setCurrentGuess] = useState([
        "", "", "", "", ""
    ]);

    const [guesses, setGuesses] = useState([]);
    const [guessColors, setGuessColors] = useState([]);
    const [activeRow, setActiveRow] = useState(0);

    // Game status
    const [gameWon, setGameWon] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [error, setError] = useState("");
    const [lastGamePoints, setLastGamePoints] = useState(0);

    // Keyboard colors
    const [keyboardColors, setKeyboardColors] = useState({});

    // Statistics
    const [stats, setStats] = useState(getSavedStats);

    // References
    const inputsRef = useRef([]);
    const gameFinishedRef = useRef(false);

    // ========================================
    // SAVE STATISTICS
    // ========================================

    useEffect(() => {
        localStorage.setItem(
            "wordleStats",
            JSON.stringify(stats)
        );
    }, [stats]);

    // ========================================
    // FOCUS ACTIVE INPUT
    // ========================================

    useEffect(() => {
        if (!gameWon && !gameOver) {
            inputsRef.current[activeRow * 5]?.focus();
        }
    }, [activeRow, gameWon, gameOver]);

    // ========================================
    // RECORD WIN
    // ========================================

    function recordWin(points, attempts) {
        setStats(prev => {
            const newStreak = prev.currentStreak + 1;

            return {
                ...prev,
                totalGames: prev.totalGames + 1,
                wins: prev.wins + 1,
                totalPoints: prev.totalPoints + points,
                totalWinningGuesses:
                    prev.totalWinningGuesses + attempts,
                currentStreak: newStreak,
                bestStreak: Math.max(
                    prev.bestStreak,
                    newStreak
                )
            };
        });
    }

    // ========================================
    // RECORD LOSS
    // ========================================

    function recordLoss() {
        setStats(prev => ({
            ...prev,
            totalGames: prev.totalGames + 1,
            losses: prev.losses + 1,
            totalPoints: prev.totalPoints - 5,
            currentStreak: 0
        }));
    }

    // ========================================
    // UPDATE KEYBOARD COLORS
    // ========================================

    function updateKeyboardColors(guess, colors) {
        const priority = {
            gray: 1,
            yellow: 2,
            green: 3
        };

        setKeyboardColors(prev => {
            const updated = { ...prev };

            guess.forEach((letter, index) => {
                const newColor = colors[index];
                const oldColor = updated[letter];

                if (
                    !oldColor ||
                    priority[newColor] > priority[oldColor]
                ) {
                    updated[letter] = newColor;
                }
            });

            return updated;
        });
    }

    // ========================================
    // SUBMIT GUESS
    // ========================================

    function handleSubmit() {
        if (
            gameFinishedRef.current ||
            gameWon ||
            gameOver
        ) {
            return;
        }

        // Check if all five letters are entered
        if (currentGuess.some(letter => letter === "")) {
            setError("Please enter all five letters!");
            return;
        }

        const guessWord = currentGuess.join("");

        // Check dictionary
        if (!validWords.includes(guessWord.toLowerCase())) {
            setError("Not a valid word!");
            return;
        }

        setError("");

        // Create color array
        const colors = Array(5).fill("");
        const remainingLetters = answer.split("");

        // FIRST PASS: GREEN LETTERS
        for (let i = 0; i < 5; i++) {
            if (currentGuess[i] === answer[i]) {
                colors[i] = "green";
                remainingLetters[i] = null;
            }
        }

        // SECOND PASS: YELLOW AND GRAY LETTERS
        for (let i = 0; i < 5; i++) {
            if (colors[i] === "green") continue;

            const letterIndex = remainingLetters.indexOf(
                currentGuess[i]
            );

            if (letterIndex !== -1) {
                colors[i] = "yellow";
                remainingLetters[letterIndex] = null;
            } else {
                colors[i] = "gray";
            }
        }

        // Save guess
        setGuesses(prev => [
            ...prev,
            [...currentGuess]
        ]);

        setGuessColors(prev => [
            ...prev,
            colors
        ]);

        // Update keyboard
        updateKeyboardColors(currentGuess, colors);

        // CHECK WIN
        if (guessWord === answer) {
            gameFinishedRef.current = true;

            const attempts = activeRow + 1;
            const points = calculatePoints(attempts);

            setLastGamePoints(points);
            recordWin(points, attempts);
            setGameWon(true);

            return;
        }

        // CHECK LOSS
        if (activeRow === 5) {
            gameFinishedRef.current = true;

            setLastGamePoints(-5);
            recordLoss();
            setGameOver(true);

            return;
        }

        // MOVE TO NEXT ROW
        setCurrentGuess(["", "", "", "", ""]);
        setActiveRow(prev => prev + 1);
    }

    // ========================================
    // PHYSICAL KEYBOARD INPUT
    // ========================================

    function handleInputChange(e, index) {
        if (gameWon || gameOver) return;

        const value = e.target.value
            .replace(/[^a-zA-Z]/g, "")
            .slice(-1)
            .toUpperCase();

        const newGuess = [...currentGuess];
        newGuess[index] = value;

        setCurrentGuess(newGuess);
        setError("");

        if (value && index < 4) {
            inputsRef.current[
                activeRow * 5 + index + 1
            ]?.focus();
        }
    }

    // ========================================
    // KEYBOARD NAVIGATION
    // ========================================

    function handleKeyDown(e, index) {
        if (gameWon || gameOver) return;

        if (e.key === "Enter") {
            e.preventDefault();
            handleSubmit();
        }

        if (
            e.key === "Backspace" &&
            currentGuess[index] === "" &&
            index > 0
        ) {
            inputsRef.current[
                activeRow * 5 + index - 1
            ]?.focus();
        }

        if (e.key === "ArrowLeft" && index > 0) {
            inputsRef.current[
                activeRow * 5 + index - 1
            ]?.focus();
        }

        if (e.key === "ArrowRight" && index < 4) {
            inputsRef.current[
                activeRow * 5 + index + 1
            ]?.focus();
        }
    }

    // ========================================
    // ON-SCREEN KEYBOARD LETTER
    // ========================================

    function handleLetterClick(letter) {
        if (gameWon || gameOver) return;

        const emptyIndex = currentGuess.findIndex(
            letter => letter === ""
        );

        if (emptyIndex === -1) return;

        const newGuess = [...currentGuess];
        newGuess[emptyIndex] = letter;

        setCurrentGuess(newGuess);
        setError("");

        if (emptyIndex < 4) {
            inputsRef.current[
                activeRow * 5 + emptyIndex + 1
            ]?.focus();
        }
    }

    // ========================================
    // ON-SCREEN DELETE
    // ========================================

    function handleDelete() {
        if (gameWon || gameOver) return;

        const deleteIndex = currentGuess.findLastIndex(
            letter => letter !== ""
        );

        if (deleteIndex === -1) return;

        const newGuess = [...currentGuess];
        newGuess[deleteIndex] = "";

        setCurrentGuess(newGuess);
        setError("");

        inputsRef.current[
            activeRow * 5 + deleteIndex
        ]?.focus();
    }

    // ========================================
    // PLAY AGAIN
    // ========================================

    function handlePlayAgain() {
        gameFinishedRef.current = false;

        setAnswer(getRandomWord());
        setCurrentGuess(["", "", "", "", ""]);
        setGuesses([]);
        setGuessColors([]);
        setKeyboardColors({});
        setActiveRow(0);
        setGameWon(false);
        setGameOver(false);
        setError("");
        setLastGamePoints(0);

        inputsRef.current = [];
    }

    // ========================================
    // GAME BOARD
    // ========================================

    return (
        <main className="game-page">

            <button
                className="back-btn"
                onClick={() => navigate("/")}
            >
                ← Back to Home
            </button>

            <section className="game-container">

                <p className="player-greeting">
                    Welcome, <strong>{playerName}</strong>!
                </p>

                <img
    src="/images/wordleLogo.png"
    alt="Wordle Logo"
    className="wordle-logo"
/>

                <p className="game-instruction">
                    Guess the five-letter word in six attempts.
                </p>

                <div className="game-board">

                    {[1, 2, 3, 4, 5, 6].map((row, rowIndex) => (
                        <div className="tries-box" key={row}>

                            {[1, 2, 3, 4, 5].map((column, columnIndex) => {
                                const inputIndex =
                                    rowIndex * 5 + columnIndex;

                                const value =
                                    rowIndex < activeRow
                                        ? guesses[rowIndex]?.[columnIndex] || ""
                                        : rowIndex === activeRow
                                            ? currentGuess[columnIndex]
                                            : "";

                                return (
                                    <input
                                        key={column}
                                        ref={element => {
                                            inputsRef.current[inputIndex] = element;
                                        }}
                                        className={`letter-box ${
                                            guessColors[rowIndex]?.[columnIndex] || ""
                                        }`}
                                        type="text"
                                        maxLength={1}
                                        autoComplete="off"
                                        autoCapitalize="characters"
                                        spellCheck={false}
                                        value={value}
                                        disabled={
                                            rowIndex !== activeRow ||
                                            gameWon ||
                                            gameOver
                                        }
                                        onChange={e =>
                                            handleInputChange(
                                                e,
                                                columnIndex
                                            )
                                        }
                                        onKeyDown={e =>
                                            handleKeyDown(
                                                e,
                                                columnIndex
                                            )
                                        }
                                        aria-label={`Row ${rowIndex + 1}, column ${columnIndex + 1}`}
                                    />
                                );
                            })}

                        </div>
                    ))}

                </div>

                {/* ERROR */}

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                {/* SUBMIT */}

                {!gameWon && !gameOver && (
                    <button
                        className="submit-btn"
                        onClick={handleSubmit}
                    >
                        SUBMIT GUESS
                    </button>
                )}

                {/* WIN RESULT */}

                {gameWon && (
                    <div className="result-message win-message">

                        <h2>🎉 You Won!</h2>

                        <h1 className="earned-points">
                            +{lastGamePoints} Points
                        </h1>

                        <p>
                            Correct word: <strong>{answer}</strong>
                        </p>

                        <p>
                            Guessed in {activeRow + 1} attempt(s).
                        </p>

                    </div>
                )}

                {/* LOSS RESULT */}

                {gameOver && (
                    <div className="result-message loss-message">

                        <h2>😢 Game Over!</h2>

                        <h1 className="lost-points">
                            -5 Points
                        </h1>

                        <p>
                            The correct word was <strong>{answer}</strong>.
                        </p>

                    </div>
                )}

                {/* PLAY AGAIN */}

                {(gameWon || gameOver) && (
                    <button
                        className="play-again-btn"
                        onClick={handlePlayAgain}
                    >
                        ↻ PLAY AGAIN
                    </button>
                )}

                {/* ON-SCREEN KEYBOARD */}

                <div className="keyboard">

                    {keyboardRows.map((row, rowIndex) => (
                        <div
                            className="keyboard-row"
                            key={rowIndex}
                        >

                            {row.split("").map(letter => (
                                <button
                                    key={letter}
                                    className={`key ${
                                        keyboardColors[letter] || ""
                                    }`}
                                    disabled={gameWon || gameOver}
                                    onClick={() =>
                                        handleLetterClick(letter)
                                    }
                                >
                                    {letter}
                                </button>
                            ))}

                            {rowIndex === 2 && (
                                <>
                                    <button
                                        className="key special-key"
                                        onClick={handleSubmit}
                                        disabled={gameWon || gameOver}
                                    >
                                        ENTER
                                    </button>

                                    <button
                                        className="key special-key"
                                        onClick={handleDelete}
                                        disabled={gameWon || gameOver}
                                    >
                                        ⌫
                                    </button>
                                </>
                            )}

                        </div>
                    ))}

                </div>

                {/* POINTS GUIDE */}

                <div className="points-guide">

                    <h3>POINTS GUIDE</h3>

                    <p>1st attempt: 6 points</p>
                    <p>2nd attempt: 5 points</p>
                    <p>3rd attempt: 4 points</p>
                    <p>4th attempt: 3 points</p>
                    <p>5th attempt: 2 points</p>
                    <p>6th attempt: 1 point</p>
                    <p>Lost: -5 points</p>

                </div>

            </section>

        </main>
    );
}

export default Game;
