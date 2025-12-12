import React, { useState, useEffect, useRef } from "react";
import { getMatchStatus, startGameMatch } from "../api/gameApi";
import { useNavigate, useLocation } from "react-router-dom";
import { LobbyCard } from "../components/LobbyCard";

import "../styles/HomePage.css";
import bgImage from "../assets/solen-feyissa-PLqBToEPiqs-unsplash.jpg";

const LobbyPage = () => {
  const { matchID, playerName, credentials } = useLocation().state || {};
  const navigate = useNavigate();

  if (!playerName || !matchID) navigate("/");

  const prevAllJoined = useRef(false);

  const [players, setPlayers] = useState([]);
  const [numPlayers, setNumPlayers] = useState(null);
  const [owner, setOwner] = useState(null);
  const [allPlayersJoined, setAllPlayersJoined] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const data = await getMatchStatus(matchID);

        setPlayers(data.players);
        setNumPlayers(data.numPlayers);
        setOwner(data.owner);
        setAllPlayersJoined(data.allPlayersJoined);

        if (data.allPlayersJoined && !prevAllJoined.current) {
          const playerID = data.players.indexOf(playerName);
          navigate("/game", {
            state: {
              matchID,
              playerName,
              playerID,
              numPlayers: data.numPlayers,
              credentials,
            },
          });
        }
      } catch (err) {
        console.error("Status error:", err);
      }
    };

    fetchStatus();

    const interval = setInterval(fetchStatus, 2000);
    prevAllJoined.current = allPlayersJoined;

    return () => clearInterval(interval);
  }, [matchID, allPlayersJoined, navigate]);

  const handleStart = async () => {
    try {
      await startGameMatch({
        matchID: matchID,
        initiator: owner,
      });

      const playerID = players.indexOf(playerName);

      navigate("/game", {
        state: { matchID, playerName, playerID, numPlayers },
      });
    } catch (err) {
      console.error(err.message);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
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
