const { Server } = require("boardgame.io/server");
const { CatchIt } = require("../src/game/game.js");

const server = Server({
  games: [CatchIt],
  origins: ["http://localhost:3000", "http://127.0.0.1:3000"],
});

const PORT = process.env.PORT || 8000;

server.run(PORT, () => {
  console.log(`=== Boardgame.io Server ===`);
  console.log(`Port: ${PORT}`);
  console.log(`Games: ${CatchIt.name}`);
  console.log(`Min/Max Players: ${CatchIt.minPlayers}-${CatchIt.maxPlayers}`);
  console.log(`Origins: http://localhost:3000`);
  console.log(`===========================`);
});
