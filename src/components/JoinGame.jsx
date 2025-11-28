import { InputNumber } from "primereact/inputnumber";
import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Card } from "primereact/card";

export const JoinGame = ({
  playerName,
  setPlayerName,
  matchId,
  setMatchId,
  handleJoin,
}) => {
  console.log("JoinGame props:", { playerName, matchId });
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
        <InputText
          value={matchId}
          onChange={(e) => setMatchId(e.target.value)}
          placeholder="Enter Room ID"
          className="p-inputtext-lg"
          style={{
            marginTop: "10px",
            marginBottom: "10px",
            width: "220px",
            fontSize: "18px",
          }}
        />
        <br />
        <br />
        <br />

        <Button
          style={{ marginTop: "20px", fontSize: "20px" }}
          label="Join Game"
          icon="pi pi-play"
          onClick={() =>
            handleJoin({
              matchId,
              playerName,
              password: null, 
            })
          }
          disabled={!playerName.trim() || !matchId.trim()}
        />
      </div>
    </Card>
  );
};
