import { useState, useEffect } from "react";
import { ToggleButton } from "primereact/togglebutton";
import { Dialog } from "primereact/dialog";
import { ProgressBar } from "primereact/progressbar";
import { Button } from "primereact/button";
import { useNavigate } from "react-router-dom";

const GameOverModal = ({ scores, ctx }) => {
  const navigate = useNavigate();

  if (!scores) return null;

  const maxScore = Math.max(...scores);
  const winners = scores.reduce((acc, score, index) => {
    if (score === maxScore) acc.push(index);
    return acc;
  }, []);

  const rankings = scores
    .map((score, index) => ({ playerID: index, score }))
    .sort((a, b) => b.score - a.score);

  return (
    <Dialog
      header="🎉 Game Over!"
      visible={true}
      style={{ width: "450px" }}
      closable={false}
      draggable={false}
      modal
    >
      <div style={{ textAlign: "center" }}>
        {winners.length > 1 ? (
          <h2 style={{ color: "#4CAF50", marginBottom: "20px" }}>
            🏆 Tie! Players {winners.join(", ")} Won!
          </h2>
        ) : (
          <h2 style={{ color: "#4CAF50", marginBottom: "20px" }}>
            🏆 Player {winners[0]} Wins!
          </h2>
        )}

        <div
          style={{
            backgroundColor: "#f5f5f5",
            padding: "20px",
            borderRadius: "8px",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ marginBottom: "15px" }}>Final Scores</h3>
          {rankings.map(({ playerID, score }, index) => (
            <div
              key={playerID}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px",
                margin: "5px 0",
                backgroundColor: index === 0 ? "#fff3cd" : "white",
                borderRadius: "5px",
                border: winners.includes(playerID)
                  ? "2px solid #4CAF50"
                  : "1px solid #ddd",
              }}
            >
              <span style={{ fontWeight: "bold" }}>
                {index === 0
                  ? "🥇"
                  : index === 1
                    ? "🥈"
                    : index === 2
                      ? "🥉"
                      : ""}{" "}
                Player {playerID}
              </span>
              <span
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: winners.includes(playerID) ? "#4CAF50" : "#333",
                }}
              >
                {score} cards
              </span>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <Button
            label="Back to Lobby"
            icon="pi pi-home"
            onClick={() => navigate("/")}
            severity="secondary"
          />
        </div>
      </div>
    </Dialog>
  );
};

const WaitingRoom = ({ G, ctx, moves, playerID }) => {
  const [checked, setChecked] = useState(false);

  const percentReady =
    (G.readyStatus.filter((status) => status).length / ctx.numPlayers) * 100;

  return (
    <Dialog
      header="Waiting for other players to get ready"
      visible={true}
      closable={false}
      modal
    >
      <ProgressBar
        value={percentReady}
        style={{ margin: "10px 0" }}
        showValue={false}
      ></ProgressBar>

      <ToggleButton
        onChange={(e) => {
          setChecked(e.value);
          moves.toggleReady(playerID);
        }}
        className="w-9rem"
        onLabel="I am ready"
        offLabel="Set me ready"
        onIcon="pi pi-check"
        offIcon="pi pi-times"
        checked={checked}
      />
    </Dialog>
  );
};

const Countdown = ({ onFinish }) => {
  const [count, setCount] = useState(3);

  useEffect(() => {
    if (count > 0) {
      const timer = setTimeout(() => setCount(count - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      onFinish();
    }
  }, [count, onFinish]);

  if (count === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        background: "rgba(0,0,0,0.85)",
        color: "white",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontSize: "150px",
        fontWeight: "bold",
        zIndex: 9999,
      }}
    >
      {count}
    </div>
  );
};

export const Board = ({ G, ctx, moves, playerID }) => {
  const [checked, setChecked] = useState(true);

  const [showBoard, setShowBoard] = useState(false);

  const props = { ctx, G, moves, playerID };

  const isWaitingPhase = ctx?.phase === "waiting";
  const isGamePhase = ctx?.phase === "realtimePhase";
  const showCountdown = isGamePhase && !showBoard;

  if (!G || !ctx) {
    console.warn("Board: G or ctx is undefined!");
    return <div>Loading game state...</div>;
  }

  if (!G.board && ctx.phase !== "waiting") {
    console.warn("Board: No board data but not in waiting phase!");
    return <div>Initializing board...</div>;
  }

  const collected = G.playerCollections[playerID] || [];

  return (
    <div>
      {isWaitingPhase && <WaitingRoom {...props} />}

      {showCountdown && <Countdown onFinish={() => setShowBoard(true)} />}

      {isGamePhase && showBoard && (
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 200px)",
              justifyContent: "center",
              gap: "10px",
              margin: "50px 0",
              backgroundColor: "#f0f8ff",
              padding: "30px",
              borderRadius: "10px",
            }}
          >
            {G.board.map((card, index) => {
              return (
                <div
                  key={index}
                  style={{
                    border: "1px solid gray",
                    borderRadius: "8px",
                    padding: "10px",
                    width: "150px",
                    height: "150px",
                    cursor: card ? "pointer" : "default",
                    backgroundColor: card ? "white" : "#eee",
                    position: "relative",
                    transition: "transform 0.3s ease",
                  }}
                  onClick={() => card && moves.takeCard(card.id, playerID)}
                  onMouseEnter={(e) => {
                    if (card)
                      e.currentTarget.style.transform = `translateY(-5px)`;
                  }}
                  onMouseLeave={(e) => {
                    if (card) e.currentTarget.style.transform = `translateY(0)`;
                  }}
                >
                  {card ? (
                    <>
                      <p>{card.color}</p>
                      <p>{card.size}</p>
                      <p>{card.mood}</p>
                    </>
                  ) : (
                    <p style={{ color: "#999" }}>taken</p>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ height: "200px" }}>
            {collected.map((card, index) => (
              <div
                key={card.id}
                style={{
                  backgroundColor: "#fff",
                  border: "2px solid green",
                  borderRadius: "8px",
                  padding: "10px",
                  width: "150px",
                  height: "150px",
                  position: "absolute",
                  left: "50%",
                  transform: `translateX(-50%) translateY(-${index * 5}px)`,
                  zIndex: index,
                  transition: "transform 0.3s ease",
                }}
              >
                <p>{card.color}</p>
                <p>{card.size}</p>
                <p>{card.mood}</p>
              </div>
            ))}
          </div>

          <div>
            <ToggleButton
              checked={checked}
              onChange={(e) => {
                setChecked(e.value);
                moves.pass(playerID);
              }}
              onLabel="Pass"
              offLabel="You Passed"
              disabled={!checked || G.gameOver}
            />
          </div>

          {G.gameOver && G.finalScores && (
            <GameOverModal scores={G.finalScores} ctx={ctx} />
          )}
        </div>
      )}
    </div>
  );
};
