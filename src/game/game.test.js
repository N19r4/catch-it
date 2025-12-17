const { differsByOneFeature } = require("./game");
const { CARD_PROPERTIES } = require("./cardConstants");

describe("differsByOneFeature", () => {
  describe("when cards differ by exactly one feature", () => {
    test("returns true when only color differs", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[1],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const result = differsByOneFeature(cardA, cardB);
      console.log(
        `🎴 Comparing: [${cardA.color}-${cardA.size}-${cardA.feather}] vs [${cardB.color}-${cardB.size}-${cardB.feather}] → ${result}`
      );
      expect(result).toBe(true);
    });

    test("returns true when only size differs", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "large",
        feather: CARD_PROPERTIES.feathers[0],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(true);
    });

    test("returns true when only feather differs", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[1],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(true);
    });
  });

  describe("when cards are identical", () => {
    test("returns true when all features are the same (0 differences - game allows taking identical cards)", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(true);
    });
  });

  describe("when cards differ by two features", () => {
    test("returns false when color and size differ", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[1],
        size: "large",
        feather: CARD_PROPERTIES.feathers[0],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(false);
    });

    test("returns false when color and feather differ", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[1],
        size: "small",
        feather: CARD_PROPERTIES.feathers[1],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(false);
    });

    test("returns false when size and feather differ", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "large",
        feather: CARD_PROPERTIES.feathers[1],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(false);
    });
  });

  describe("when cards differ by all three features", () => {
    test("returns false when color, size, and feather all differ", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[1],
        size: "large",
        feather: CARD_PROPERTIES.feathers[1],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(false);
    });
  });

  describe("edge cases with all possible combinations", () => {
    test("handles different colors correctly", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[2],
        size: "medium",
        feather: CARD_PROPERTIES.feathers[2],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[2],
        size: "large",
        feather: CARD_PROPERTIES.feathers[2],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(true);
    });

    test("handles all different colors", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardC = {
        color: CARD_PROPERTIES.colors[1],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };

      expect(differsByOneFeature(cardA, cardB)).toBe(true); // identical (0 differences allowed)
      expect(differsByOneFeature(cardA, cardC)).toBe(true); // only color differs
    });
  });

  describe("specific return value validation", () => {
    test("returns exactly true for valid single difference", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[1],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const result = differsByOneFeature(cardA, cardB);
      expect(result).toBe(true);
      expect(result).not.toBe(false);
    });

    test("returns exactly true for identical cards (0 differences allowed)", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const result = differsByOneFeature(cardA, cardB);
      expect(result).toBe(true);
      expect(result).not.toBe(false);
    });

    test("returns exactly false for two differences", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[1],
        size: "large",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const result = differsByOneFeature(cardA, cardB);
      expect(result).toBe(false);
      expect(result).not.toBe(true);
    });

    test("returns exactly false for three differences", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[1],
        size: "large",
        feather: CARD_PROPERTIES.feathers[1],
      };
      const result = differsByOneFeature(cardA, cardB);
      expect(result).toBe(false);
      expect(result).not.toBe(true);
    });
  });

  describe("boundary and increment testing", () => {
    test("difference count exactly equals 1 for single feature change", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "large",
        feather: CARD_PROPERTIES.feathers[0],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(true);
    });

    test("difference count is 0 for identical cards (returns true)", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(true);
    });

    test("difference count is 2 for two feature changes", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[0],
        size: "large",
        feather: CARD_PROPERTIES.feathers[1],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(false);
    });

    test("difference count is 3 for all features different", () => {
      const cardA = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const cardB = {
        color: CARD_PROPERTIES.colors[1],
        size: "large",
        feather: CARD_PROPERTIES.feathers[1],
      };
      expect(differsByOneFeature(cardA, cardB)).toBe(false);
    });
  });

  describe("comparison operator validation", () => {
    test("validates color comparison with !== operator", () => {
      const same = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const different = {
        color: CARD_PROPERTIES.colors[1],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      expect(differsByOneFeature(same, different)).toBe(true);
      expect(differsByOneFeature(same, same)).toBe(true);
    });

    test("validates size comparison with !== operator", () => {
      const same = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const different = {
        color: CARD_PROPERTIES.colors[0],
        size: "large",
        feather: CARD_PROPERTIES.feathers[0],
      };
      expect(differsByOneFeature(same, different)).toBe(true);
      expect(differsByOneFeature(same, same)).toBe(true);
    });

    test("validates feather comparison with !== operator", () => {
      const same = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[0],
      };
      const different = {
        color: CARD_PROPERTIES.colors[0],
        size: "small",
        feather: CARD_PROPERTIES.feathers[1],
      };
      expect(differsByOneFeature(same, different)).toBe(true);
      expect(differsByOneFeature(same, same)).toBe(true);
    });
  });

  describe("each feature independently", () => {
    const baseCard = {
      color: CARD_PROPERTIES.colors[0],
      size: "small",
      feather: CARD_PROPERTIES.feathers[0],
    };

    test("only color different returns true", () => {
      expect(
        differsByOneFeature(baseCard, {
          ...baseCard,
          color: CARD_PROPERTIES.colors[1],
        })
      ).toBe(true);
    });

    test("only size different returns true", () => {
      expect(
        differsByOneFeature(baseCard, { ...baseCard, size: "large" })
      ).toBe(true);
    });

    test("only feather different returns true", () => {
      expect(
        differsByOneFeature(baseCard, {
          ...baseCard,
          feather: CARD_PROPERTIES.feathers[1],
        })
      ).toBe(true);
    });

    test("no features different returns true (0 differences allowed)", () => {
      expect(differsByOneFeature(baseCard, { ...baseCard })).toBe(true);
    });
  });
});
