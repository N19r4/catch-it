import "../styles/App.css";
import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";

import { Client } from "boardgame.io/react";
import { PrimeReactProvider } from "primereact/api";

import { CatchIt } from "../game/game";
import { Board } from "../components/Board";
import { Users } from "../components/Users";
import { ReadyButton } from "../components/ReadyButton";
import { useLocation } from "react-router-dom";
import { useState } from "react";

import { ProgressBar } from "primereact/progressbar";

const CatchItClient = Client({
  game: CatchIt,
  board: Board,
});

function GamePage() {
  const location = useLocation();
  const numPlayers = location.state?.numPlayers ?? 2;
  const [isReady, setIsReady] = useState(false);
  const [readyCount, setReadyCount] = useState(0);

  const progress = (readyCount / numPlayers) * 100;

  console.log("numPlayers:", numPlayers);

  return (
    <div className="GamePage">
      <PrimeReactProvider>
        <div style={{ textAlign: "center", padding: "30px" }}>
          <ProgressBar
            value={progress}
            style={{ margin: "10px 0" }}
          ></ProgressBar>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ marginTop: "20px", fontSize: "24px" }}>
              {Array.from({ length: readyCount }).map((_, i) => (
                <span key={i}>🟢</span>
              ))}
            </div>
            <ReadyButton onClick={() => setReadyCount(readyCount + 1)} />
          </div>
          <CatchItClient />
        </div>
      </PrimeReactProvider>
    </div>
  );
}

export default GamePage;
