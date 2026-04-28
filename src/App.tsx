import { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { Music, Gamepad2, Info, Github, Twitter } from 'lucide-react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { TRACKS } from './constants';

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const track = TRACKS[currentTrackIndex];

  const handleTrackChange = useCallback((index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  }, []);

  const handleScoreChange = useCallback(() => {
    // Score tracking logic if needed for global state
  }, []);

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col font-sans selection:bg-white selection:text-black overflow-hidden relative">
      {/* Dynamic Background Atmosphere */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.1, 0.2, 0.1],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] rounded-full opacity-20 blur-[120px]"
          style={{ backgroundColor: track.color }}
        />
        <motion.div 
          animate={{
            scale: [1.2, 1, 1.2],
            opacity: [0.05, 0.15, 0.05],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full opacity-15 blur-[120px]"
          style={{ backgroundColor: track.color }}
        />
      </div>

      {/* Main Container */}
      <main className="flex-1 flex flex-col relative z-20">
        {/* Header Rail */}
        <header className="border-b border-white/5 bg-black/20 backdrop-blur-sm px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-white flex items-center justify-center">
               <Gamepad2 className="w-5 h-5 text-black" />
            </div>
            <div>
              <h1 className="text-sm font-black uppercase tracking-[0.2em] italic leading-none">Neon Snake</h1>
              <span className="text-[10px] text-white/40 font-mono tracking-widest mt-0.5 block">V 1.0.42_BETA</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <div className="text-[10px] uppercase tracking-widest font-bold text-white/40 hover:text-white transition-colors flex items-center gap-2 cursor-pointer">
              <Info className="w-3 h-3" /> About
            </div>
            <div className="text-[10px] uppercase tracking-widest font-bold text-white/40 hover:text-white transition-colors flex items-center gap-2 cursor-pointer">
               Manual
            </div>
          </nav>

          <div className="flex items-center gap-4">
             <div className="px-2 py-1 bg-white/5 border border-white/10 rounded flex items-center gap-2">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <span className="text-[10px] font-mono text-white/60">SYSTEM_STABLE</span>
             </div>
          </div>
        </header>

        {/* Content Viewport */}
        <div className="flex-1 flex flex-col lg:flex-row items-center justify-center p-6 gap-8 max-w-7xl mx-auto w-full h-[calc(100vh-160px)]">
          {/* Main Game Stage */}
          <section className="flex-1 flex items-center justify-center w-full">
            <SnakeGame 
              accentColor={track.color} 
              onScoreChange={handleScoreChange}
            />
          </section>

          {/* Side Info Rail */}
          <aside className="hidden lg:flex flex-col w-72 gap-6 p-6 border-l border-white/10 h-full">
            <div className="flex flex-col gap-2">
               <span className="text-[11px] font-mono text-white/30 tracking-widest uppercase">System Stats</span>
               <div className="h-[1px] bg-white/10 w-full" />
            </div>

            <div className="flex flex-col gap-4 text-white/80">
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-[10px] text-white/50 uppercase font-mono">Game Engine</span>
                <span className="text-xs font-bold uppercase italic">Canvas_2D</span>
              </div>
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-[10px] text-white/50 uppercase font-mono">Render FPS</span>
                <span className="text-xs font-bold uppercase italic">60.0</span>
              </div>
              <div className="flex justify-between items-end border-b border-white/5 pb-2">
                <span className="text-[10px] text-white/50 uppercase font-mono">Input Lag</span>
                <span className="text-xs font-bold uppercase italic">0.2ms</span>
              </div>
            </div>

            <div className="mt-auto space-y-6">
              {/* Score History */}
              <div className="space-y-3">
                 <span className="text-[11px] font-mono text-white/30 tracking-widest uppercase">Global Rank</span>
                 {[
                   { user: 'CYBER_PUNK', score: 2450, color: 'text-cyan-400' },
                   { user: 'VOID_WALKER', score: 2190, color: 'text-magenta-400' },
                   { user: 'SYSTEM_32', score: 1840, color: 'text-lime-400' },
                 ].map((row, i) => (
                   <div key={i} className="flex justify-between items-center text-[11px] font-mono bg-white/5 p-2 rounded-sm border-l-2 border-transparent hover:border-white/20 transition-all cursor-pointer">
                      <span className="text-white/40 mr-2">0{i+1}</span>
                      <span className="flex-1 opacity-80">{row.user}</span>
                      <span className={row.color}>{row.score}</span>
                   </div>
                 ))}
              </div>

              {/* Socials/Footer */}
              <div className="flex items-center gap-4 pt-6 border-t border-white/5">
                <div className="text-white/40 hover:text-white transition-colors cursor-pointer">
                  <Twitter className="w-4 h-4" />
                </div>
                <div className="text-white/40 hover:text-white transition-colors cursor-pointer">
                  <Github className="w-4 h-4" />
                </div>
                <span className="text-[10px] text-white/20 font-mono ml-auto">© 2026 AI_STUDIO</span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Footer Music Rail */}
      <footer className="relative z-30">
        <MusicPlayer 
          currentTrackIndex={currentTrackIndex}
          onTrackChange={handleTrackChange}
          onPlayPause={setIsPlaying}
          isPlaying={isPlaying}
        />
      </footer>
    </div>
  );
}
