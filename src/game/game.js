// src/game.js
import { INVALID_MOVE } from "boardgame.io/core";

export const CatchIt = {
  setup: () => ({
    ready: {},
    deck: [
      { id: 1, color: "brown", size: "small", mood: "happy" },
      { id: 2, color: "white", size: "medium", mood: "angry" },
      { id: 3, color: "brown", size: "medium", mood: "happy" },
      { id: 4, color: "white", size: "small", mood: "angry" },
      { id: 5, color: "brown", size: "small", mood: "angry" },
      { id: 6, color: "white", size: "medium", mood: "happy" },
      { id: 7, color: "brown", size: "medium", mood: "angry" },
      { id: 8, color: "white", size: "small", mood: "happy" },
      { id: 9, color: "brown", size: "small", mood: "happy" },
      { id: 10, color: "white", size: "medium", mood: "angry" },
      { id: 11, color: "brown", size: "medium", mood: "happy" },
      { id: 12, color: "white", size: "small", mood: "angry" },
      { id: 13, color: "brown", size: "small", mood: "angry" },
      { id: 14, color: "white", size: "medium", mood: "happy" },
      { id: 15, color: "brown", size: "medium", mood: "angry" },
      { id: 16, color: "white", size: "small", mood: "happy" },
    ],
    collected: [{ id: 17, color: "brown", size: "small", mood: "happy" }], // karty gracza
    board: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16], // karty na planszy
  }),

  moves: {
    toggleReady(G, ctx) {
      const id = ctx.currentPlayer;
      G.ready[id] = !G.ready[id];
    },
    takeCard({ G, ctx }, cardId, index) {
      const card = G.deck.find((d) => d.id === cardId);
      if (!card) return INVALID_MOVE;

      // jeśli nie ma jeszcze żadnej karty – można wziąć
      if (G.collected.length === 0) {
        return { ...G, collected: [card] };
      }

      // const last = G.collected[G.collected.length - 1];
      // const diffCount = ['color', 'size', 'mood'].filter(
      //     (attr) => card[attr] !== last[attr]
      // ).length;

      // if (diffCount === 1) {
      //     // ok, można wziąć
      return {
        ...G,
        collected: [...G.collected, card],
        board: G.board.map((id, i) => (i === index ? null : id)),
      };
      //     }

      //     // nie spełnia warunku
      //     return INVALID_MOVE;
    },
  },
};
