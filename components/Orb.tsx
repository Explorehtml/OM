
import React, { useMemo } from 'react';
import { OrbState } from '../types';
import { ORB_COLORS } from '../constants';

interface OrbProps {
  state: OrbState;
  volume: number;
  onClick: () => void;
}

const NexarCore: React.FC<OrbProps> = ({ state, volume, onClick }) => {
  const color = useMemo(() => ORB_COLORS[state], [state]);
  
  // Reactivity variables - scaled down
  const pulseScale = 1 + (volume * 0.12);
  const outerScale = 1 + (volume * 0.4);
  const coreIntensity = 0.6 + (volume * 0.4);

  return (
    <div 
      className="relative flex items-center justify-center w-48 h-48 cursor-pointer orb-container group"
      onClick={onClick}
    >
      {/* 1. Outer Atmosphere / Sound Circle */}
      <div 
        className="absolute inset-0 rounded-full border border-blue-500/10 transition-all duration-150 ease-out pointer-events-none"
        style={{ 
          transform: `scale(${outerScale})`,
          opacity: 0.1 + (volume * 0.3),
          boxShadow: `0 0 30px ${color}11, inset 0 0 15px ${color}05`
        }}
      />

      {/* 2. Ambient Radiance */}
      <div 
        className="absolute inset-8 rounded-full blur-3xl opacity-20 transition-colors duration-1000"
        style={{ backgroundColor: color, transform: `scale(${pulseScale * 1.3})` }}
      />

      {/* 3. The Main Core Shell (Scaled Down) */}
      <div 
        className="relative w-24 h-24 rounded-full glass-card border-blue-400/20 transition-all duration-500 flex items-center justify-center overflow-hidden z-10 shadow-[0_0_40px_rgba(0,136,255,0.05)]"
        style={{ 
          background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.05) 0%, transparent 60%), radial-gradient(circle at center, ${color}08 0%, transparent 80%)`,
          transform: `scale(${pulseScale})`
        }}
      >
        {/* Internal Orbital Rings */}
        <div className="absolute w-full h-full opacity-10 rotating" style={{ '--duration': '20s' } as any}>
           <div className="absolute inset-3 border-[0.5px] border-blue-400/40 rounded-full border-dashed" />
        </div>
        
        {/* Central Pure Heart */}
        <div 
          className="relative w-8 h-8 rounded-full transition-all duration-300 flex items-center justify-center"
          style={{ 
            backgroundColor: `${color}15`,
            boxShadow: `0 0 15px ${color}22`,
          }}
        >
           <div 
             className="w-4 h-4 rounded-full transition-all duration-150 ease-out"
             style={{ 
               backgroundColor: color,
               boxShadow: `0 0 20px ${color}, 0 0 40px ${color}88`,
               opacity: coreIntensity,
               transform: `scale(${0.85 + volume * 0.4})`
             }}
           />
        </div>

        {/* Vertical Data Scan Line */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
           <div className="w-full h-[0.5px] bg-blue-200/80 absolute shadow-[0_0_8px_#fff] animate-[scan_4s_linear_infinite]" />
        </div>
      </div>

      {/* 4. Elegant Minimal HUD Label */}
      <div className="absolute -bottom-10 flex flex-col items-center gap-0.5 group-hover:translate-y-1 transition-transform">
        <div className="text-[6px] hud-font text-blue-400/40 uppercase tracking-[0.6em]">Node_ID</div>
        <div className="flex items-center gap-1.5">
           <div className={`w-0.5 h-0.5 rounded-full ${state !== OrbState.IDLE ? 'bg-blue-400 animate-pulse' : 'bg-blue-900'}`} />
           <span className="text-[8px] hud-font font-medium glow-text uppercase tracking-[0.2em] transition-colors" style={{ color }}>
             {state}
           </span>
        </div>
      </div>
    </div>
  );
};

export default NexarCore;
