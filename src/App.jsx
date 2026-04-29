import React, { useState, useEffect } from 'react';
import { 
  Settings2, Play, Activity, Share2, Upload, 
  Trash2, Plus, Info, Video, BookOpen, X,
  BrainCircuit, Database, ChevronRight, CheckCircle2, Cpu, Layers
} from 'lucide-react';
import FSMCanvas from './components/FSMCanvas';
import ConfigPanel from './components/ConfigPanel';
import SimulationControls from './components/SimulationControls';
import TraceTable from './components/TraceTable';
import { useFSM } from './hooks/useFSM';
import { EXAMPLES } from './utils/examples';

const NotesModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl glass-card border border-glass-border rounded-3xl overflow-hidden shadow-2xl shadow-purple-500/10">
        <div className="p-6 border-b border-glass-border flex justify-between items-center bg-obsidian-900/50">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BookOpen className="text-purple-400" /> Lecture Notes
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-8 overflow-y-auto max-h-[70vh] space-y-8 scrollbar-hide text-left">
          {/* Tuples Section */}
          <section className="space-y-4">
            <h3 className="text-sm font-black text-gray-500 uppercase tracking-widest border-l-4 border-purple-500 pl-3">The 6-Tuple Definition</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { symbol: 'Q', desc: 'Number of States (Set of all states)' },
                { symbol: 'Σ', desc: 'Input Alphabet (Sigma)' },
                { symbol: 'Δ', desc: 'Output Alphabet (Delta)' },
                { symbol: 'δ', desc: 'Transition Function (delta)' },
                { symbol: 'λ', desc: 'Output Function (lambda)' },
                { symbol: 'q₀', desc: 'Initial State (q-zero)' }
              ].map((item, i) => (
                <div key={i} className="bg-obsidian-900/50 p-3 rounded-xl border border-glass-border flex items-center gap-3">
                  <span className="text-purple-400 font-mono font-bold text-lg">{item.symbol}</span>
                  <span className="text-xs text-gray-400">{item.desc}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mealy Machine */}
            <div className="space-y-4 p-5 bg-indigo-500/5 rounded-2xl border border-indigo-500/20">
              <h3 className="text-lg font-bold text-indigo-400">Mealy Machine</h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                An FSM whose <span className="text-white font-bold">output depends on the present state as well as the present input</span>.
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase">
                  <CheckCircle2 size={12} className="text-indigo-400" /> Output per transition
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase">
                  <CheckCircle2 size={12} className="text-indigo-400" /> Contains 6 tuples
                </div>
              </div>
            </div>

            {/* Moore Machine */}
            <div className="space-y-4 p-5 bg-purple-500/5 rounded-2xl border border-purple-500/20">
              <h3 className="text-lg font-bold text-purple-400">Moore Machine</h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                An FSM whose <span className="text-white font-bold">output depends only on the present state</span>.
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase">
                  <CheckCircle2 size={12} className="text-purple-400" /> Output per state
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase">
                  <CheckCircle2 size={12} className="text-purple-400" /> Used in Traffic Lights
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-obsidian-900/50 border-t border-glass-border text-center">
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Interactive Study Module v1.0</p>
        </div>
      </div>
    </div>
  );
};

function App() {
  const [activeTab, setActiveTab] = useState('guided');
  const [currentPage, setCurrentPage] = useState('simulator'); // 'simulator' or 'study'
  const [showNotes, setShowNotes] = useState(false);

  const {
    config,
    setConfig,
    currentStep,
    currentStepIndex,
    simulationSteps,
    isPlaying,
    setIsPlaying,
    playbackSpeed,
    setPlaybackSpeed,
    quizMode,
    setQuizMode,
    isWaitingForQuiz,
    setIsWaitingForQuiz,
    quizFeedback,
    startSimulation,
    stepForward,
    stepBackward,
    resetSimulation,
    submitQuizAnswer
  } = useFSM(EXAMPLES.binaryIncrementer);

  const [guessOutput, setGuessOutput] = useState('');
  const [guessState, setGuessState] = useState('');

  const finalOutput = simulationSteps.map(s => s.output).join('');

  return (
    <div className="flex flex-col h-screen w-full bg-obsidian-950 text-white overflow-hidden selection:bg-purple-500/30">
      {/* Header */}
      <header className="h-16 border-b border-glass-border flex items-center justify-between px-6 bg-obsidian-900/50 backdrop-blur-xl z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Cpu size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">FSM Simulator</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Finite State Machine Engine</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentPage(currentPage === 'simulator' ? 'study' : 'simulator')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all text-[10px] font-black uppercase tracking-widest ${
              currentPage === 'study' 
                ? 'bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-500/40' 
                : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20'
            }`}
          >
            {currentPage === 'simulator' ? (
              <><BookOpen size={14} /> Comprehensive Guide</>
            ) : (
              <><BrainCircuit size={14} /> Back to Simulator</>
            )}
          </button>

          <button 
            onClick={() => window.open('https://www.youtube.com/watch?v=x8kPaK01Zlc', '_blank')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 hover:bg-purple-500/20 transition-all text-[10px] font-black uppercase tracking-widest"
          >
            <Video size={14} /> Professor Lecture
          </button>
          
          <div className="flex items-center gap-2 bg-obsidian-800 px-4 py-1.5 rounded-full border border-glass-border">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Quiz Mode</span>
            <button 
              onClick={() => setQuizMode(!quizMode)}
              className={`w-8 h-4 rounded-full relative transition-colors ${quizMode ? 'bg-purple-600' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${quizMode ? 'left-4.5' : 'left-0.5'}`} />
            </button>
          </div>
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-obsidian-800 rounded-full border border-glass-border text-xs font-medium text-gray-400">
            <Activity size={14} className="text-emerald-500 animate-pulse" />
            System Ready
          </div>
          <button className="p-2 text-gray-400 hover:text-white transition-colors">
            <Share2 size={20} />
          </button>
        </div>
      </header>

        {currentPage === 'simulator' ? (
          <main className="flex-1 flex overflow-hidden p-4 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Left Sidebar - Config */}
            <div className="w-[380px] flex flex-col gap-4 overflow-hidden">
              <ConfigPanel 
                className="flex-1"
                config={config} 
                setConfig={(newConfig) => {
                  setConfig(newConfig);
                  resetSimulation();
                }} 
                onStart={startSimulation} 
              />
            </div>

            {/* Center - Visualization */}
            <div className="flex-1 flex flex-col gap-4 relative">
              <div className="flex-1 min-h-0 relative group">
                <FSMCanvas 
                  key={JSON.stringify(config.states)} 
                  config={config} 
                  currentStep={currentStep} 
                />

                {/* Quiz Overlay */}
                {isWaitingForQuiz && (
                  <div className="absolute inset-0 bg-obsidian-950/60 backdrop-blur-sm z-30 flex items-center justify-center p-6">
                    <div className="max-w-sm w-full glass-card p-6 rounded-2xl border-2 border-purple-500/50 shadow-[0_0_50px_rgba(139,92,246,0.3)] animate-in fade-in zoom-in duration-300">
                      <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                        <Info className="text-purple-400" /> Challenge!
                      </h3>
                      <p className="text-sm text-gray-400 mb-6">
                        What is the <span className="text-white font-bold">Next State</span> and <span className="text-white font-bold">Output</span> for input <span className="px-2 py-1 bg-purple-600 rounded text-white font-mono">{currentStep?.input}</span>?
                      </p>
                      
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Guess Output</label>
                            <input 
                              type="text" 
                              value={guessOutput}
                              onChange={(e) => setGuessOutput(e.target.value)}
                              className="w-full bg-obsidian-900 border border-glass-border rounded-lg p-3 text-lg font-mono text-center focus:border-purple-500 outline-none"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-gray-500 uppercase">Next State</label>
                            <input 
                              type="text" 
                              value={guessState}
                              onChange={(e) => setGuessState(e.target.value)}
                              className="w-full bg-obsidian-900 border border-glass-border rounded-lg p-3 text-lg font-mono text-center focus:border-purple-500 outline-none"
                            />
                          </div>
                        </div>

                        {quizFeedback && (
                          <div className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${quizFeedback.correct ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                            {quizFeedback.correct ? '✨ ' : '❌ '} {quizFeedback.message}
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              submitQuizAnswer(guessOutput, guessState);
                              setGuessOutput('');
                              setGuessState('');
                            }}
                            className="flex-1 bg-purple-600 hover:bg-purple-500 text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-purple-500/20"
                          >
                            Submit Answer
                          </button>
                          <button 
                            onClick={() => setIsWaitingForQuiz(false)}
                            className="px-4 border border-glass-border hover:bg-white/5 rounded-xl text-gray-400 text-xs"
                          >
                            Skip
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Overlay Controls */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 transition-transform group-hover:scale-105">
                  <SimulationControls 
                    isPlaying={isPlaying}
                    setIsPlaying={setIsPlaying}
                    onStepForward={stepForward}
                    onStepBackward={stepBackward}
                    onReset={resetSimulation}
                    playbackSpeed={playbackSpeed}
                    setPlaybackSpeed={setPlaybackSpeed}
                  />
                </div>
              </div>

              {/* Bottom Panels */}
              <div className="grid grid-cols-3 gap-4 h-[280px] shrink-0">
                 <div className="col-span-2 h-full overflow-hidden custom-scrollbar">
                   <TraceTable 
                     steps={simulationSteps} 
                     currentStepIndex={currentStepIndex} 
                     quizMode={quizMode}
                     isWaitingForQuiz={isWaitingForQuiz}
                   />
                 </div>
                 
                 <div className="glass-card rounded-xl border border-glass-border p-4 flex flex-col h-full min-h-0">
                    <h3 className="text-xs font-bold text-gray-500 uppercase mb-4 flex items-center gap-2">
                      <Activity size={14} /> Output Real-time
                    </h3>
                    
                    <div className="flex-1 flex flex-col justify-center items-center text-center space-y-4 min-h-0 overflow-hidden">
                       <div className="space-y-1">
                         <p className="text-[10px] text-gray-500 uppercase font-bold">Current State</p>
                         <p className="text-3xl font-mono font-bold text-purple-400">{currentStep?.nextState || config.initialState}</p>
                       </div>
                       
                       <div className="w-full h-px bg-glass-border shrink-0" />
                       
                       <div className="space-y-1 w-full overflow-hidden shrink-0">
                         <p className="text-[10px] text-gray-500 uppercase font-bold">Generated Output</p>
                          <div className="flex items-center justify-start gap-3 font-mono text-lg tracking-normal bg-obsidian-950/50 px-4 py-3 rounded-xl border border-glass-border overflow-x-auto whitespace-nowrap scrollbar-hide shadow-inner">
                             {simulationSteps.slice(0, (quizMode && isWaitingForQuiz) ? currentStepIndex : currentStepIndex + 1).map((s, i) => (
                               <div key={i} className="flex flex-col items-center">
                                 <span className={`${i === currentStepIndex ? 'text-emerald-400 font-black scale-110' : 'text-gray-400'} transition-all duration-300`}>
                                   {s.output}
                                 </span>
                                 {i === currentStepIndex && <div className="w-1 h-1 bg-emerald-500 rounded-full animate-ping mt-1" />}
                               </div>
                             ))}
                             {simulationSteps.length > 0 && currentStepIndex === -1 && (
                               <span className="text-gray-600 italic text-xs">Ready...</span>
                             )}
                          </div>
                       </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-glass-border flex items-center justify-between text-[10px] font-bold text-gray-500 shrink-0">
                       <div className="flex items-center gap-1">
                         <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-gray-600'}`} />
                         {isPlaying ? 'EXECUTING' : 'HALTED'}
                       </div>
                       <span>NO STACK USED (FSM)</span>
                    </div>
                 </div>
              </div>
            </div>
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto p-8 animate-in slide-in-from-right-10 duration-500">
            <div className="max-w-4xl mx-auto space-y-12 pb-20">
              <header className="space-y-4 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold uppercase tracking-widest">
                  Theoretical Foundations
                </div>
                <h2 className="text-5xl font-black tracking-tight text-white">Finite State Machines</h2>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto">A mathematical model of computation used to design both computer programs and sequential logic circuits.</p>
              </header>

              {/* The 6-Tuple Definition */}
              <section className="space-y-6">
                <h3 className="text-2xl font-bold flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-black italic">M</div>
                  The Formal Definition (6-Tuple)
                </h3>
                <p className="text-gray-400">Formally, a Mealy or Moore machine is defined as a tuple <span className="text-purple-400 font-mono font-bold">M = (Q, Σ, Δ, δ, λ, q₀)</span>, where:</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { symbol: 'Q', title: 'Set of States', desc: 'A finite set of internal states the machine can reside in.' },
                    { symbol: 'Σ', title: 'Input Alphabet', desc: 'A finite set of symbols (Sigma) that can be read as input.' },
                    { symbol: 'Δ', title: 'Output Alphabet', desc: 'A finite set of symbols (Delta) that the machine can produce.' },
                    { symbol: 'δ', title: 'Transition Function', desc: 'Maps (State × Input) to the next State (delta).' },
                    { symbol: 'λ', title: 'Output Function', desc: 'Maps to the output alphabet (lambda).' },
                    { symbol: 'q₀', title: 'Initial State', desc: 'The state where the machine starts processing.' }
                  ].map((tuple, i) => (
                    <div key={i} className="glass-card p-6 border border-glass-border rounded-2xl hover:border-purple-500/50 transition-all group">
                      <div className="flex items-start gap-4">
                        <div className="text-3xl font-black text-purple-500 font-mono group-hover:scale-110 transition-transform">{tuple.symbol}</div>
                        <div>
                          <h4 className="font-bold text-white mb-1">{tuple.title}</h4>
                          <p className="text-sm text-gray-500">{tuple.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Comparison Section */}
              <section className="space-y-8 py-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="h-1 bg-indigo-500 w-20" />
                    <h3 className="text-3xl font-bold text-indigo-400">Mealy Machine</h3>
                    <p className="text-gray-400 leading-relaxed">
                      In a Mealy machine, the output is a function of <span className="text-white font-bold">both the current state and the current input</span>. 
                      This often results in fewer states for a given logic, but the output can change asynchronously with the input.
                    </p>
                    <ul className="space-y-3">
                      {['Outputs associated with Transitions', 'Responds faster to inputs', 'Fewer states required', 'Change depends on input symbol'].map((text, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-gray-300">
                          <CheckCircle2 size={16} className="text-indigo-500" /> {text}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-6">
                    <div className="h-1 bg-purple-500 w-20" />
                    <h3 className="text-3xl font-bold text-purple-400">Moore Machine</h3>
                    <p className="text-gray-400 leading-relaxed">
                      In a Moore machine, the output is a function of <span className="text-white font-bold">the current state only</span>. 
                      This is generally considered safer for synchronous systems because the output is stable throughout the state duration.
                    </p>
                    <ul className="space-y-3">
                      {['Outputs associated with States', 'Safer and more stable design', 'More states may be needed', 'Output stays same for whole state'].map((text, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-gray-300">
                          <CheckCircle2 size={16} className="text-purple-500" /> {text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-obsidian-900 border border-glass-border p-8 rounded-3xl space-y-6 shadow-xl">
                  <h4 className="text-lg font-bold text-white flex items-center gap-2">
                    <Database className="text-emerald-400" /> Comparative Summary
                  </h4>
                  <div className="overflow-hidden rounded-xl border border-glass-border">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-obsidian-800 text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                        <tr>
                          <th className="p-4">Feature</th>
                          <th className="p-4">Mealy Machine</th>
                          <th className="p-4">Moore Machine</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-glass-border">
                        {[
                          { f: 'Output logic', mealy: 'State + Input', moore: 'State only' },
                          { f: 'States', mealy: 'Fewer', moore: 'More' },
                          { f: 'Responsiveness', mealy: 'Immediate', moore: 'Delayed (one clock cycle)' },
                          { f: 'Visuals', mealy: 'Output on Edges', moore: 'Output inside Circles' }
                        ].map((row, i) => (
                          <tr key={i} className="hover:bg-white/5">
                            <td className="p-4 font-bold text-gray-400">{row.f}</td>
                            <td className="p-4 text-indigo-300">{row.mealy}</td>
                            <td className="p-4 text-purple-300">{row.moore}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              <section className="p-10 bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-glass-border rounded-[2.5rem] text-center space-y-6">
                <h3 className="text-2xl font-bold">Ready to apply this knowledge?</h3>
                <p className="text-gray-400">Head back to the simulator to build your own sequence detector or traffic light controller.</p>
                <button 
                  onClick={() => setCurrentPage('simulator')}
                  className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-gray-200 transition-all transform hover:scale-105"
                >
                  Return to Simulator
                </button>
              </section>
            </div>
          </main>
        )}

      {/* Info Footer */}
      <footer className="h-8 bg-obsidian-900 border-t border-glass-border flex items-center px-6 text-[10px] text-gray-500 gap-6">
        <div className="flex items-center gap-1"><Info size={12} /> Click on nodes to drag</div>
        <div className="flex items-center gap-1"><ChevronRight size={12} /> Mealy machines generate output ON transitions</div>
        <div className="flex items-center gap-1"><ChevronRight size={12} /> Moore machines generate output IN states</div>
      </footer>
      <NotesModal isOpen={showNotes} onClose={() => setShowNotes(false)} />
    </div>
  );
}

export default App;
