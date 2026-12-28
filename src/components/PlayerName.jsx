
import { useState } from "react";
import "./PlayerName.css";

function PlayerName() {

    const [name, setName] = useState(
        localStorage.getItem("playerName") || ""
    );

    const [inputName, setInputName] = useState(name);

    const [isEditing, setIsEditing] = useState(!name);

    function handleSave() {

        if (!inputName.trim()) return;

        const newName = inputName.trim();

        localStorage.setItem("playerName", newName);

        setName(newName);

        setIsEditing(false);
    }

    function handleEdit() {
        setInputName(name);
        setIsEditing(true);
    }

    return (
        <div className="player-name">

            {isEditing ? (

                <div>
                    <h2>Welcome to PlayKit!</h2>

                    <input
                        type="text"
                        placeholder="Enter your player name"
                        value={inputName}
                        onChange={(e) =>
                            setInputName(e.target.value)
                        }
                    />

                    <button onClick={handleSave}>
                        Save Name
                    </button>
                </div>

            ) : (

                <div>
                    <h2>Welcome, {name}!</h2>

                    <button onClick={handleEdit}>
                        Edit Name
                    </button>
                </div>

            )}

        </div>
    );
}

export default PlayerName;
