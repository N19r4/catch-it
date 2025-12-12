// src/game.js
// import { INVALID_MOVE } from 'boardgame.io/core';

const createDeck = () => {
  const deck = [];
  const colors = ["brown", "white", "black"];
  const sizes = ["small", "medium", "large"];
  const moods = ["happy", "angry", "sad"];
  let id = 0;

  for (const color of colors) {
    for (const size of sizes) {
      for (const mood of moods) {
        deck.push({ id: id++, color, size, mood });
      }
    }
  }
  return deck;
};

const differsByOneFeature = (cardA, cardB) => {
  let diffCount = 0;

  if (cardA.color !== cardB.color) diffCount++;
  if (cardA.size !== cardB.size) diffCount++;
  if (cardA.mood !== cardB.mood) diffCount++;

  return diffCount === 1 || diffCount === 0;
};

const calculateScore = (collection) => {
  if (collection.length < 2) return 0;

  let currentChainLength = 1;

  for (let i = 0; i < collection.length - 1; i++) {
    const cardA = collection[i];
    const cardB = collection[i + 1];

    if (differsByOneFeature(cardA, cardB)) currentChainLength++;
    else return currentChainLength;
  }
};

exports.CatchIt = {
  name: "catch-it",
  setup: (ctx) => {
    return {
      readyStatus: Array(ctx.numPlayers).fill(false),
      board: [],
      playerCollections: [],
      passedPlayers: Array(ctx.numPlayers).fill(false),
    };
  },

  moves: {
    takeCard({ G, ctx }, cardId, playerID) {
      const indexOnBoard = G.board.findIndex(
        (card) => card != null && card.id === cardId
      );
      if (indexOnBoard !== -1) {
        const takenCard = G.board[indexOnBoard];
        G.board[indexOnBoard] = null;
        G.playerCollections[playerID].push(takenCard);
      }
    },

    pass({ G, ctx }, playerID) {
      const newPassedPlayers = [...G.passedPlayers];
      newPassedPlayers[playerID] = true;
      return { ...G, passedPlayers: newPassedPlayers };
    },

    toggleReady: ({ G, ctx }, playerID) => {
      G.readyStatus[playerID] = !G.readyStatus[playerID];
    },
  },

  endIf: ({ G, ctx }) => {
    if (
      (G.board && G.board.every((card) => card === null)) ||
      (G.passedPlayers && G.passedPlayers.every((passed) => passed))
    ) {
      const finalScores = [];
      for (let i = 0; i < ctx.numPlayers; i++) {
        const collection = G.playerCollections[i];
        if (!collection) return;

        finalScores[i] = calculateScore(collection);
      }

      let winnerID = 0;
      let maxScore = 0;
      for (let i = 0; i < finalScores.length; i++) {
        if (finalScores[i] > maxScore) {
          maxScore = finalScores[i];
          winnerID = i;
        }
      }

      console.log("Game Over! Final Scores:", finalScores, "Winner:", winnerID);
      return {
        winner: winnerID,
        scores: finalScores,
      };
    }
  },

  turn: {
    activePlayers: { all: "realtimePhase" },
  },

  phases: {
    waiting: {
      start: true,
      next: "realtimePhase",

      endIf: ({ G, ctx }) => {
        if (!G.readyStatus) return false;

        if (G.readyStatus.length === 0) return false;

        if (G.readyStatus.length !== ctx.numPlayers) return false;

        return G.readyStatus.every((status) => status === true);
      },
    },

    realtimePhase: {
      movesPerTurn: null,
      onBegin: ({ G, ctx, events, random }) => {
        const deck = createDeck();
        let shuffledDeck = random.Shuffle(deck);

        const boardCards = shuffledDeck.slice(0, 16);
        shuffledDeck = shuffledDeck.slice(16);

        const playerCollections = Array(ctx.numPlayers)
          .fill(null)
          .map(() => []);

        for (let i = 0; i < ctx.numPlayers; i++) {
          const startingCard = shuffledDeck.splice(0, 1)[0];
          playerCollections[i].push(startingCard);
        }
        G.board = boardCards;
        G.playerCollections = playerCollections;
      },
      endIf: () => false,
    },
  },
};

module.exports = { CatchIt };
