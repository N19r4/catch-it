const { Server } = require('boardgame.io/server');
const { CatchIt } = require('../src/game/game.js');
const cors = require('@koa/cors');

const server = Server({ games: [CatchIt], origins: ['http://localhost:3000'] });

server.app.use(cors(
  {
    origin: "http://localhost:3000",
    credentials: true
  }
));

server.run(8000, () => {
  console.log('--- Serwer testowy działa na porcie 8000 ---');
});