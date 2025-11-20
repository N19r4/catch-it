import { useState, useEffect } from "react";
import { ToggleButton } from "primereact/togglebutton";
import { Dialog } from "primereact/dialog";
import { Card } from "primereact/card";
import { ProgressBar } from "primereact/progressbar";
import { Users } from "./Users";

const GameOverModal = ({ scores }) => {
  if (!scores) return null;

  const maxScore = Math.max(...scores);
  const winners = scores.reduce((acc, score, index) => {
    if (score === maxScore) acc.push(index);
    return acc;
  }, []);
  const winnerText =
    winners.length > 1
      ? `Winners: Players ${winners.join(", ")}`
      : `Winner: Player ${winners[0]}`;

  return (
    <Dialog
      header="Game is Over!"
      visible={true}
      style={{ width: "300px" }}
      closable={false}
      draggable={false}
      modal
    >
      <p>{winnerText}</p>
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
      ></ProgressBar>
      {/* <Users /> */}

      <ToggleButton
        onChange={(e) => {
          setChecked(e.value);
          moves.toggleReady(playerID);
        }}
        className="w-9rem"
        onLabel="I am ready"
        offLabel="I'm not ready"
        onIcon="pi pi-check"
        offIcon="pi pi-times"
        checked={checked}
      />
    </Dialog>
  );
};

const Countdown = ({ onFinish }) => {
  const [count, setCount] = useState(3); // Zaczynamy od 3

  useEffect(() => {
    if (count > 0) {
      const timer = setTimeout(() => setCount(count - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      onFinish(); // Koniec odliczania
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

export const Board = ({ G, ctx, moves, playerID, reset }) => {
  const [checked, setChecked] = useState(true);
  const [showGameOver, setShowGameOver] = useState(!!ctx.gameover);

  const [showBoard, setShowBoard] = useState(false);

  const props = { ctx, G, moves, playerID };

  const isWaitingPhase = ctx.phase === "waiting";
  const isGamePhase = ctx.phase === "realtimePhase";
  const showCountdown = isGamePhase && !showBoard;

  useEffect(() => {
    if (ctx.gameover) {
      setShowGameOver(true);
    }
  }, [ctx.gameover]);

  if (!G || !G.board) return <div>Ładowanie gry...</div>;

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
              disabled={!checked}
            />
          </div>

          {showGameOver && ctx.gameover && (
            <GameOverModal scores={ctx.gameover.scores} />
          )}
        </div>
      )}
    </div>
  );
};
