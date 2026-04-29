import React, { useState, useEffect } from 'react';
import { Upload, Play, Plus, Trash2, Settings2, Sparkles, ChevronRight, CheckCircle2 } from 'lucide-react';

const ConfigPanel = ({ config, setConfig, onStart, className = "" }) => {
  const [jsonInput, setJsonInput] = useState(JSON.stringify(config, null, 2));
  const [activeTab, setActiveTab] = useState('form'); // 'form', 'json', or 'guided'
  const [inputStr, setInputStr] = useState('1010');
  const [statesInput, setStatesInput] = useState(config.states.join(', '));
  const [alphabetInput, setAlphabetInput] = useState(config.alphabet.join(', '));

  // Guided Builder State
  const [guidedStep, setGuidedStep] = useState(0); // 0: setup, 1: state outputs (moore), 2: transitions
  const [currentStateIndex, setCurrentStateIndex] = useState(0); // For Moore state outputs step
  const [guidedConfig, setGuidedConfig] = useState({
    states: config.states || ['S0', 'S1'],
    alphabet: config.alphabet || ['0', '1'],
    type: config.type || 'mealy',
    initialState: config.initialState || 'S0',
    transitions: {},
    outputs: {}
  });

  useEffect(() => {
    const currentParsed = statesInput.split(',').map(s => s.trim()).filter(s => s !== "");
    if (JSON.stringify(currentParsed) !== JSON.stringify(config.states)) {
      setStatesInput(config.states.join(', '));
    }
  }, [config.states]);

  useEffect(() => {
    const currentParsed = alphabetInput.split(',').map(s => s.trim()).filter(s => s !== "");
    if (JSON.stringify(currentParsed) !== JSON.stringify(config.alphabet)) {
      setAlphabetInput(config.alphabet.join(', '));
    }
  }, [config.alphabet]);

  useEffect(() => {
    setGuidedConfig(prev => ({
      ...prev,
      states: config.states || prev.states,
      alphabet: config.alphabet || prev.alphabet,
      type: config.type || prev.type,
      initialState: config.initialState || prev.initialState,
    }));
  }, [config.states, config.alphabet, config.type, config.initialState]);
  const [currentPairIndex, setCurrentPairIndex] = useState(0);

  const transitionPairs = [];
  guidedConfig.states.forEach(s => {
    guidedConfig.alphabet.forEach(a => {
      transitionPairs.push({ state: s, symbol: a });
    });
  });

  const handleJsonChange = (e) => {
    setJsonInput(e.target.value);
  };

  const applyJson = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      setConfig(parsed);
    } catch (e) {
      alert("Invalid JSON: " + e.message);
    }
  };

  const startGuided = () => {
    if (guidedConfig.type === 'moore') {
      setGuidedStep(1);
      setCurrentStateIndex(0);
    } else {
      setGuidedStep(2);
      setCurrentPairIndex(0);
    }
    
    const initialGuidedConfig = {
      ...guidedConfig,
      transitions: {},
      outputs: {}
    };
    
    setGuidedConfig(initialGuidedConfig);
    setConfig(initialGuidedConfig);
  };

  const submitStateOutput = (output) => {
    const state = guidedConfig.states[currentStateIndex];
    const newOutputs = { ...guidedConfig.outputs, [state]: output };
    const newGuidedConfig = { ...guidedConfig, outputs: newOutputs };
    setGuidedConfig(newGuidedConfig);
    setConfig(newGuidedConfig);

    if (currentStateIndex < guidedConfig.states.length - 1) {
      setCurrentStateIndex(currentStateIndex + 1);
    } else {
      setGuidedStep(2);
      setCurrentPairIndex(0);
    }
  };

  const submitGuidedPair = (nextState, output) => {
    const pair = transitionPairs[currentPairIndex];
    const newTransitions = { ...guidedConfig.transitions, [`${pair.state},${pair.symbol}`]: nextState };
    
    let newOutputs = { ...guidedConfig.outputs };
    if (guidedConfig.type === 'mealy') {
      newOutputs[`${pair.state},${pair.symbol}`] = output;
    }
    
    const newGuidedConfig = { ...guidedConfig, transitions: newTransitions, outputs: newOutputs };
    setGuidedConfig(newGuidedConfig);
    setConfig(newGuidedConfig);

    if (currentPairIndex < transitionPairs.length - 1) {
      setCurrentPairIndex(currentPairIndex + 1);
    } else {
      // Finished!
      setActiveTab('form');
      setGuidedStep(0);
    }
  };

  return (
    <div className={`flex flex-col h-full glass-card rounded-xl border border-glass-border overflow-hidden ${className}`}>
      <div className="flex border-b border-glass-border">
        <button 
          onClick={() => setActiveTab('form')}
          className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-bold transition-colors ${activeTab === 'form' ? 'bg-purple-600/20 text-purple-400' : 'text-gray-500 hover:text-white'}`}
        >
          Form
        </button>
        <button 
          onClick={() => setActiveTab('guided')}
          className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-bold transition-colors ${activeTab === 'guided' ? 'bg-indigo-600/20 text-indigo-400' : 'text-gray-500 hover:text-white'}`}
        >
          Guided
        </button>
        <button 
          onClick={() => setActiveTab('json')}
          className={`flex-1 py-3 text-[10px] uppercase tracking-widest font-bold transition-colors ${activeTab === 'json' ? 'bg-purple-600/20 text-purple-400' : 'text-gray-500 hover:text-white'}`}
        >
          JSON
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {activeTab === 'json' && (
          <div className="h-full flex flex-col space-y-2">
            <textarea
              className="flex-1 w-full bg-obsidian-900 border border-glass-border rounded-lg p-3 text-xs font-mono focus:ring-2 focus:ring-purple-500 outline-none"
              value={jsonInput}
              onChange={handleJsonChange}
            />
            <button onClick={applyJson} className="w-full bg-purple-600 py-2 rounded-lg text-sm font-medium">Apply JSON</button>
          </div>
        )}

        {activeTab === 'guided' && (
          <div className="space-y-4">
            {guidedStep === 0 ? (
              <div className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
                <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                   <h4 className="text-sm font-bold text-indigo-400 flex items-center gap-2 mb-2">
                     <Sparkles size={16} /> Interactive Builder
                   </h4>
                   <p className="text-[10px] text-gray-400 leading-relaxed">Define your states and alphabet. I'll then ask you for the transition and output of every possible pair.</p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">States (Q)</label>
                    <input 
                      type="text" 
                      value={statesInput} 
                      onChange={(e) => {
                        setStatesInput(e.target.value);
                        setConfig({...config, states: e.target.value.split(',').map(s => s.trim()).filter(s => s !== "")});
                      }}
                      className="w-full bg-obsidian-900 border border-glass-border rounded-lg p-2 text-sm"
                      placeholder="S0, S1, S2"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">Input Alphabet (Σ)</label>
                    <input 
                      type="text" 
                      value={alphabetInput} 
                      onChange={(e) => {
                        setAlphabetInput(e.target.value);
                        setConfig({...config, alphabet: e.target.value.split(',').map(s => s.trim()).filter(s => s !== "")});
                      }}
                      className="w-full bg-obsidian-900 border border-glass-border rounded-lg p-2 text-sm"
                      placeholder="0, 1"
                    />
                  </div>
                </div>

                <button 
                  onClick={startGuided}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
                >
                  Start Defining Transitions <ChevronRight size={16} />
                </button>
              </div>
            ) : (
              <>
                {guidedStep === 1 && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase">
                  <span>State Outputs (Moore)</span>
                  <span className="text-indigo-400">{currentStateIndex + 1} of {guidedConfig.states.length}</span>
                </div>
                
                <div className="p-6 bg-obsidian-900/80 rounded-2xl border border-indigo-500/30 text-center space-y-4">
                  <p className="text-sm text-gray-400">Define output for state <span className="text-white font-bold text-lg">{guidedConfig.states[currentStateIndex]}</span></p>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase">Output Value</label>
                    <input 
                      id="moore-state-output"
                      type="text" 
                      placeholder="e.g. 0 or a"
                      className="w-full bg-obsidian-950 border border-glass-border rounded-lg p-3 text-center text-xl font-mono focus:border-indigo-500 outline-none"
                    />
                  </div>

                  <button 
                    onClick={() => {
                      const out = document.getElementById('moore-state-output').value;
                      submitStateOutput(out);
                      document.getElementById('moore-state-output').value = '';
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold text-sm transition-all"
                  >
                    Next State
                  </button>
                </div>
              </div>
            )}

            {guidedStep === 2 && (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase">
                  <span>Transitions</span>
                  <span className="text-indigo-400">{currentPairIndex + 1} of {transitionPairs.length}</span>
                </div>
                
                <div className="w-full bg-glass-border rounded-full h-1">
                  <div 
                    className="bg-indigo-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${(currentPairIndex / transitionPairs.length) * 100}%` }}
                  />
                </div>

                <div className="p-6 bg-obsidian-900/80 rounded-2xl border border-indigo-500/30 text-center space-y-4">
                  <p className="text-sm text-gray-400">At state <span className="text-white font-bold text-lg">{transitionPairs[currentPairIndex].state}</span> with input <span className="text-indigo-400 font-bold text-lg px-2 py-1 bg-indigo-500/10 rounded">{transitionPairs[currentPairIndex].symbol}</span>...</p>
                  
                  <div className={`grid gap-4 ${guidedConfig.type === 'moore' ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Next State?</label>
                      <select 
                        id="guided-next-state"
                        className="w-full bg-obsidian-950 border border-glass-border rounded-lg p-2 text-sm outline-none focus:border-indigo-500"
                      >
                        {guidedConfig.states.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    {guidedConfig.type === 'mealy' && (
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-gray-500 uppercase">Output?</label>
                        <input 
                          key={`output-${currentPairIndex}`}
                          id="guided-output"
                          type="text" 
                          placeholder="e.g. 0"
                          className="w-full bg-obsidian-950 border border-glass-border rounded-lg p-2 text-sm outline-none focus:border-indigo-500 text-center font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => {
                      const next = document.getElementById('guided-next-state').value;
                      const out = guidedConfig.type === 'mealy' ? document.getElementById('guided-output').value : '';
                      submitGuidedPair(next, out);
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold text-sm transition-all"
                  >
                    {currentPairIndex === transitionPairs.length - 1 ? 'Finish & Build Diagram' : 'Next Transition'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    )}

        {activeTab === 'form' && (
          <div className="space-y-4">
             <div className="space-y-2">
               <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">States (Comma separated)</label>
               <input 
                  type="text" 
                  value={statesInput} 
                  onChange={(e) => {
                    setStatesInput(e.target.value);
                    setConfig({...config, states: e.target.value.split(',').map(s => s.trim()).filter(s => s !== "")});
                  }}
                  className="w-full bg-obsidian-900 border border-glass-border rounded-lg p-2 text-sm"
               />
             </div>
             
             <div className="space-y-2">
               <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Initial State</label>
               <input 
                  type="text" 
                  value={config.initialState} 
                  onChange={(e) => setConfig({...config, initialState: e.target.value.trim()})}
                  className="w-full bg-obsidian-900 border border-glass-border rounded-lg p-2 text-sm"
               />
             </div>

             <div className="space-y-2">
               <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Input Alphabet (Σ)</label>
               <input 
                  type="text" 
                  value={alphabetInput} 
                  onChange={(e) => {
                    setAlphabetInput(e.target.value);
                    setConfig({...config, alphabet: e.target.value.split(',').map(s => s.trim()).filter(s => s !== "")});
                  }}
                  className="w-full bg-obsidian-900 border border-glass-border rounded-lg p-2 text-sm"
                  placeholder="e.g. 0, 1 or a, b"
               />
             </div>

             <div className="space-y-2">
               <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Machine Type</label>
               <select 
                  value={config.type}
                  onChange={(e) => setConfig({...config, type: e.target.value})}
                  className="w-full bg-obsidian-900 border border-glass-border rounded-lg p-2 text-sm"
               >
                 <option value="auto">Auto Detect</option>
                 <option value="mealy">Mealy</option>
                 <option value="moore">Moore</option>
               </select>
             </div>
          </div>
        )}
      </div>

      <div className="p-6 bg-obsidian-900/50 border-t border-glass-border space-y-6">
        <div className="space-y-3">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Simulation Input</label>
          <input 
            type="text" 
            value={inputStr}
            onChange={(e) => setInputStr(e.target.value)}
            placeholder="Enter sequence (e.g. 1101 or abba)"
            className="w-full bg-obsidian-950 border border-glass-border rounded-lg p-4 text-sm focus:border-purple-500 outline-none font-mono"
          />
        </div>
        <button 
          onClick={() => onStart(inputStr)}
          className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all active:scale-[0.98]"
        >
          <Play size={18} fill="currentColor" /> Run Simulation
        </button>
      </div>
    </div>
  );
};

export default ConfigPanel;
