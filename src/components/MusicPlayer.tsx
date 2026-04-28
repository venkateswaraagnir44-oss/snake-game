import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';
import { Track } from '../types';
import { TRACKS } from '../constants';

interface MusicPlayerProps {
  currentTrackIndex: number;
  onTrackChange: (index: number) => void;
  onPlayPause: (playing: boolean) => void;
  isPlaying: boolean;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({ 
  currentTrackIndex, 
  onTrackChange,
  onPlayPause,
  isPlaying 
}) => {
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const track = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(() => {
          // Auto-play might be blocked by browser
          onPlayPause(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex, onPlayPause]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleEnded = () => {
    onTrackChange((currentTrackIndex + 1) % TRACKS.length);
  };

  const skipForward = () => {
    onTrackChange((currentTrackIndex + 1) % TRACKS.length);
  };

  const skipBack = () => {
    onTrackChange((currentTrackIndex - 1 + TRACKS.length) % TRACKS.length);
  };

  return (
    <div className="w-full bg-black/40 backdrop-blur-xl border-t border-white/10 p-6 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
      <audio 
        ref={audioRef} 
        src={track.url} 
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      <div className="flex items-center gap-4 min-w-[240px]">
        <div className="relative w-16 h-16 group flex-shrink-0">
          <motion.div
            animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
            transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border-2 border-dashed opacity-50"
            style={{ borderColor: track.color }}
          />
          <img 
            src={track.cover} 
            alt={track.title}
            className="w-full h-full object-cover rounded-lg shadow-lg relative z-10"
          />
          {isPlaying && (
            <div className="absolute -top-1 -right-1 z-20">
               <span className="flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: track.color }}></span>
                <span className="relative inline-flex rounded-full h-3 w-3" style={{ backgroundColor: track.color }}></span>
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <h4 className="font-bold text-white tracking-tight leading-tight">{track.title}</h4>
          <p className="text-[10px] text-white/50 uppercase tracking-widest mt-1 font-mono">{track.artist}</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 flex-1 max-w-md">
        <div className="flex items-center gap-8">
          <button onClick={skipBack} className="text-white/60 hover:text-white transition-colors">
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          <button 
            onClick={() => onPlayPause(!isPlaying)}
            className="w-12 h-12 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            style={{ backgroundColor: track.color, boxShadow: `0 0 20px ${track.color}40` }}
          >
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-black text-black" />
            ) : (
              <Play className="w-6 h-6 fill-black text-black ml-1" />
            )}
          </button>
          <button onClick={skipForward} className="text-white/60 hover:text-white transition-colors">
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>
        
        <div className="w-full flex items-center gap-3">
          <span className="text-[10px] font-mono text-white/30">
            {audioRef.current ? Math.floor(audioRef.current.currentTime / 60) : 0}:
            {audioRef.current ? Math.floor(audioRef.current.currentTime % 60).toString().padStart(2, '0') : '00'}
          </span>
          <div className="flex-1 h-[2px] bg-white/10 rounded-full relative overflow-hidden">
            <motion.div 
              className="absolute inset-y-0 left-0"
              style={{ backgroundColor: track.color, width: `${progress}%` }}
              layoutId="progress-bar"
            />
          </div>
          <span className="text-[10px] font-mono text-white/30">
            {audioRef.current ? Math.floor(audioRef.current.duration / 60) : 0}:
            {audioRef.current ? Math.floor(audioRef.current.duration % 60).toString().padStart(2, '0') : '00'}
          </span>
        </div>
      </div>

      <div className="hidden lg:flex items-center gap-4 min-w-[200px] justify-end">
        <div className="flex items-center gap-2">
          <Volume2 className="w-4 h-4 text-white/40" />
          <div className="w-20 h-[2px] bg-white/10 rounded-full">
            <div className="w-1/2 h-full bg-white/40 rounded-full" />
          </div>
        </div>
        <div className="px-3 py-1 rounded border border-white/10 bg-white/5 flex items-center gap-2">
          <Music className="w-3 h-3 text-white/60" />
          <span className="text-[10px] uppercase font-mono tracking-wider text-white/60">HI-FI</span>
        </div>
      </div>
    </div>
  );
};
