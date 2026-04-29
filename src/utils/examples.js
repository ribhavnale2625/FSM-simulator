
export const EXAMPLES = {
  binaryIncrementer: {
    states: ["S0", "S1"],
    alphabet: ["0", "1"],
    outputAlphabet: ["0", "1"],
    transitions: {
      "S0,0": "S0",
      "S0,1": "S1",
      "S1,0": "S0",
      "S1,1": "S1"
    },
    outputs: {
      "S0,0": "0",
      "S0,1": "1",
      "S1,0": "1",
      "S1,1": "0"
    },
    initialState: "S0",
    type: "mealy"
  },
  parityChecker: {
    states: ["Even", "Odd"],
    alphabet: ["0", "1"],
    outputAlphabet: ["0", "1"],
    transitions: {
      "Even,0": "Even",
      "Even,1": "Odd",
      "Odd,0": "Odd",
      "Odd,1": "Even"
    },
    outputs: {
      "Even": "0",
      "Odd": "1"
    },
    initialState: "Even",
    type: "moore"
  }
};
