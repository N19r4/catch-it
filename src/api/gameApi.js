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
    const errorBody = await res.json().catch(() => ({}));

    throw {
      status: res.status,
      detail: errorBody.detail,
    };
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

export async function getAllMatches() {
  console.log("Jestem w getAllMatches");

  const endpoint = "http://localhost:8080/api/lobbies";

  const result = await fetch(endpoint, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await result.json().catch(() => ({}));

  if (!result.ok) {
    throw new Error(data.message || "API request failed");
  }

  console.log("Result to:", data);
  return data;
}

// POST leave match
export function leaveGameMatch({ matchID, playerName }) {
  console.log("matchID: ", matchID);
  console.log("playerName: ", playerName);
  return request(`/matches/leave`, "POST", {
    matchID,
    playerName,
  });
}

// DELETE delete lobby
export async function deleteLobby({ matchID }) {
  console.log("matchID: ", matchID);

  // nadpisujemy endpoint tylko dla tego requestu
  const endpoint = `http://localhost:8080/api/lobbies/${matchID}`;

  await fetch(endpoint, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });

  console.log("Lobby deleted:", matchID);
}

// POST join match
export async function joinGameMatch({ matchID, playerName, password }) {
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

  try {
    const res = await request(`/matches/join`, "POST", {
    matchID,
    playerName,
    password,
  });
    return res;
  } catch (err) {
    console.log("joinGameMatch ERROR:", err);

    if (err.status === 404) {
      return { status: "not_found" };
    }
    if (err.status === 401) {
      return { status: "wrong_password" };
    }
    if (err.status === 409) {
      switch (err.detail) {
        case "NAME_TAKEN":
          return { status: "name_taken" };
        case "MATCH_FULL":
          return { status: "match_full" };
        default:
          return { status: "conflict" };
      }
    }

    throw err;
  }
}

// POST match status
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
    console.log("matchID: ", matchID);
    console.log("playerName: ", playerName);
    const res = await request(`/matches/${matchID}/heartbeat`, "POST", {
      playerName,
    });
    console.log("getMatchStatus OK:", res);
    return res;
  } catch (err) {
    console.log("getMatchStatus ERROR:", err);

    if (err.status === 404) {
      return { status: "not_found" };
    }

    throw err;
  }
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
