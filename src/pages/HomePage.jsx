import React, { useState, useEffect, useRef } from "react";
import { Toast } from "primereact/toast";
import {
  createGameMatch,
  getMatchDetails,
  joinGameMatch,
} from "../api/gameApi";
import "../styles/HomePage.css";
import bgImage from "../assets/solen-feyissa-PLqBToEPiqs-unsplash.jpg";
import { useNavigate } from "react-router-dom";
import { CreateGame } from "../components/CreateGame";
import { JoinGame } from "../components/JoinGame";
import { PasswordModal } from "../components/PasswordModal";

const HomePage = () => {
  const navigate = useNavigate();
  const toast = useRef(null);
  const showToast = (severity, summary, detail, life = 3000) => {
    toast.current.show({ severity, summary, detail, life });
  };

  const [playerName, setPlayerName] = useState("");
  const [numPlayers, setNumPlayers] = useState(2);
  const [isPrivate, setIsPrivate] = useState(false);
  const [playerNameJoin, setPlayerNameJoin] = useState("");
  const [matchID, setMatchID] = useState("");
  const [enteredMatchID, setEnteredMatchID] = useState("");
  const [password, setPassword] = useState(null);
  const [enteredPassword, setEnteredPassword] = useState("");
  const [showSetPasswordModal, setShowSetPasswordModal] = useState(false);
  const [showEnterPasswordModal, setShowEnterPasswordModal] = useState(false);
  const [pendingJoinData, setPendingJoinData] = useState(null);

  const handleCreate = async () => {
    console.log("Nickname:", playerName);
    console.log("Number of players:", numPlayers);
    console.log("isPrivate: ", isPrivate);
    console.log("password: ", password);
    try {
      const result = await createGameMatch({
        playerName,
        numPlayers,
        isPrivate,
        password,
      });

      console.log("Match created:", result);
      const matchID = result.matchID;
      console.log("Created match ID:", matchID);
      navigate("/lobby", { state: { matchID, playerName } });
    } catch (err) {
      console.error(err.message);
    }
  };

  const handleJoin = async ({ matchID, playerName, password }) => {
    console.log("%c>>> handleJoin CALLED WITH:", "color: cyan");
    console.log("matchID:", matchID);
    console.log("playerName:", playerName);
    console.log("password:", password);
    console.log("Nickname:", playerName);
    console.log("Entered match ID:", matchID);

    try {
      const matchDetails = await getMatchDetails(matchID);

      if (!matchDetails.exists) {
        showToast("error", "No match found", "No match found with this ID!");
        return false;
      }

      if (matchDetails.isPrivate && !password) {
        setPendingJoinData({ matchID, playerName });
        setShowEnterPasswordModal(true);
        return false;
      }

      const result = await joinGameMatch({
        matchID,
        playerName,
        password,
      });

      if (!result.success) {
        switch (result.error) {
          case "WRONG_PASSWORD":
            showToast(
              "error",
              "Wrong password",
              "The password you entered is incorrect."
            );
            break;
          case "MATCH_FULL":
            showToast(
              "warn",
              "Match full",
              "This match already has all players!"
            );
            break;
          default:
            showToast("error", "Error", "Something went wrong.");
        }
        return false;
      }

      console.log("Joined match successfully!");
      navigate("/lobby", { state: { matchID, playerName } });
    } catch (err) {
      console.error(err.message);
    }
  };

  const onEnterPasswordModalSubmit = async (passwd) => {
    if (!pendingJoinData) return;
    console.log("onEnterPasswordModalSubmit: pending dats:", pendingJoinData);

    const success = await handleJoin({
      //nie wiem czy tu matchID czy matchId...
      matchID: pendingJoinData.matchID,
      playerName: pendingJoinData.playerName,
      password: passwd,
    });

    if (!success) return;

    if (success) {
      setShowEnterPasswordModal(false);
      setPendingJoinData(null);
      setEnteredPassword(null);
      setEnteredMatchID("");
    }
  };

  const onEnterPasswordModalHide = () => {
    setShowEnterPasswordModal(false);
    setEnteredPassword(null);
    setEnteredMatchID("");
  };

  const onSetPasswordModalHide = () => {
    setShowSetPasswordModal(false);
    setIsPrivate(false);
  };

  const onSetPasswordModalSubmit = (passwd) => {
    if (passwd.length < 4) {
      showToast(
        "error",
        "Password too short",
        "The password must contain at least 4 characters."
      );
      return;
    } else {
      console.log("Password: ", passwd);
      setPassword(passwd);
      setShowSetPasswordModal(false);
    }
  };

  useEffect(() => {
    if (isPrivate) {
      setShowSetPasswordModal(true);
    } else {
      setPassword(null);
    }
  }, [isPrivate]);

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
      <Toast ref={toast} position="top-right" />

      <CreateGame
        playerName={playerName}
        setPlayerName={setPlayerName}
        numPlayers={numPlayers}
        setNumPlayers={setNumPlayers}
        isPrivate={isPrivate}
        setIsPrivate={setIsPrivate}
        handleCreate={handleCreate}
      />

      <JoinGame
        playerName={playerNameJoin}
        setPlayerName={setPlayerNameJoin}
        matchID={enteredMatchID}
        setMatchID={setEnteredMatchID}
        handleJoin={handleJoin}
      />

      <PasswordModal
        visible={showSetPasswordModal}
        onHide={onSetPasswordModalHide}
        onSubmit={onSetPasswordModalSubmit}
        mode="set"
      />

      <PasswordModal
        visible={showEnterPasswordModal}
        onHide={onEnterPasswordModalHide}
        onSubmit={onEnterPasswordModalSubmit}
        mode="enter"
      />
    </div>
  );
};

export default HomePage;
