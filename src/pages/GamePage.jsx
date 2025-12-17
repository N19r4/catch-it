import "../styles/App.css";
import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";

import { Client } from "boardgame.io/react";
import { SocketIO } from "boardgame.io/multiplayer";
import { PrimeReactProvider } from "primereact/api";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { CatchIt } from "../game/game";
import { Board } from "../components/Board";
import { gameServerURL } from "../api/gameApi";

const CatchItClient = Client({
  game: CatchIt,
  board: Board,
  multiplayer: SocketIO({ server: gameServerURL }),
  debug: true,
});

function GamePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { matchID, playerName, playerID, numPlayers, credentials } =
    location.state || {};

  useEffect(() => {
    // Try to get game state from location or sessionStorage
    const stateFromLocation = location.state;
    const stateFromStorage = sessionStorage.getItem("gameState");

    if (stateFromLocation?.matchID) {
      sessionStorage.setItem("gameState", JSON.stringify(stateFromLocation));
      setGameState(stateFromLocation);
    } else if (stateFromStorage) {
      setGameState(JSON.parse(stateFromStorage));
    } else {
      navigate("/");
    }
  }, [location.state, navigate]);

  // Clear session storage when leaving the game
  useEffect(() => {
    return () => {
      // Only clear if navigating away, not on unmount during refresh
      if (performance.navigation.type !== performance.navigation.TYPE_RELOAD) {
        sessionStorage.removeItem("gameState");
      }
    };
  }, []);

  if (!gameState) {
    return <div>Loading...</div>;
  }

  const { matchID, playerName, playerID, numPlayers, credentials, players } =
    gameState;

  return (
    <div className="GamePage">
      <PrimeReactProvider>
        <div style={{ textAlign: "center", padding: "30px" }}>
          <h2>Catch it {playerName}!</h2>
          <CatchItClient
            matchID={matchID}
            playerID={String(playerID)}
            numPlayers={numPlayers}
            credentials={credentials}
            matchData={{ matchID, players }}
          />
        </div>
      </PrimeReactProvider>
    </div>
  );
}

export default GamePage;
