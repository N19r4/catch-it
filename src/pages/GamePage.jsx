import "../styles/App.css";
import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";

import { Client } from "boardgame.io/react";
import { SocketIO } from "boardgame.io/multiplayer";
import { PrimeReactProvider } from "primereact/api";
import { useLocation, useNavigate } from "react-router-dom";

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

  if (!matchID || !playerName || playerID === undefined || !numPlayers) {
    navigate("/");
    return null;
  }

  return (
    <div className="GamePage">
      <PrimeReactProvider>
        <div style={{ textAlign: "center", padding: "30px" }}>
          <h3>Connecting to match {matchID}...</h3>
          <p>Player ID: {playerID}</p>
          <CatchItClient
            matchID={matchID}
            playerID={String(playerID)}
            numPlayers={numPlayers}
            credentials={credentials}
          />
        </div>
      </PrimeReactProvider>
    </div>
  );
}

export default GamePage;
