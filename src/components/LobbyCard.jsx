import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { ListBox } from "primereact/listbox";
import { Badge } from "primereact/badge";

export const LobbyCard = ({
  playerName,
  matchID,
  numPlayers,
  owner,
  players,
  allPlayersJoined,
  handleStart,
}) => {
  return (
    <Card
      title={
        <span style={{ color: "var(--color-primary)", fontSize: "30px" }}>
          Lobby
        </span>
      }
      className="homepage-card"
      style={{
        padding: "30px",
        borderRadius: "16px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        textAlign: "center",
        maxHeight: "500px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <div style={{ textAlign: "center", padding: "40px" }}>
        <p>
          Players: <Badge value={players.length} severity="info" /> /{" "}
          <Badge value={numPlayers} severity="info" />
        </p>
        <ListBox
          value={null}
          options={players.map((p) => ({ label: p, value: p }))}
        />

        {owner === playerName && (
          <Button
            style={{ marginTop: "20px", fontSize: "20px" }}
            label="Start Game"
            icon="pi pi-play"
            onClick={handleStart}
            disabled={!allPlayersJoined}
          />
        )}
      </div>
    </Card>
  );
};
