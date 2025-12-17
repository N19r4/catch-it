const { Client } = require("boardgame.io/client");
const { CatchIt } = require("./game");

describe("Concurrent card taking", () => {
  let client;

  beforeEach(() => {
    console.log("\n🎮 Setting up test client...");
    // Create a single client for testing
    client = Client({
      game: CatchIt,
      numPlayers: 2,
    });

    client.start();
    console.log("✅ Client started");
  });

  afterEach(() => {
    console.log("🧹 Cleaning up test client...");
    if (client) client.stop();
  });

  test("both players start in waiting phase", () => {
    const state = client.getState();
    expect(state.ctx.phase).toBe("waiting");
  });

  test("players can toggle ready status", () => {
    client.moves.toggleReady(0);
    const state = client.getState();
    expect(state.G.readyStatus[0]).toBe(true);
  });

  test("game transitions to realtimePhase when all players are ready", () => {
    // Both players ready up
    client.moves.toggleReady(0);
    client.moves.toggleReady(1);

    // Manually trigger phase end check by updating state
    client.updatePlayerID("0");
    const state = client.getState();

    expect(state.ctx.phase).toBe("realtimePhase");
    expect(state.G.board).toHaveLength(25);
    expect(state.G.playerCollections).toHaveLength(2);
  });

  test("only first player successfully takes a card when both try for the same card", () => {
    console.log("📝 Test: Race condition for same card");

    // Get both players ready to start the game
    client.moves.toggleReady(0);
    client.moves.toggleReady(1);
    console.log("✓ Both players ready");

    // Get initial state
    const initialState = client.getState();
    expect(initialState.ctx.phase).toBe("realtimePhase");
    console.log(`✓ Phase: ${initialState.ctx.phase}`);

    // Find a card on the board
    const cardToTake = initialState.G.board.find((card) => card !== null);
    expect(cardToTake).toBeDefined();
    const cardId = cardToTake.id;
    console.log(
      `🎴 Target card ID: ${cardId}, Color: ${cardToTake.color}, Size: ${cardToTake.size}, Feather: ${cardToTake.feather}`
    );

    // Count initial cards in collections
    const initialPlayer0Cards = initialState.G.playerCollections[0].length;
    const initialPlayer1Cards = initialState.G.playerCollections[1].length;
    console.log(
      `📊 Initial - Player 0: ${initialPlayer0Cards} cards, Player 1: ${initialPlayer1Cards} cards`
    );

    // Player 0 takes the card first
    client.moves.takeCard(cardId, 0);
    console.log("🎯 Player 0 attempts to take card");

    // Player 1 attempts to take the same card (should fail since it's already taken)
    client.moves.takeCard(cardId, 1);
    console.log("🎯 Player 1 attempts to take same card");

    // Get final state
    const finalState = client.getState();

    // Check if player 0 has the card
    const player0HasCard = finalState.G.playerCollections[0].some(
      (c) => c.id === cardId
    );
    // Check if player 1 has the card
    const player1HasCard = finalState.G.playerCollections[1].some(
      (c) => c.id === cardId
    );

    console.log(
      `📊 Final - Player 0: ${finalState.G.playerCollections[0].length} cards (has target: ${player0HasCard})`
    );
    console.log(
      `📊 Final - Player 1: ${finalState.G.playerCollections[1].length} cards (has target: ${player1HasCard})`
    );

    // Only player 0 should have successfully taken the card
    expect(player0HasCard).toBe(true);
    expect(player1HasCard).toBe(false);
    console.log(
      "✅ Only Player 0 got the card (race condition handled correctly)"
    );

    // The card should no longer be on the board
    const cardStillOnBoard = finalState.G.board.some(
      (c) => c !== null && c.id === cardId
    );
    expect(cardStillOnBoard).toBe(false);

    // Player 0 should have one more card, player 1 should have the same
    expect(finalState.G.playerCollections[0].length).toBe(
      initialPlayer0Cards + 1
    );
    expect(finalState.G.playerCollections[1].length).toBe(initialPlayer1Cards);
  });

  test("multiple players can take different cards", () => {
    // Get both players ready
    client.moves.toggleReady(0);
    client.moves.toggleReady(1);

    const initialState = client.getState();

    // Find two different cards on the board
    const availableCards = initialState.G.board.filter((card) => card !== null);
    expect(availableCards.length).toBeGreaterThanOrEqual(2);

    const card1 = availableCards[0];
    const card2 = availableCards[1];

    // Each player takes a different card
    client.moves.takeCard(card1.id, 0);
    client.moves.takeCard(card2.id, 1);

    const finalState = client.getState();

    // Both players should have their respective cards
    const player0HasCard1 = finalState.G.playerCollections[0].some(
      (c) => c.id === card1.id
    );
    const player1HasCard2 = finalState.G.playerCollections[1].some(
      (c) => c.id === card2.id
    );

    expect(player0HasCard1).toBe(true);
    expect(player1HasCard2).toBe(true);

    // Both cards should be removed from board
    const card1OnBoard = finalState.G.board.some(
      (c) => c !== null && c.id === card1.id
    );
    const card2OnBoard = finalState.G.board.some(
      (c) => c !== null && c.id === card2.id
    );

    expect(card1OnBoard).toBe(false);
    expect(card2OnBoard).toBe(false);
  });

  test("attempting to take an already taken card does nothing", () => {
    // Get both players ready
    client.moves.toggleReady(0);
    client.moves.toggleReady(1);

    const initialState = client.getState();
    const cardToTake = initialState.G.board.find((card) => card !== null);
    expect(cardToTake).toBeDefined();
    const cardId = cardToTake.id;

    // Player 0 takes the card first
    client.moves.takeCard(cardId, 0);

    const midState = client.getState();
    const player0CardsCount = midState.G.playerCollections[0].length;

    // Player 1 attempts to take the same card (already taken)
    client.moves.takeCard(cardId, 1);

    const finalState = client.getState();

    // Player 1 should not have gained the card
    const player1HasCard = finalState.G.playerCollections[1].some(
      (c) => c.id === cardId
    );
    expect(player1HasCard).toBe(false);

    // Player 0 should still have the same number of cards
    expect(finalState.G.playerCollections[0].length).toBe(player0CardsCount);
  });

  test("game ends when all players pass", () => {
    // Get both players ready
    client.moves.toggleReady(0);
    client.moves.toggleReady(1);

    expect(client.getState().G.gameOver).toBe(false);

    // Both players pass
    client.moves.pass(0);
    client.moves.pass(1);

    const finalState = client.getState();

    // Game should be over
    expect(finalState.G.gameOver).toBe(true);
    expect(finalState.G.finalScores).toBeDefined();
    expect(finalState.G.winner).toBeDefined();
  });
});
