
import React from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, FastForward } from 'lucide-react';

const SimulationControls = ({ 
  isPlaying, 
  setIsPlaying, 
  onStepForward, 
  onStepBackward, 
  onReset,
  playbackSpeed,
  setPlaybackSpeed
}) => {
  return (
    <div className="flex items-center gap-4 bg-obsidian-800/80 backdrop-blur-md p-3 px-6 rounded-2xl border border-glass-border shadow-2xl">
      <button 
        onClick={onReset}
        className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
        title="Reset"
      >
        <RotateCcw size={20} />
      </button>
      
      <div className="w-px h-6 bg-glass-border" />
      
      <button 
        onClick={onStepBackward}
        className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
        title="Step Backward"
      >
        <SkipBack size={20} />
      </button>

      <button 
        onClick={() => setIsPlaying(!isPlaying)}
        className={`w-12 h-12 flex items-center justify-center rounded-full transition-all ${isPlaying ? 'bg-red-500/20 text-red-400' : 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'}`}
        title={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
      </button>

      <button 
        onClick={onStepForward}
        className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
        title="Step Forward"
      >
        <SkipForward size={20} />
      </button>

      <div className="w-px h-6 bg-glass-border" />

      <div className="flex items-center gap-2">
        <FastForward size={16} className="text-gray-500" />
        <select 
          value={playbackSpeed}
          onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
          className="bg-transparent text-xs font-medium text-gray-300 outline-none cursor-pointer"
        >
          <option value={2000}>0.5x</option>
          <option value={1000}>1.0x</option>
          <option value={500}>2.0x</option>
          <option value={250}>4.0x</option>
        </select>
      </div>
    </div>
  );
};

export default SimulationControls;
