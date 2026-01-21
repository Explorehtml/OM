
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from '@google/genai';
import { OrbState, Track, TranscriptionItem, FileItem } from './types';
import { MOCK_PLAYLIST, HUD_SYSTEM_STATS } from './constants';
import { decode, decodeAudioData, createBlob } from './services/audioProcessing';
import NexarCore from './components/Orb';
import MusicPlayer from './components/MusicPlayer';
import FileExplorer from './components/FileExplorer';

const BOOT_LINES = [
  "NEXAR_QUANTUM_CORE_V8",
  "ZEN_INTERFACE_LOADED",
  "UNIVERSAL_EXTENSION_WRAPPER: ACTIVE",
  "STRICT_CONCISE_MODE: ENABLED",
  "ESTABLISHING_NEURAL_UPLINK..."
];

const INITIAL_FILES: FileItem[] = [
  { id: '1', name: 'Neural_Core.pkg', size: '2.4 GB', type: 'system', status: 'stored' },
  { id: '2', name: 'Knowledge_Base.db', size: '150 MB', type: 'data', status: 'stored' },
  { id: '3', name: 'Voice_Synth.charon', size: '12 KB', type: 'code', status: 'stored' },
];

const SYSTEM_TOOLS: FunctionDeclaration[] = [
  {
    name: 'manageFiles',
    parameters: {
      type: Type.OBJECT,
      description: 'Interact with the local encrypted file system.',
      properties: {
        action: { type: Type.STRING, enum: ['scan', 'download', 'delete', 'archive'], description: 'Task to perform.' },
        target: { type: Type.STRING, description: 'File name or ID.' }
      },
      required: ['action', 'target']
    }
  },
  {
    name: 'exportSystem',
    parameters: {
      type: Type.OBJECT,
      description: 'Packages and downloads the NEXAR system files to the user local storage.',
      properties: {
        includeNeuralWeights: { type: Type.BOOLEAN, description: 'Whether to include large neural data.' }
      }
    }
  },
  {
    name: 'controlUI',
    parameters: {
      type: Type.OBJECT,
      description: 'Control UI modes including Zen (Wallpaper) mode and File Explorer.',
      properties: {
        mode: { type: Type.STRING, enum: ['zen', 'files', 'hud'], description: 'Target UI component.' },
        state: { type: Type.BOOLEAN, description: 'True to activate, false to deactivate.' }
      },
      required: ['mode', 'state']
    }
  }
];

const App: React.FC = () => {
  const [isBooting, setIsBooting] = useState(true);
  const [isShuttingDown, setIsShuttingDown] = useState(false);
  const [bootIndex, setBootIndex] = useState(0);
  const [orbState, setOrbState] = useState<OrbState>(OrbState.IDLE);
  const [volume, setVolume] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [transcriptions, setTranscriptions] = useState<TranscriptionItem[]>([]);
  const [files, setFiles] = useState<FileItem[]>(INITIAL_FILES);
  const [isFileExplorerOpen, setIsFileExplorerOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [securityLogs, setSecurityLogs] = useState<string[]>(['Extension: Active', 'Zen Mode: Ready']);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Download Sequence State
  const [isDownloadingSystem, setIsDownloadingSystem] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const inputAnalyzerRef = useRef<AnalyserNode | null>(null);

  const currentTrack = MOCK_PLAYLIST[currentTrackIndex];

  useEffect(() => {
    if (isBooting) {
      if (bootIndex < BOOT_LINES.length) {
        const timeout = setTimeout(() => setBootIndex(p => p + 1), 50 + Math.random() * 50);
        return () => clearTimeout(timeout);
      }
    }
  }, [isBooting, bootIndex]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const initAudio = async () => {
    if (!inputAudioContextRef.current) {
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      analyzerRef.current = outputAudioContextRef.current.createAnalyser();
      analyzerRef.current.fftSize = 256;
      inputAnalyzerRef.current = inputAudioContextRef.current.createAnalyser();
      inputAnalyzerRef.current.fftSize = 256;
    }
    if (inputAudioContextRef.current.state !== 'running') await inputAudioContextRef.current.resume();
    if (outputAudioContextRef.current!.state !== 'running') await outputAudioContextRef.current!.resume();
  };

  const handleSystemDownload = () => {
    setIsDownloadingSystem(true);
    setDownloadProgress(0);
    setSecurityLogs(p => ['Initializing System Export...', ...p.slice(0, 3)]);

    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          triggerRealDownload();
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  const triggerRealDownload = () => {
    const data = "NEXAR_QUANTUM_CORE_V8_ENCRYPTED_PACKAGE";
    const blob = new Blob([data], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'NEXAR_SYSTEM_V8.pkg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setTimeout(() => {
      setIsDownloadingSystem(false);
      setSecurityLogs(p => ['Sir, export complete.', ...p.slice(0, 3)]);
    }, 1000);
  };

  const simulateDownload = (id: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, status: 'downloading' } : f));
    setTimeout(() => {
      setFiles(prev => prev.map(f => f.id === id ? { ...f, status: 'completed' } : f));
      setSecurityLogs(p => [`Transfer_Complete: ${files.find(f => f.id === id)?.name}`, ...p.slice(0, 3)]);
    }, 3000);
  };

  const handlePowerOff = async () => {
    setIsShuttingDown(true);
    setOrbState(OrbState.IDLE);
    setIsPlayingMusic(false);
    if (sessionRef.current) {
      try { (await sessionRef.current).close(); } catch (e) {}
      sessionRef.current = null;
    }
    await new Promise(r => setTimeout(r, 800));
    setIsShuttingDown(false);
    setIsBooting(true);
    setBootIndex(0);
  };

  const processLocalCommand = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes("download") && (lower.includes("system") || lower.includes("yourself"))) {
      handleSystemDownload();
      return true;
    }
    if (lower.includes("mute") || lower.includes("shut up") || lower.includes("silence")) {
      setIsMuted(true);
      setSecurityLogs(p => ['Sir, voice protocols paused.', ...p.slice(0, 3)]);
      return true; 
    }
    if (lower.includes("unmute") || lower.includes("speak")) {
      setIsMuted(false);
      setSecurityLogs(p => ['Voice protocols resumed.', ...p.slice(0, 3)]);
      return true;
    }
    if (lower.includes("zen mode") || lower.includes("wallpaper")) {
      setIsZenMode(true);
      setSecurityLogs(p => ['Zen Mode active.', ...p.slice(0, 3)]);
      return true;
    }
    if (lower.includes("standard mode") || lower.includes("exit zen")) {
      setIsZenMode(false);
      return true;
    }
    if (lower.includes("files") || lower.includes("explorer")) {
      setIsFileExplorerOpen(true);
      return false;
    }
    if (lower.includes("power off")) {
      handlePowerOff();
      return true;
    }
    return false;
  };

  const startConversation = async (initialPrompt?: string) => {
    if (isConnecting) return;
    setIsConnecting(true);

    try {
      await initAudio();
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      if (!mediaStreamRef.current) {
        mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      }

      const sessionPromise = ai.live.connect({
        model: 'gemini-3-pro-preview',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setOrbState(isMuted ? OrbState.MUTED : OrbState.LISTENING);
            const source = inputAudioContextRef.current!.createMediaStreamSource(mediaStreamRef.current!);
            source.connect(inputAnalyzerRef.current!);
            const scriptProcessor = inputAudioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createBlob(inputData);
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current!.destination);
            if (initialPrompt) sessionPromise.then(s => s.sendRealtimeInput({ text: initialPrompt }));
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && !isMuted) {
              setOrbState(OrbState.SPEAKING);
              const ctx = outputAudioContextRef.current!;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const audioBuffer = await decodeAudioData(decode(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              const outputNode = ctx.createGain();
              source.connect(outputNode);
              outputNode.connect(analyzerRef.current!);
              outputNode.connect(ctx.destination);
              source.onended = () => {
                audioSourcesRef.current.delete(source);
                if (audioSourcesRef.current.size === 0) setOrbState(isMuted ? OrbState.MUTED : (isPlayingMusic ? OrbState.SPOTIFY : OrbState.IDLE));
              };
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += audioBuffer.duration;
              audioSourcesRef.current.add(source);
            }

            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'manageFiles') {
                  const targetFile = files.find(f => f.name.toLowerCase().includes(fc.args.target.toLowerCase()));
                  if (targetFile && fc.args.action === 'download') simulateDownload(targetFile.id);
                }
                if (fc.name === 'exportSystem') {
                  handleSystemDownload();
                }
                if (fc.name === 'controlUI') {
                  if (fc.args.mode === 'zen') setIsZenMode(fc.args.state);
                  if (fc.args.mode === 'files') setIsFileExplorerOpen(fc.args.state);
                }
                sessionPromise.then(s => s.sendToolResponse({
                  functionResponses: [{ id: fc.id, name: fc.name, response: { result: "Protocol initiated." } }]
                }));
              }
            }

            if (message.serverContent?.inputTranscription) {
              const text = message.serverContent.inputTranscription.text;
              processLocalCommand(text);
              setTranscriptions(prev => [...prev, { type: 'user', text }]);
            }

            if (message.serverContent?.outputTranscription) {
              const text = message.serverContent.outputTranscription.text;
              setTranscriptions(prev => {
                 const last = prev[prev.length - 1];
                 if (last?.type === 'ai') return [...prev.slice(0, -1), { ...last, text: last.text + text }];
                 return [...prev, { type: 'ai', text }];
              });
            }
          },
          onerror: () => { setIsConnecting(false); setOrbState(OrbState.IDLE); },
          onclose: () => { setIsConnecting(false); setOrbState(OrbState.IDLE); sessionRef.current = null; }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          tools: [{ googleSearch: {} }, { googleMaps: {} }, { functionDeclarations: SYSTEM_TOOLS }],
          systemInstruction: `You are NEXAR. Precise. Concicse. Professional English. If "mute" is requested, remain silent. You can export/download yourself if asked.`,
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Charon' } } },
          outputAudioTranscription: {},
          inputAudioTranscription: {}
        }
      });
      sessionRef.current = sessionPromise;
    } catch (err: any) { setIsConnecting(false); }
  };

  const finalizeBoot = () => { setIsBooting(false); startConversation("Sir."); };

  useEffect(() => {
    let frameId: number;
    const analyze = () => {
      let v = 0;
      if (analyzerRef.current) {
        const data = new Uint8Array(analyzerRef.current.frequencyBinCount);
        analyzerRef.current.getByteFrequencyData(data);
        v += data.reduce((a, b) => a + b) / (data.length * 128);
      }
      if (inputAnalyzerRef.current) {
        const data = new Uint8Array(inputAnalyzerRef.current.frequencyBinCount);
        inputAnalyzerRef.current.getByteFrequencyData(data);
        v += (data.reduce((a, b) => a + b) / (data.length * 128)) * 0.7;
      }
      setVolume(Math.min(v, 2.0));
      frameId = requestAnimationFrame(analyze);
    };
    analyze();
    return () => cancelAnimationFrame(frameId);
  }, []);

  if (isBooting || isShuttingDown) {
    return (
      <div className="w-full h-screen bg-[#000a12] flex items-center justify-center">
        <div className="w-full max-w-[240px] p-8 glass-card border-blue-400/20 rounded-[2.5rem] text-center animate-in fade-in duration-700">
          <div className="hud-font text-blue-400 text-[7px] mb-8 flex justify-between items-center opacity-40">
             <span>{isShuttingDown ? 'DEACTIVATE' : 'NEXAR_INIT'}</span>
             <i className="fas fa-satellite-dish animate-pulse" />
          </div>
          {isShuttingDown ? (
            <div className="py-8 animate-pulse text-[8px] hud-font text-blue-300 uppercase">Shutting Down...</div>
          ) : (
            <>
              <div className="space-y-1 mono-font text-left mb-8 h-20 overflow-hidden">
                {BOOT_LINES.slice(0, bootIndex).map((line, i) => (
                  <div key={i} className="text-[8px] text-blue-300/40 uppercase tracking-[0.2em]">{line}</div>
                ))}
              </div>
              <button onClick={finalizeBoot} className="w-full py-2 glass-card text-blue-400 text-[8px] uppercase tracking-[0.4em] rounded-xl hover:bg-blue-400/5 transition-all active:scale-95">Connect</button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-screen p-4 flex flex-col items-center overflow-hidden transition-all duration-1000 ${isZenMode ? 'bg-[#00050a]' : 'bg-[#000a12]'}`}>
      
      {/* SYSTEM DOWNLOAD OVERLAY */}
      {isDownloadingSystem && (
        <div className="absolute inset-0 z-[100] bg-black/60 backdrop-blur-md flex flex-col items-center justify-center animate-in fade-in duration-500">
          <div className="w-[300px] flex flex-col items-center">
            <div className="hud-font text-blue-400 text-[10px] uppercase tracking-[0.4em] mb-4 animate-pulse">Packaging_Core_V8</div>
            <div className="w-full h-[1px] bg-white/5 rounded-full relative overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full bg-blue-400 shadow-[0_0_15px_#0088ff] transition-all duration-300"
                style={{ width: `${downloadProgress}%` }}
              />
            </div>
            <div className="mt-4 hud-font text-[8px] text-white/20 uppercase tracking-widest">{downloadProgress}% Complete</div>
            <div className="mt-8 text-[6px] mono-font text-blue-300/30 uppercase tracking-[0.3em] h-4 overflow-hidden">
              {downloadProgress < 30 ? 'ENCRYPTING_NEURAL_PATHWAYS' : downloadProgress < 70 ? 'COMPRESSING_KNOWLEDGE_BASE' : 'FINALIZING_PKG_STREAM'}
            </div>
          </div>
        </div>
      )}

      {/* HUD - TOP LEFT (Hidden in Zen) */}
      {!isZenMode && (
        <div className="absolute top-4 left-4 flex flex-col gap-3 z-30 animate-in slide-in-from-left-4 duration-1000">
          <div className="border-l border-blue-400/30 pl-3 py-1">
            <div className="hud-font text-lg glow-text uppercase font-bold">{currentTime.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })}</div>
            <div className="text-[8px] opacity-20 font-bold tracking-[0.3em] mt-0.5 uppercase">{currentTime.toLocaleTimeString('en-US', { hour12: false })}</div>
          </div>
          <div className="flex flex-col gap-1.5">
            {HUD_SYSTEM_STATS.map(stat => (
              <div key={stat.label} className="flex items-center gap-2">
                <div className="text-[7px] font-bold text-white/10 w-8 uppercase">{stat.label}</div>
                <div className="relative w-20 h-[0.5px] bg-white/5 rounded-full overflow-hidden">
                  <div className="absolute top-0 left-0 h-full bg-blue-400" style={{ width: `${stat.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HUD - TOP RIGHT (Hidden in Zen) */}
      {!isZenMode && (
        <div className="absolute top-4 right-4 text-right flex flex-col items-end gap-4 z-30 animate-in slide-in-from-right-4 duration-1000">
          <div className="hud-font text-[8px] text-white glow-text tracking-widest uppercase opacity-40">UPLINK_SECURE</div>
          <div className="glass-card px-3 py-2 rounded-xl border-r border-blue-400/30 w-44 text-[8px] space-y-1.5 shadow-2xl">
            <div className="flex justify-between items-center opacity-40 border-b border-white/5 pb-1">
              <span className="hud-font text-[7px] tracking-widest">LOGS</span>
              <div className={`w-1 h-1 rounded-full ${isMuted ? 'bg-red-500' : 'bg-green-500'} animate-pulse`} />
            </div>
            {securityLogs.map((log, i) => (
              <div key={i} className="opacity-20 truncate font-bold text-[6px]">>> {log}</div>
            ))}
          </div>
        </div>
      )}

      {/* ORB CORE (Always visible, central focal point) */}
      <div className={`transition-all duration-1000 ${isZenMode ? 'scale-110 translate-y-20' : 'mt-[2vh]'} z-10`}>
        <NexarCore 
          state={isConnecting ? OrbState.THINKING : (isMuted ? OrbState.MUTED : orbState)} 
          volume={volume} 
          onClick={() => startConversation("Sir.")} 
        />
      </div>

      {/* FILE EXPLORER OVERLAY */}
      <FileExplorer files={files} isOpen={isFileExplorerOpen} onClose={() => setIsFileExplorerOpen(false)} onDownload={simulateDownload} />

      {/* TRANSCRIPTIONS (Hidden in Zen) */}
      {!isZenMode && (
        <div className="absolute left-4 bottom-32 w-60 max-h-[180px] overflow-y-auto space-y-2 pr-2 scrollbar-hide z-30 mask-fade animate-in fade-in duration-1000">
          {transcriptions.slice(-3).map((t, i) => (
            <div key={i} className={`group text-[9px] p-3 rounded-2xl border-l transition-all duration-300 ${t.type === 'user' ? 'border-white/10 bg-white/5 text-white/50' : 'border-blue-400/20 bg-blue-500/5 text-blue-100/30'}`}>
              <p className="leading-tight font-light tracking-wide">{t.text}</p>
            </div>
          ))}
        </div>
      )}

      {/* INPUT HUB (Floating, minimized in Zen) */}
      <div className={`mt-auto mb-4 w-full max-w-md px-4 flex flex-col items-center gap-3 z-30 transition-all duration-1000 ${isZenMode ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
         <form onSubmit={(e) => { e.preventDefault(); if (chatInput.trim()) { setTranscriptions(p => [...p, { type: 'user', text: chatInput }]); if (!processLocalCommand(chatInput)) { if (sessionRef.current) { sessionRef.current.then((s:any) => s.sendRealtimeInput({ text: chatInput })); } else { startConversation(chatInput); } } setChatInput(''); } }} className="w-full flex items-center gap-2 glass-card p-1.5 rounded-[1.2rem] border-white/5 focus-within:border-blue-400/20 transition-all shadow-xl">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${orbState === OrbState.SPOTIFY ? 'bg-green-500/10 text-green-500' : 'bg-blue-400/10 text-blue-400'}`}>
               <i className={`fas ${orbState === OrbState.SPOTIFY ? 'fa-music' : 'fa-terminal'} text-[10px]`} />
            </div>
            <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Awaiting Sir's Command..." className="flex-1 bg-transparent border-none outline-none text-[9px] text-white px-1 placeholder:text-white/5 tracking-[0.2em] font-light" />
            <button type="submit" className="w-7 h-7 rounded-lg hover:bg-white/5 flex items-center justify-center text-white/10 hover:text-white transition-all"><i className="fas fa-arrow-right text-[10px]" /></button>
         </form>
         <div className="flex gap-4">
            <button onClick={() => handleSystemDownload()} className="px-3 py-1 glass-card text-[6px] hud-font font-black text-white/10 hover:text-blue-400 transition-all rounded-lg border-white/5 uppercase tracking-widest">DOWNLOAD</button>
            <button onClick={() => setIsZenMode(!isZenMode)} className="px-3 py-1 glass-card text-[6px] hud-font font-black text-white/10 hover:text-blue-400 transition-all rounded-lg border-white/5 uppercase tracking-widest">{isZenMode ? 'NORMAL' : 'ZEN'}</button>
            <button onClick={() => setIsMuted(!isMuted)} className={`px-3 py-1 glass-card text-[6px] hud-font font-black transition-all rounded-lg border-white/5 ${isMuted ? 'text-red-500' : 'text-white/10'} uppercase tracking-widest`}>{isMuted ? 'UNMUTE' : 'MUTE'}</button>
         </div>
      </div>

      {/* MUSIC PLAYER (Hidden in Zen) */}
      {!isZenMode && (
        <div className="absolute bottom-4 left-4 z-30 animate-in slide-in-from-bottom-4 duration-1000">
          <MusicPlayer currentTrack={currentTrack} isPlaying={isPlayingMusic} isSpotify={true} onToggle={() => { setIsPlayingMusic(!isPlayingMusic); setOrbState(!isPlayingMusic ? OrbState.SPOTIFY : OrbState.IDLE); }} onNext={() => { setCurrentTrackIndex(p => (p + 1) % MOCK_PLAYLIST.length); setIsPlayingMusic(true); }} />
        </div>
      )}

      {/* BOTTOM RIGHT TOOLS (Hidden in Zen) */}
      {!isZenMode && (
        <div className="absolute bottom-4 right-4 z-30 flex gap-2 animate-in slide-in-from-bottom-4 duration-1000">
          <button onClick={() => { setSecurityLogs(['Protocols Reset.']); setTranscriptions([]); }} className="w-8 h-8 rounded-lg glass-card border-white/5 flex items-center justify-center hover:bg-blue-400/10 transition-all text-white/10 hover:text-blue-400"><i className="fas fa-rotate text-[10px]" /></button>
          <button onClick={handlePowerOff} className="w-8 h-8 rounded-lg glass-card border-white/5 flex items-center justify-center hover:bg-red-500/10 transition-all group"><i className="fas fa-power-off text-white/5 text-[10px] group-hover:text-red-500 transition-colors" /></button>
        </div>
      )}

      {/* ZEN MODE EXIT BUTTON (Visible only in Zen) */}
      {isZenMode && (
        <button 
          onClick={() => setIsZenMode(false)}
          className="absolute bottom-6 px-6 py-2 rounded-full border border-white/5 text-[7px] hud-font font-black text-white/10 hover:text-white/40 hover:bg-white/5 transition-all uppercase tracking-[0.5em] z-50 animate-in fade-in duration-1000"
        >
          Exit_Zen_Interface
        </button>
      )}

      {/* BACKGROUND VIBE */}
      <div className="fixed inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,5,15,0.95)_100%)] z-0" />
      <div className={`fixed inset-0 pointer-events-none transition-opacity duration-1000 ${isZenMode ? 'opacity-30' : 'opacity-0'} bg-[radial-gradient(circle_at_50%_40%,rgba(0,136,255,0.03)_0%,transparent_60%)] z-0`} />
    </div>
  );
};

export default App;
