
import React from 'react';
import { Download } from 'lucide-react';

const TraceTable = ({ steps, currentStepIndex, quizMode, isWaitingForQuiz }) => {
  // In quiz mode, if we are waiting for an answer, don't show the current step yet
  const displayIndex = quizMode && isWaitingForQuiz ? currentStepIndex : currentStepIndex + 1;
  const visibleSteps = steps.slice(0, displayIndex);

  const exportToCSV = () => {
    const headers = ["Step", "Current State", "Input", "Next State", "Output"];
    const rows = visibleSteps.map(s => [s.step, s.currentState, s.input, s.nextState, s.output]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "fsm_simulation_trace.csv");
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="glass-card rounded-xl border border-glass-border overflow-hidden flex flex-col h-full">
      <div className="p-3 border-b border-glass-border flex justify-between items-center bg-obsidian-900/50">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-gray-300">Simulation Trace</h3>
          {quizMode && <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-400 text-[10px] font-black uppercase tracking-widest border border-purple-500/30">Quiz Mode Active</span>}
        </div>
        <button 
          onClick={exportToCSV}
          disabled={visibleSteps.length === 0}
          className="text-xs flex items-center gap-1 text-purple-400 hover:text-purple-300 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <table className="w-full text-left text-xs border-collapse">
          <thead className="sticky top-0 bg-obsidian-800 z-10 shadow-sm">
            <tr className="text-gray-500 uppercase tracking-tighter border-b border-glass-border">
              <th className="p-3 font-semibold">Step</th>
              <th className="p-3 font-semibold">Current State</th>
              <th className="p-3 font-semibold">Input</th>
              <th className="p-3 font-semibold">Next State</th>
              <th className="p-3 font-semibold">Output</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-glass-border/30">
            {visibleSteps.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-8 text-center text-gray-600 italic">
                  {steps.length > 0 ? "Click 'Play' or 'Step' to begin tracing." : "No simulation data available. Run to start."}
                </td>
              </tr>
            ) : (
              visibleSteps.map((step, idx) => (
                <tr 
                  key={idx} 
                  className={`transition-colors ${idx === currentStepIndex ? 'bg-purple-600/20 text-white' : 'text-gray-400'}`}
                >
                  <td className="p-3">{step.step}</td>
                  <td className="p-3 font-mono">{step.currentState || '-'}</td>
                  <td className="p-3 font-mono">{step.input || '-'}</td>
                  <td className="p-3 font-mono font-bold text-purple-400">{step.nextState}</td>
                  <td className="p-3 font-mono font-bold text-emerald-400">{step.output}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TraceTable;
