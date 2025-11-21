import { InputText } from "primereact/inputtext";
import React, { useState } from "react";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { Checkbox } from "primereact/checkbox";
import { Card } from "primereact/card";
import "../styles/HomePage.css";
import bgImage from "../assets/solen-feyissa-PLqBToEPiqs-unsplash.jpg";
import { useNavigate } from "react-router-dom";

const HomePage = () => {
  const navigate = useNavigate();

  const style = {
    height: "100vh",
    backgroundImage: `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };

  const [playerName, setPlayerName] = useState("");
  const [numPlayers, setNumPlayers] = useState(2);
  const [isPrivate, setIsPrivate] = useState(false);

  const handleStart = () => {
    console.log("Nickname:", playerName);
    console.log("Number of players:", numPlayers);
    console.log("isPrivate: ", isPrivate);
    const data = { playerName, numPlayers, isPrivate };
    const jsonData = JSON.stringify(data);
    console.log(jsonData);
    navigate("/game", { state: { numPlayers } });
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f4f7fa)",
        height: "100vh",
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <Card
        title={
          <span style={{ color: "var(--color-primary)", fontSize: "30px" }}>
            Catch It 🎮
          </span>
        }
        className="homepage-card"
        style={{
          width: "400px",
          padding: "30px",
          borderRadius: "16px",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          textAlign: "center",
        }}
        footer={
          <Button
            style={{ marginTop: "20px", fontSize: "20px" }}
            label="Create Game"
            icon="pi pi-play"
            onClick={handleStart}
            disabled={!playerName.trim()}
          />
        }
      >
        <div style={{ textAlign: "center", padding: "40px" }}>
          {/* <h1 style={{ marginBottom: "30px", fontSize: "35px" }}>Catch It 🎮</h1> */}

          <InputText
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Create your nickname"
            className="p-inputtext-lg"
            style={{
              marginTop: "10px",
              marginBottom: "10px",
              width: "220px",
              fontSize: "18px",
            }}
          />
          <br />

          <div
            style={{
              margin: "20px 0",
              display: "flex",
              alignItems: "center", 
              gap: "5px",
            }}
          >
            <label htmlFor="numPlayers" style={{ marginRight: "10px" }}>
              Number <br />
              of players
            </label>
            <InputNumber
              id="numPlayers"
              value={numPlayers}
              onValueChange={(e) => setNumPlayers(e.value)}
              min={2} 
              max={6} 
              showButtons
              size="small"
              decrementButtonClassName="p-button-secondary"
              incrementButtonClassName="p-button-secondary"
              buttonLayout="stacked"
              inputStyle={{ width: "60px", padding: "0 5px" }}
            />
          </div>

          <div style={{ margin: "10px 0" }}>
            <Checkbox
              inputId="privateRoom"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.checked)}
            />
            <label htmlFor="privateRoom" style={{ marginLeft: "8px" }}>
              Private Room
            </label>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default HomePage;
