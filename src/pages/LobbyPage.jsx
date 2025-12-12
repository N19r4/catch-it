import React, { useState, useEffect, useRef } from "react";
import { Toast } from "primereact/toast";
import { getMatchStatus, startGameMatch } from "../api/gameApi";
import "../styles/HomePage.css";
import bgImage from "../assets/solen-feyissa-PLqBToEPiqs-unsplash.jpg";
import { useNavigate, useLocation } from "react-router-dom";
import { LobbyCard } from "../components/LobbyCard";

const LobbyPage = () => {
  const { matchID, playerName } = useLocation().state || {};
  console.log("LobbyPage player:", playerName);
  console.log("LobbyPage match:", matchID);
  const navigate = useNavigate();
  if (!playerName || !matchID) {
    navigate("/");
  }
  const toast = useRef(null);
  const prevAllJoined = useRef(false);
  const [players, setPlayers] = useState([]);
  const [numPlayers, setNumPlayers] = useState(null);
  const [owner, setOwner] = useState(null);
  const [allPlayersJoined, setAllPlayersJoined] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const data = await getMatchStatus(matchID);
        console.log("STATUS:", data);

        setPlayers(data.players);
        setNumPlayers(data.numPlayers);
        setOwner(data.owner);
        setAllPlayersJoined(data.allPlayersJoined);

        if (data.allPlayersJoined && !prevAllJoined.current) {
          console.log("All players joined!");
          if (data.playerName !== data.owner) {
            console.log("Toast should appear");
            toast.current.show({
              severity: "info",
              summary: "All players joined",
              detail: "Owner may start the game now!",
              life: 3000,
            });
          }
          navigate("/game");
        }
      } catch (err) {
        console.error("Status error:", err);
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    prevAllJoined.current = allPlayersJoined;
    return () => clearInterval(interval);
  }, [matchID]);

  const handleStart = async () => {
    try {
      const result = await startGameMatch({
        matchID: matchID,
        initiator: owner,
      });

      console.log("Game started:", result);
      navigate("/game", { state: { matchID, playerName } });
    } catch (err) {
      console.error(err.message);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        minHeight: "calc(100vh - 87px)",
        overflow: "hidden",
        backgroundColor: "#f4f7fa",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <LobbyCard
        playerName={playerName}
        numPlayers={numPlayers}
        handleStart={handleStart}
        matchID={matchID}
        owner={owner}
        players={players}
        allPlayersJoined={allPlayersJoined}
      />
    </div>
  );
};

export default LobbyPage;
