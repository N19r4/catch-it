import "../styles/App.css";
import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";

import { Client } from "boardgame.io/react";
import { SocketIO } from "boardgame.io/multiplayer";
import { PrimeReactProvider } from "primereact/api";
import { useLocation, useNavigate } from "react-router-dom";

import { CatchIt } from "../game/game";
import { Board } from "../components/Board";

const CatchItClient = Client({
  game: CatchIt,
  board: Board,
  multiplayer: SocketIO({ server: "http://localhost:8000" }),
});

function GamePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { matchID, playerName, playerID } = location.state || {};

  if (!matchID || !playerName || playerID === undefined) {
    navigate("/");
    return null;
  }

  return (
    <div className="GamePage">
      <PrimeReactProvider>
        <div style={{ textAlign: "center", padding: "30px" }}>
          <CatchItClient matchID={matchID} playerID={String(playerID)} />
        </div>
      </PrimeReactProvider>
    </div>
  );
}

export default GamePage;
