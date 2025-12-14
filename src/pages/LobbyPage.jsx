import React, { useState, useEffect, useRef } from "react";
import {
  getMatchStatus,
  leaveGameMatch,
  startGameMatch,
  deleteLobby,
} from "../api/gameApi";
import { useNavigate, useLocation } from "react-router-dom";
import { LobbyCard } from "../components/LobbyCard";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";

import "../styles/HomePage.css";
import bgImage from "../assets/solen-feyissa-PLqBToEPiqs-unsplash.jpg";

const LobbyPage = () => {
  const { matchID, playerName, credentials } = useLocation().state || {};
  const navigate = useNavigate();
  const [dialogVisible, setDialogVisible] = useState(false);

  if (!playerName || !matchID) navigate("/");

  const prevAllJoined = useRef(false);

  const [players, setPlayers] = useState([]);
  const [numPlayers, setNumPlayers] = useState(null);
  const [owner, setOwner] = useState(null);
  const [allPlayersJoined, setAllPlayersJoined] = useState(false);
  const hasRedirected = useRef(false);

  const handleLobbyClosed = () => {
    setDialogVisible(true);
  };

  const handleOk = () => {
    setDialogVisible(false);
    navigate("/"); // przeniesienie na home
  };

  useEffect(() => {
    const fetchStatus = async () => {
      if (hasRedirected.current) return;
      try {
        const data = await getMatchStatus(matchID);

        console.log("Data status: ", data.status);

        if (data.status === "not_found") {
          console.log("111");
          if (playerName !== owner) {
            handleLobbyClosed();
          } else {
            navigate("/");
          }
          return;
        }

        setPlayers(data.players);
        setNumPlayers(data.numPlayers);
        setOwner(data.owner);
        setAllPlayersJoined(data.allPlayersJoined);

        if (data.allPlayersJoined && !prevAllJoined.current) {
          const playerID = data.players.indexOf(playerName);
          hasRedirected.current = true;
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
        if (hasRedirected.current) return;
        console.log("222");
        console.error("Status error:", err);
        if (err.status === 404) {
          hasRedirected.current = true;
          if (playerName !== owner) {
            handleLobbyClosed();
          }
          navigate("/");
        }
      }
    };

    fetchStatus();

    const interval = setInterval(fetchStatus, 2000);
    prevAllJoined.current = allPlayersJoined;

    return () => clearInterval(interval);
  }, [matchID, navigate]);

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

  const leaveLobby = async ({ matchID, playerName }) => {
    try {
      const data = await getMatchStatus(matchID);
      const owner = data.owner;

      console.log("leave lobby");

      if (playerName === owner) {
        await leaveGameMatch({ matchID, playerName });
        await deleteLobby({ matchID, playerName });
      } else {
        await leaveGameMatch({ matchID, playerName });
      }

      navigate("/");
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
      <Dialog
        header="Lobby closed"
        visible={dialogVisible}
        modal
        closable={false} // brak X w rogu
        onHide={() => {}}
        footer={<Button label="OK" onClick={handleOk} autoFocus />}
      >
        Host left the game.
      </Dialog>
      <LobbyCard
        playerName={playerName}
        numPlayers={numPlayers}
        handleStart={handleStart}
        matchID={matchID}
        owner={owner}
        players={players}
        allPlayersJoined={allPlayersJoined}
        leaveLobby={leaveLobby}
      />
    </div>
  );
};

export default LobbyPage;
