const { Server } = require("boardgame.io/server");
const { CatchIt } = require("../src/game/game.js");

const PORT = process.env.PORT || 8000;

// CORS origins - supports environment variable for production
// Format: comma-separated list of origins
const corsOriginsEnv = process.env.CORS_ORIGINS || "http:/ / localhost: 3000, https://catch-it-f025f.web.app";
const origins = corsOriginsEnv.split(",").map(origin => origin.trim());

const server = Server({
    games: [CatchIt],
    origins: origins,
});

server.run({
    port: PORT,
    callback: () => {
        console.log(`Server running on port ${PORT}`);
        console.log(`Allowed CORS origins: ${origins.join(", ")}`);
    },
    host: "0.0.0.0",
});