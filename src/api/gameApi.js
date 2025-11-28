const API_URL = "http://localhost:3000";
const MOCK = true;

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
    headers: { "Content-Type": "application/json" },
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
export function createGameMatch({
  playerName,
  numPlayers,
  isPrivate,
  password,
}) {
  if (MOCK) {
    return mockResponse({
      matchId: "ABC123",
      owner: playerName,
      numPlayers,
      isPrivate,
    });
  }
  return request("/matches/create", "POST", {
    playerName,
    numPlayers,
    isPrivate,
    password,
  });
}

// GET match info
export function getMatchDetails(matchId) {
  if (MOCK) {
    if (matchId === "NOTFOUND") {
      return mockResponse({ exists: false });
    }

    if (matchId === "PUBLIC") {
      return mockResponse({
        exists: true,
        isPrivate: false,
        numPlayers: 4,
        currentPlayers: 2,
      });
    }

    if (matchId === "PRIVATE") {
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
  return request(`/matches/${matchId}`, "GET");
}

// POST join match
export function joinGameMatch({ matchId, playerName, password }) {
  if (MOCK) {
    if (matchId === "FULL") {
      return mockResponse({ success: false, error: "MATCH_FULL" });
    }

    if (matchId === "PRIVATE" && password !== "1234") {
      console.log("Wrong password");
      return mockResponse({ success: false, error: "WRONG_PASSWORD" });
    }

    // default
    return mockResponse({
      success: true,
      matchId: "ABC123",
      playerName,
      players: [playerName, "Kasia"],
      numPlayers: 4,
    });
  }
  return request(`/matches/${matchId}/join`, "POST", {
    matchId,
    playerName,
    password,
  });
}

// GET match status
export function getMatchStatus(matchId) {
  if (MOCK) {
    return mockResponse({
      matchId: "ABC123",
      owner: "Ola",
      players: ["Ola", "Kasia"],
      numPlayers: 4,
      allPlayersJoined: false,
    });
  }
  return request(`/matches/${matchId}/status`, "GET");
}

// POST start match
export function startGameMatch({ matchId, initiator }) {
  if (MOCK) {
    return mockResponse({
      started: true,
    });
  }
  return request(`/matches/${matchId}/start`, "POST", {
    initiator,
  });
}
