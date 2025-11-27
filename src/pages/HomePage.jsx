import React, { useState, useEffect } from "react";

import "../styles/HomePage.css";
import bgImage from "../assets/solen-feyissa-PLqBToEPiqs-unsplash.jpg";
import { useNavigate } from "react-router-dom";
import { CreateGame } from "../components/CreateGame";
import { JoinGame } from "../components/JoinGame";
import { PasswordModal } from "../components/PasswordModal";

const HomePage = () => {
  const navigate = useNavigate();

  const [playerName, setPlayerName] = useState("");
  const [numPlayers, setNumPlayers] = useState(2);
  const [isPrivate, setIsPrivate] = useState(false);
  const [playerNameJoin, setPlayerNameJoin] = useState("");
  const [RoomID, setRoomID] = useState("");
  const [password, setPassword] = useState("");
  const [showSetPasswordModal, setShowSetPasswordModal] = useState(false);

  const handleStart = () => {
    console.log("Nickname:", playerName);
    console.log("Number of players:", numPlayers);
    console.log("isPrivate: ", isPrivate);
    const data = { playerName, numPlayers, isPrivate };
    const jsonData = JSON.stringify(data);
    console.log(jsonData);
    navigate("/game", { state: { numPlayers } });
  };

  const handleJoin = () => {
    console.log("Nickname:", playerName);
    console.log("Number of players:", numPlayers);
    console.log("isPrivate: ", isPrivate);
    const data = { playerName, numPlayers, isPrivate };
    const jsonData = JSON.stringify(data);
    console.log(jsonData);
    navigate("/game", { state: { numPlayers } });
  };

  const onPasswordModalHide = () => {
    setShowSetPasswordModal(false);
    setIsPrivate(false);
  };

  const onPasswordModalSubmit = (passwd) => {
    console.log("Password: ", passwd);
    setPassword(passwd);
    setShowSetPasswordModal(false);
  };

  useEffect(() => {
    if (isPrivate) {
      setShowSetPasswordModal(true);
    } else {
      setPassword("");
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
      <CreateGame
        playerName={playerName}
        setPlayerName={setPlayerName}
        numPlayers={numPlayers}
        setNumPlayers={setNumPlayers}
        isPrivate={isPrivate}
        setIsPrivate={setIsPrivate}
        handleStart={handleStart}
      />

      <JoinGame
        playerName={playerNameJoin}
        setPlayerName={setPlayerNameJoin}
        RoomID={RoomID}
        setRoomID={setRoomID}
        handleJoin={handleJoin}
      />

      <PasswordModal
        visible={showSetPasswordModal}
        onHide={onPasswordModalHide}
        onSubmit={onPasswordModalSubmit}
        mode="set"
      />
    </div>
  );
};

export default HomePage;
