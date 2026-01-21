
import React from 'react';
import { Track } from '../types';

interface MusicPlayerProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  isSpotify: boolean;
  onToggle: () => void;
  onNext: () => void;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ currentTrack, isPlaying, isSpotify, onToggle, onNext }) => {
  if (!currentTrack) return null;

  const accentColor = isSpotify ? '#1DB954' : '#0088ff';

  return (
    <div className="glass-card p-3 rounded-2xl flex items-center gap-4 w-60 border-l-2 transition-all duration-500 animate-in slide-in-from-bottom-8 shadow-xl" style={{ borderColor: accentColor }}>
      <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/5 flex items-center justify-center relative overflow-hidden group shrink-0">
        {isSpotify ? (
          <i className="fab fa-spotify text-[#1DB954] text-lg animate-pulse" />
        ) : (
          <i className="fas fa-compact-disc text-blue-400 text-lg rotating" />
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="text-[9px] hud-font font-bold text-white truncate uppercase tracking-tight glow-text mb-0.5">
          {currentTrack.title}
        </div>
        <div className="text-[8px] opacity-30 truncate uppercase font-bold tracking-[0.1em]">
          {currentTrack.artist}
        </div>
        <div className="flex items-center gap-2 mt-2">
           <div className="flex-1 h-[1.5px] bg-white/10 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${isPlaying ? 'animate-[progress_30s_linear_infinite]' : 'w-0'}`} 
                style={{ backgroundColor: accentColor }} 
              />
           </div>
           <span className="text-[6px] opacity-20 font-bold uppercase tracking-widest">{isSpotify ? 'SPO' : 'NEX'}</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 pl-2 border-l border-white/5 shrink-0">
        <button onClick={onToggle} className="w-6 h-6 flex items-center justify-center text-white/40 hover:text-white transition-all">
          <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} text-[10px]`} style={{ color: isPlaying ? accentColor : '' }} />
        </button>
        <button onClick={onNext} className="w-6 h-6 flex items-center justify-center text-white/40 hover:text-white transition-all">
          <i className="fas fa-forward-step text-[10px]" />
        </button>
      </div>
    </div>
  );
};

export default MusicPlayer;
