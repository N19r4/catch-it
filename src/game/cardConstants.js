// Card property constants
// Centralized configuration for card properties
// Modify these values to change game cards without updating multiple files

const CARD_PROPERTIES = {
  colors: ["violet", "green", "orange"],
  sizes: ["small", "medium", "large"],
  feathers: ["blue", "red", "yellow"],
};

// Total number of copies of each unique card in the deck
const DECK_COPIES = 3;

module.exports = { CARD_PROPERTIES, DECK_COPIES };
