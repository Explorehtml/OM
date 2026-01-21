
import React from 'react';
import { FileItem } from '../types';

interface FileExplorerProps {
  files: FileItem[];
  onDownload: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ files, onDownload, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/20 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="glass-card w-[320px] rounded-[2rem] border-blue-400/20 overflow-hidden flex flex-col shadow-[0_0_100px_rgba(0,136,255,0.1)]">
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex justify-between items-center bg-blue-500/5">
          <div className="flex items-center gap-3">
            <i className="fas fa-folder-open text-blue-400 text-xs" />
            <span className="hud-font text-[9px] font-black uppercase tracking-[0.2em] text-white/80">File_Explorer_v2</span>
          </div>
          <button onClick={onClose} className="w-6 h-6 rounded-lg hover:bg-white/5 flex items-center justify-center transition-all">
            <i className="fas fa-times text-[10px] text-white/20" />
          </button>
        </div>

        {/* File List */}
        <div className="flex-1 max-h-[300px] overflow-y-auto p-3 space-y-2 scrollbar-hide">
          {files.map((file) => (
            <div key={file.id} className="group p-3 rounded-xl bg-white/5 border border-white/0 hover:border-blue-400/20 transition-all flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                <i className={`fas ${file.type === 'code' ? 'fa-code' : file.type === 'doc' ? 'fa-file-alt' : 'fa-database'} text-blue-400/60 text-xs`} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-bold text-white/90 truncate uppercase tracking-tight">{file.name}</div>
                <div className="text-[8px] opacity-30 font-bold uppercase tracking-widest">{file.size}</div>
              </div>

              {file.status === 'downloading' ? (
                <div className="w-8 h-8 flex items-center justify-center">
                  <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : file.status === 'completed' ? (
                <div className="w-8 h-8 flex items-center justify-center text-green-500">
                  <i className="fas fa-check-circle text-xs" />
                </div>
              ) : (
                <button 
                  onClick={() => onDownload(file.id)}
                  className="w-8 h-8 rounded-lg hover:bg-blue-400/20 flex items-center justify-center text-blue-400/40 hover:text-blue-400 transition-all active:scale-90"
                >
                  <i className="fas fa-download text-xs" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/5 bg-blue-500/5 flex justify-between items-center">
          <span className="text-[7px] opacity-20 uppercase font-black tracking-widest">Storage: 42.1GB / 512GB</span>
          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
        </div>
      </div>
    </div>
  );
};

export default FileExplorer;
