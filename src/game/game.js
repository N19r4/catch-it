// src/game.js
// import { INVALID_MOVE } from 'boardgame.io/core';

function createDeck() {
  const deck = [];
  const colors = ['brown', 'white', 'black'];
  const sizes = ['small', 'medium', 'large'];
  const moods = ['happy', 'angry', 'sad'];
  let id = 0;

  for (const color of colors) {
    for (const size of sizes) {
      for (const mood of moods) {
        deck.push({ id: id++, color, size, mood });
      }
    }
  }
  return deck;
}


const differsByOneFeature = (cardA, cardB) => {
  let diffCount = 0;
  
  if (cardA.color !== cardB.color) diffCount++;
  if (cardA.size !== cardB.size) diffCount++;
  if (cardA.mood !== cardB.mood) diffCount++;

  return diffCount === 1 || diffCount === 0; 
}

const calculateScore = (collection) => {
  if (collection.length < 2) return 0;

  let maxChainLength = 0; 
  let currentChainLength = 1; 

  for (let i = 0; i < collection.length - 1; i++) {
    const cardA = collection[i];
    const cardB = collection[i+1];

    if (differsByOneFeature(cardA, cardB)) {
      currentChainLength++;
    } else {
      maxChainLength = Math.max(maxChainLength, currentChainLength);
      currentChainLength = 1;
    }
  }

  maxChainLength = Math.max(maxChainLength, currentChainLength);
  return maxChainLength > 1 ? maxChainLength : 0;
}

export const CatchIt = {
  setup: (ctx) => {
    const deck = createDeck();
    let shuffledDeck = ctx.random.Shuffle(deck);

    const boardCards = shuffledDeck.slice(0, 16);
    shuffledDeck = shuffledDeck.slice(16);

    const playerCollections = [];
    ctx.numPlayers = 3;
    for (let i = 0; i < ctx.numPlayers; i++) {
      const startingCard = shuffledDeck.splice(0, 1);
      playerCollections.push(startingCard);
    }

    return {
      board: boardCards,
      playerCollections: playerCollections,
      passedPlayers: Array(ctx.numPlayers).fill(false),
    };
  },

  moves: {
    takeCard({ G, ctx }, cardId) {
      const indexOnBoard = G.board.findIndex(card => card != null && card.id === cardId);
      if (indexOnBoard !== -1) {
        const takenCard = G.board[indexOnBoard];
        G.board[indexOnBoard] = null;
        G.playerCollections[ctx.currentPlayer].push(takenCard);
      }
    },
    pass({ G, ctx }) {
      const newPassedPlayers = [...G.passedPlayers];
      newPassedPlayers[ctx.currentPlayer] = true;
      return { ...G, passedPlayers: newPassedPlayers };
    }
  },

  endIf: (G, ctx) => {
    if ((G.board && G.board.every(card => card === null)) || (G.newPassedPlayers && G.passedPlayers.every((passed) => passed))) {

      const finalScores = [];
      for (let i = 0; i < ctx.numPlayers; i++) {
        const collection = G.playerCollections[i];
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

      console.log("Game Over! Final Scores:", finalScores, "Winner: Player", winnerID);
      return { 
        winner: winnerID, 
        scores: finalScores 
      };
    }
  },

  turn: {
    activePlayers: { all: 'realtimePhase' },
  },

  phases: {
    realtimePhase: {
      start: true,
      movesPerTurn: null,
      endIf: () => false,
    },
  },
};
