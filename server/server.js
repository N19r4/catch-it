const { Server } = require('boardgame.io/server');
const { CatchIt } = require('./game/game.js');
const cors = require('@koa/cors');


const PORT = process.env.PORT || 8080;
console.log('Process env PORT:', process.env.PORT);
console.log('Starting server...');
const allowedOrigins = [
    'http://localhost:3000',
    'https://catch-it-f025f.web.app',
    'https://catchit-backend-517247682734.europe-central2.run.app',
];

const server = Server({
    games: [CatchIt],
    origins: allowedOrigins,
});

server.app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);

server.run(PORT, '0.0.0.0', () => {
    console.log(`--- Serwer działa na porcie ${PORT} ---`);
});