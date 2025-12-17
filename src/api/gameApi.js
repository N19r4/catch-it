// Python backend handles both lobbies AND custom match logic
// Use environment variable in production, default to local for development
const API_URL = "https://catchit-backend-517247682734.europe-central2.run.app" || "http://localhost:8001";

// Node.js boardgame.io server - for actual game play (socket connections)
// Use environment variable in production, default to local for development
const GAME_SERVER_URL = "https://catchit-server-517247682734.europe-central2.run.app" || "http://localhost:8000";

const MOCK = false;

// Mock helper
function mockResponse(data, delay = 500) {
    return new Promise((resolve) => {
        setTimeout(() => resolve(data), delay);
    });
}

// Request helper for Python API
async function request(endpoint, method = "GET", body) {
    const options = {
        method,
        headers: {
            "Content-Type": "application/json",
        },
    };

    if (body) {
        options.body = JSON.stringify(body);
    }

    const res = await fetch(`${API_URL}${endpoint}`, options);

    if (!res.ok) {
        const errorBody = await res.json().catch(() => ({}));
        throw {
            status: res.status,
            detail: errorBody.detail,
        };
    }
    return res.json().catch(() => ({}));
}

// POST create match (Python backend)
export async function createGameMatch({ playerName, numPlayers, isPrivate, password }) {
    if (MOCK) {
        return mockResponse({
            matchID: "ABC123",
            owner: playerName,
            numPlayers,
            isPrivate,
        });
    }

    return request("/games/catch-it/matches/create", "POST", {
        playerName,
        numPlayers,
        isPrivate,
        password,
    });
}

// GET match info (Python backend)
export function getMatchDetails(matchID) {
    if (MOCK) {
        if (matchID === "NOTFOUND") return mockResponse({ exists: false });
        if (matchID === "PUBLIC") return mockResponse({ exists: true, isPrivate: false, numPlayers: 4, currentPlayers: 2 });
        if (matchID === "PRIVATE") return mockResponse({ exists: true, isPrivate: true, numPlayers: 4, currentPlayers: 1 });
        return mockResponse({ exists: true, isPrivate: false, numPlayers: 4, currentPlayers: 1 });
    }
    return request(`/games/catch-it/matches/${matchID}`, "GET");
}

// GET all lobbies (Python backend)
export async function getAllMatches() {
    return request("/api/lobbies/", "GET");
}

// POST leave match (Python backend)
export function leaveGameMatch({ matchID, playerName }) {
    return request("/games/catch-it/matches/leave", "POST", {
        matchID,
        playerName,
    });
}

// DELETE lobby (Python backend)
export async function deleteLobby({ matchID }) {
    return request(`/api/lobbies/${matchID}`, "DELETE");
}

// POST join match (Python backend)
export async function joinGameMatch({ matchID, playerName, password }) {
    if (MOCK) {
        if (matchID === "FULL") return mockResponse({ success: false, error: "MATCH_FULL" });
        if (matchID === "PRIVATE" && password !== "1234") return mockResponse({ success: false, error: "WRONG_PASSWORD" });
        return mockResponse({ success: true, matchID: "ABC123", playerName, players: [playerName, "Kasia"], numPlayers: 4 });
    }

    try {
        return await request("/games/catch-it/matches/join", "POST", {
            matchID,
            playerName,
            password,
        });
    } catch (err) {
        if (err.status === 404) return { status: "not_found" };
        if (err.status === 401) return { status: "wrong_password" };
        if (err.status === 409) {
            switch (err.detail) {
                case "NAME_TAKEN": return { status: "name_taken" };
                case "MATCH_FULL": return { status: "match_full" };
                default: return { status: "conflict" };
            }
        }
        throw err;
    }
}

// POST match status/heartbeat (Python backend)
export async function getMatchStatus({ matchID, playerName }) {
    if (MOCK) {
        return mockResponse({
            matchID: "ABC123",
            owner: "Ola",
            players: ["Ola", "Kasia"],
            numPlayers: 2,
            allPlayersJoined: true,
        });
    }

    try {
        return await request(`/games/catch-it/matches/${matchID}/heartbeat`, "POST", {
            playerName,
        });
    } catch (err) {
        if (err.status === 404) return { status: "not_found" };
        throw err;
    }
}

// POST start match (Python backend)
export function startGameMatch({ matchID, initiator }) {
    if (MOCK) {
        return mockResponse({ started: true });
    }
    return request(`/games/catch-it/matches/${matchID}/start`, "POST", {
        initiator,
    });
}

// Export game server URL for boardgame.io client connection
export const gameServerURL = GAME_SERVER_URL;