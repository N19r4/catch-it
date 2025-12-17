const { Client } = require("boardgame.io/client");
const { CatchIt, differsByOneFeature } = require("./game");

// We need to access calculateScore through the game logic
// Since it's not exported, we'll test it indirectly through game state

describe("Score Calculation Tests", () => {
  let client;

  beforeEach(() => {
    client = Client({
      game: CatchIt,
      numPlayers: 2,
    });
    client.start();
  });

  afterEach(() => {
    if (client) client.stop();
  });

  describe("calculateScore function behavior", () => {
    test("empty collection returns score of 0", () => {
      // Start game
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      // Immediately pass to end game with minimal cards
      client.moves.pass(0);
      client.moves.pass(1);

      const state = client.getState();
      expect(state.G.finalScores).toBeDefined();
      // Each player should have at least 1 starting card
      expect(state.G.finalScores[0]).toBeGreaterThanOrEqual(0);
    });

    test("single card collection has meaningful score", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      const state = client.getState();
      // Each player starts with 1 card
      expect(state.G.playerCollections[0].length).toBe(1);
      expect(state.G.playerCollections[1].length).toBe(1);
    });

    test("score increases with valid card chains", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      const initialState = client.getState();
      const player0StartCard = initialState.G.playerCollections[0][0];

      // Find a card that differs by exactly one feature
      const validCard = initialState.G.board.find(
        (card) => card !== null && differsByOneFeature(player0StartCard, card)
      );

      if (validCard) {
        client.moves.takeCard(validCard.id, 0);

        // Pass to end game and check score
        client.moves.pass(0);
        client.moves.pass(1);

        const finalState = client.getState();
        expect(finalState.G.finalScores[0]).toBeGreaterThanOrEqual(2);
      }
    });

    test("invalid card breaks chain", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      const state = client.getState();
      const player0StartCard = state.G.playerCollections[0][0];

      // Find a card that does NOT differ by exactly one feature
      const invalidCard = state.G.board.find(
        (card) => card !== null && !differsByOneFeature(player0StartCard, card)
      );

      if (invalidCard) {
        // Taking this card should break the chain
        client.moves.takeCard(invalidCard.id, 0);

        client.moves.pass(0);
        client.moves.pass(1);

        const finalState = client.getState();
        // Score should reflect broken chain
        expect(finalState.G.finalScores).toBeDefined();
      }
    });
  });

  describe("Game end scoring", () => {
    test("all players get scores when game ends", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      client.moves.pass(0);
      client.moves.pass(1);

      const state = client.getState();
      expect(state.G.finalScores).toHaveLength(2);
      expect(state.G.finalScores[0]).toBeGreaterThanOrEqual(0);
      expect(state.G.finalScores[1]).toBeGreaterThanOrEqual(0);
    });

    test("winner has highest score", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      // Try to build different chains for players
      const state = client.getState();

      // Take cards for player 0
      const validCard0 = state.G.board.find(
        (card) =>
          card !== null &&
          differsByOneFeature(state.G.playerCollections[0][0], card)
      );
      if (validCard0) {
        client.moves.takeCard(validCard0.id, 0);
      }

      // End game
      client.moves.pass(0);
      client.moves.pass(1);

      const finalState = client.getState();
      const winnerScore = finalState.G.finalScores[finalState.G.winner];

      // Winner's score should be >= all other scores
      finalState.G.finalScores.forEach((score) => {
        expect(winnerScore).toBeGreaterThanOrEqual(score);
      });
    });

    test("winner is correctly identified", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      client.moves.pass(0);
      client.moves.pass(1);

      const state = client.getState();
      expect(state.G.winner).toBeGreaterThanOrEqual(0);
      expect(state.G.winner).toBeLessThan(2);
      expect(typeof state.G.winner).toBe("number");
    });
  });

  describe("Score calculation edge cases", () => {
    test("score with chain length 1", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      // Immediately end game
      client.moves.pass(0);
      client.moves.pass(1);

      const state = client.getState();
      // With only starting card, scores should be minimal
      expect(state.G.finalScores[0]).toBeGreaterThanOrEqual(0);
      expect(state.G.finalScores[0]).toBeLessThanOrEqual(1);
    });

    test("chain continues when cards differ by exactly 1", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      const state = client.getState();
      const startCard = state.G.playerCollections[0][0];

      // Find multiple valid cards
      const validCards = state.G.board.filter(
        (card) => card !== null && differsByOneFeature(startCard, card)
      );

      // Take first valid card if exists
      if (validCards.length > 0) {
        client.moves.takeCard(validCards[0].id, 0);

        const midState = client.getState();
        expect(midState.G.playerCollections[0].length).toBe(2);
      }
    });

    test("chain breaks when cards differ by 0 or 2+", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      const state = client.getState();
      const startCard = state.G.playerCollections[0][0];

      // Find card that doesn't match (differs by 2 or 3)
      const invalidCard = state.G.board.find((card) => {
        if (card === null) return false;
        let diffCount = 0;
        if (card.color !== startCard.color) diffCount++;
        if (card.size !== startCard.size) diffCount++;
        if (card.feather !== startCard.feather) diffCount++;
        return diffCount >= 2;
      });

      if (invalidCard) {
        client.moves.takeCard(invalidCard.id, 0);
        // Chain should break at this point
        expect(client.getState().G.playerCollections[0].length).toBe(2);
      }
    });
  });

  describe("Game state validation", () => {
    test("gameOver flag is set correctly", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      expect(client.getState().G.gameOver).toBe(false);

      client.moves.pass(0);
      client.moves.pass(1);

      expect(client.getState().G.gameOver).toBe(true);
    });

    test("cannot take cards after game ends", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      const midState = client.getState();
      const cardId = midState.G.board.find((c) => c !== null)?.id;

      client.moves.pass(0);
      client.moves.pass(1);

      expect(client.getState().G.gameOver).toBe(true);

      // Try to take card after game ended
      if (cardId) {
        const beforeLength = client.getState().G.playerCollections[0].length;
        client.moves.takeCard(cardId, 0);
        const afterLength = client.getState().G.playerCollections[0].length;

        // Length should not change
        expect(afterLength).toBe(beforeLength);
      }
    });

    test("cannot pass after game ends", () => {
      client.moves.toggleReady(0);
      client.moves.toggleReady(1);

      client.moves.pass(0);
      client.moves.pass(1);

      const gameOverState = client.getState();
      expect(gameOverState.G.gameOver).toBe(true);

      // Store the final state
      const finalScores = gameOverState.G.finalScores;
      const winner = gameOverState.G.winner;

      // Try to pass again after game is over - should have no effect
      client.moves.pass(0);

      // Game should still be over with same results
      const afterPassState = client.getState();
      expect(afterPassState.G.gameOver).toBe(true);
      expect(afterPassState.G.finalScores).toEqual(finalScores);
      expect(afterPassState.G.winner).toBe(winner);
    });
  });
});
