import React, { useRef } from "react";

import { Card } from "primereact/card";
import { Badge } from "primereact/badge";
import { Toast } from "primereact/toast";
import { Button } from "primereact/button";
import { Users } from "./Users";

export const LobbyCard = ({
  matchID,
  numPlayers,
  players,
  leaveLobby,
  playerName,
}) => {
  const toast = useRef(null);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(matchID);
    toast.current.show({
      severity: "info",
      summary: "Copied to Clipboard",
      detail: "Match ID has been copied to your clipboard.",
    });
  };

  return (
    <>
      <Toast ref={toast} />
      <Card
        title={
          <span
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span style={{ color: "var(--color-primary)", fontSize: "30px" }}>
              Lobby
            </span>
            <span style={{ fontSize: "16px", marginLeft: "10px" }}>
              (Match ID:{" "}
              <span
                onClick={copyToClipboard}
                style={{
                  textDecoration: "underline",
                  color: "blue",
                  cursor: "pointer",
                }}
              >
                {matchID}
              </span>
              )
            </span>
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
        <div style={{ textAlign: "center", padding: "20px" }}>
          <p>
            Players: <Badge value={players.length} severity="info" /> /{" "}
            <Badge value={numPlayers} severity="info" />
          </p>
          <Users players={players} />
        </div>

        <Button
          style={{ marginTop: "20px", fontSize: "20px" }}
          label="Leave"
          icon="pi pi-arrow-left"
          iconPos="left"
          onClick={() => leaveLobby({ matchID, playerName })}
        />
      </Card>
    </>
  );
};
