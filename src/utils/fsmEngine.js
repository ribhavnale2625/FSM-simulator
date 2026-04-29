
export class FSM {
  constructor(config) {
    this.states = config.states || []; // Q
    this.alphabet = config.alphabet || []; // Σ
    this.outputAlphabet = config.outputAlphabet || []; // Δ
    this.transitions = config.transitions || {}; // δ: (state, symbol) -> nextState
    this.outputs = config.outputs || {}; // λ: Mealy (state, symbol) -> output, Moore (state) -> output
    this.initialState = config.initialState || '';
    this.type = config.type || 'auto'; // 'mealy', 'moore', or 'auto'
    
    this.currentState = this.initialState;
    this.history = [];
    
    if (this.type === 'auto') {
      this.detectType();
    }
  }

  detectType() {
    // If outputs depend on (state, symbol), it's Mealy.
    // If outputs depend only on (state), it's Moore.
    // We check the structure of the outputs object.
    const sampleOutputKey = Object.keys(this.outputs)[0];
    if (!sampleOutputKey) return;

    // Convention: Mealy keys are "state,symbol", Moore keys are "state"
    if (sampleOutputKey.includes(',')) {
      this.type = 'mealy';
    } else {
      this.type = 'moore';
    }
  }

  reset() {
    this.currentState = this.initialState;
    this.history = [];
  }

  step(symbol) {
    if (!this.states.includes(this.currentState)) {
      throw new Error(`Invalid current state: ${this.currentState}`);
    }

    const nextState = this.transitions[`${this.currentState},${symbol}`];
    if (nextState === undefined) {
      return {
        error: `No transition defined for state ${this.currentState} with input ${symbol}`,
        halted: true
      };
    }

    let output = '';
    if (this.type === 'mealy') {
      output = this.outputs[`${this.currentState},${symbol}`] || '';
    } else {
      // Moore output is based on the NEW state (conventionally) 
      // or the current state before transition. 
      // Most formal definitions: Moore output is associated with the state you are IN.
      // So for initial state, there is an initial output.
      output = this.outputs[nextState] || '';
    }

    const stepInfo = {
      step: this.history.length + 1,
      currentState: this.currentState,
      input: symbol,
      nextState: nextState,
      output: output,
      transition: `${this.currentState} --(${symbol}/${output})--> ${nextState}`
    };

    this.history.push(stepInfo);
    this.currentState = nextState;

    return { ...stepInfo, halted: false };
  }

  simulate(inputString) {
    this.reset();
    const results = [];
    


    for (const symbol of inputString) {
      const stepResult = this.step(symbol);
      if (stepResult.error) {
        results.push(stepResult);
        break;
      }
      results.push(stepResult);
    }

    return results;
  }
}

export const validateFSM = (config) => {
  const errors = [];
  if (!config.states.length) errors.push("States (Q) cannot be empty.");
  if (!config.initialState) errors.push("Initial state must be defined.");
  if (!config.states.includes(config.initialState)) errors.push("Initial state must be one of the defined states.");
  
  // Check transitions
  Object.keys(config.transitions).forEach(key => {
    const [state, symbol] = key.split(',');
    if (!config.states.includes(state)) errors.push(`Transition from undefined state: ${state}`);
    if (!config.states.includes(config.transitions[key])) errors.push(`Transition to undefined state: ${config.transitions[key]}`);
  });

  return errors;
};
