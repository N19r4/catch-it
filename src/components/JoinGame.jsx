import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Card } from "primereact/card";

export const JoinGame = ({
  playerName,
  setPlayerName,
  matchID,
  setMatchID,
  handleJoin,
  handleRandomJoin
}) => {
  return (
    <Card
      title={
        <span style={{ color: "var(--color-primary)", fontSize: "30px" }}>
          Join Game
        </span>
      }
      className="homepage-card"
      style={{
        padding: "30px",
        borderRadius: "16px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        textAlign: "center",
        maxHeight: "500px",
      }}
    >
      <div style={{ textAlign: "center", padding: "40px" }}>
        <InputText
          value={matchID}
          onChange={(e) => setMatchID(e.target.value)}
          placeholder="Enter Room ID"
          className="p-inputtext-lg"
          style={{
            marginTop: "10px",
            marginBottom: "10px",
            width: "220px",
            fontSize: "18px",
          }}
        />

        <InputText
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          placeholder="Set your nickname"
          className="p-inputtext-lg"
          style={{
            marginTop: "10px",
            marginBottom: "10px",
            width: "220px",
            fontSize: "18px",
          }}
        />

        <Button
          style={{ marginTop: "20px", fontSize: "20px" }}
          label="Join Game"
          icon="pi pi-arrow-right"
          iconPos="right"
          onClick={() =>
            handleJoin({
              matchID,
              playerName,
              password: null,
            })
          }
          disabled={!playerName.trim() || !matchID.trim()}
        />

        <Button
          style={{ marginTop: "20px", fontSize: "20px" }}
          label="Random Game"
          icon="pi pi-arrow-right"
          iconPos="right"
          onClick={() =>
            handleRandomJoin({
              playerName,
              password: null,
            })
          }
          disabled={!playerName.trim()}
        />
      </div>
    </Card>
  );
};
