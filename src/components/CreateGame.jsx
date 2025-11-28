import { InputNumber } from "primereact/inputnumber";
import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { Card } from "primereact/card";

export const CreateGame = ({
  playerName,
  setPlayerName,
  numPlayers,
  setNumPlayers,
  isPrivate,
  setIsPrivate,
  handleCreate,
  onSettingPassword,
}) => {
  return (
    <Card
      title={
        <span style={{ color: "var(--color-primary)", fontSize: "30px" }}>
          Create Game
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

        <Button
          style={{ marginTop: "20px", fontSize: "20px" }}
          label="Create Game"
          icon="pi pi-play"
          onClick={handleCreate}
          disabled={!playerName.trim()}
        />
      </div>
    </Card>
  );
};
