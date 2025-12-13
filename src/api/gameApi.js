// const API_URL =
//   "https://catchit-backend-517247682734.europe-central2.run.app/games/catch-it";
const API_URL = "http://localhost:8080/games/catch-it";
const MOCK = false;

// Mock helper
function mockResponse(data, delay = 500) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), delay);
  });
}

// Request helper
async function request(endpoint, method = "GET", body) {
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${API_URL}${endpoint}`, options);

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message || "API request failed");
  }

  return res.json().catch(() => ({}));
}

// POST create match
export async function createGameMatch({
  playerName,
  numPlayers,
  isPrivate,
  password,
}) {
  if (MOCK) {
    return mockResponse({
      matchID: "ABC123",
      owner: playerName,
      numPlayers,
      isPrivate,
    });
  }

  try {
    const response = await request("/matches/create", "POST", {
      playerName,
      numPlayers,
      isPrivate,
      password,
    });
    return response;
  } catch (err) {
    throw err;
  }
}

// GET match info
export function getMatchDetails(matchID) {
  if (MOCK) {
    if (matchID === "NOTFOUND") {
      return mockResponse({ exists: false });
    }

    if (matchID === "PUBLIC") {
      return mockResponse({
        exists: true,
        isPrivate: false,
        numPlayers: 4,
        currentPlayers: 2,
      });
    }

    if (matchID === "PRIVATE") {
      return mockResponse({
        exists: true,
        isPrivate: true,
        numPlayers: 4,
        currentPlayers: 1,
      });
    }

    // default
    return mockResponse({
      exists: true,
      isPrivate: false,
      numPlayers: 4,
      currentPlayers: 1,
    });
  }
  return request(`/matches/${matchID}`, "GET");
}

/* // GET list of matches
export function getAllMatches() {
  console.log("Jestem w getAllMatches");
  const result = request(`/api/lobbies`, "GET");
  console.log("Result to: ", result);
  return result;
} */

export async function getAllMatches() {
  console.log("Jestem w getAllMatches");

  // nadpisujemy endpoint tylko dla tego requestu
  const endpoint = "http://localhost:8080/api/lobbies";

  const result = await fetch(endpoint, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  // rozpakowujemy JSON raz
  const data = await result.json().catch(() => ({}));

  if (!result.ok) {
    throw new Error(data.message || "API request failed");
  }

  console.log("Result to:", data);
  return data;
}

// POST join match
export function joinGameMatch({ matchID, playerName, password }) {
  if (MOCK) {
    if (matchID === "FULL") {
      return mockResponse({ success: false, error: "MATCH_FULL" });
    }

    if (matchID === "PRIVATE" && password !== "1234") {
      return mockResponse({ success: false, error: "WRONG_PASSWORD" });
    }

    // default
    return mockResponse({
      success: true,
      matchID: "ABC123",
      playerName,
      players: [playerName, "Kasia"],
      numPlayers: 4,
    });
  }
  return request(`/matches/join`, "POST", {
    matchID,
    playerName,
    password,
  });
}

// GET match status
export function getMatchStatus(matchID) {
  if (MOCK) {
    return mockResponse({
      matchID: "ABC123",
      owner: "Ola",
      players: ["Ola", "Kasia"],
      numPlayers: 2,
      allPlayersJoined: true,
    });
  }
  return request(`/matches/${matchID}/status`, "GET");
}

// POST start match
export function startGameMatch({ matchID, initiator }) {
  if (MOCK) {
    return mockResponse({
      started: true,
    });
  }
  return request(`/matches/${matchID}/start`, "POST", {
    initiator,
  });
}
