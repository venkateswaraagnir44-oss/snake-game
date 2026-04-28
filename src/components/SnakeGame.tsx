import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RefreshCw, Play, Pause } from 'lucide-react';
import { GameStatus, Point } from '../types';
import { GRID_SIZE, INITIAL_SPEED, SPEED_INCREMENT } from '../constants';

interface SnakeGameProps {
  accentColor?: string;
  onScoreChange?: (score: number) => void;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ 
  accentColor = '#39ff14', 
  onScoreChange 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<GameStatus>('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('snake-high-score');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: 0 });
  const [nextDirection, setNextDirection] = useState<Point>({ x: 0, y: 0 });
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Ensure food doesn't land on snake
      const onSnake = currentSnake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    const newFood = generateFood([{ x: 10, y: 10 }]);
    setFood(newFood);
    setDirection({ x: 0, y: 0 });
    setNextDirection({ x: 0, y: 0 });
    setScore(0);
    setSpeed(INITIAL_SPEED);
    setStatus('idle');
    onScoreChange?.(0);
  };

  const gameOver = () => {
    setStatus('gameover');
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snake-high-score', score.toString());
    }
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
  };

  const moveSnake = useCallback(() => {
    if (status !== 'playing') return;
    if (nextDirection.x === 0 && nextDirection.y === 0) return;

    setDirection(nextDirection);
    
    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = {
        x: (head.x + nextDirection.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + nextDirection.y + GRID_SIZE) % GRID_SIZE,
      };

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        gameOver();
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check if ate food
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(prev => {
          const newScore = prev + 10;
          onScoreChange?.(newScore);
          return newScore;
        });
        setFood(generateFood(newSnake));
        setSpeed(prev => Math.max(prev - SPEED_INCREMENT, 50));
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [status, nextDirection, food, generateFood, onScoreChange]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status === 'gameover') return;
      
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y !== 1) setNextDirection({ x: 0, y: -1 });
          if (status === 'idle') setStatus('playing');
          break;
        case 'ArrowDown':
          if (direction.y !== -1) setNextDirection({ x: 0, y: 1 });
          if (status === 'idle') setStatus('playing');
          break;
        case 'ArrowLeft':
          if (direction.x !== 1) setNextDirection({ x: -1, y: 0 });
          if (status === 'idle') setStatus('playing');
          break;
        case 'ArrowRight':
          if (direction.x !== -1) setNextDirection({ x: 1, y: 0 });
          if (status === 'idle') setStatus('playing');
          break;
        case ' ':
          if (status === 'playing') setStatus('paused');
          else if (status === 'paused') setStatus('playing');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, status]);

  useEffect(() => {
    if (status === 'playing') {
      gameLoopRef.current = setInterval(moveSnake, speed);
    } else {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [status, speed, moveSnake]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width / GRID_SIZE;

    // Clear background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * size, 0);
      ctx.lineTo(i * size, canvas.height);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * size);
      ctx.lineTo(canvas.width, i * size);
      ctx.stroke();
    }

    // Draw Food (Neon Glow)
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0055';
    ctx.fillStyle = '#ff0055';
    ctx.beginPath();
    ctx.arc(
      food.x * size + size / 2,
      food.y * size + size / 2,
      size / 2.5,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw Snake
    ctx.shadowBlur = 20;
    ctx.shadowColor = accentColor;
    ctx.fillStyle = accentColor;
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      const radius = isHead ? 6 : 4;
      
      // Draw segment with rounded corners
      ctx.beginPath();
      ctx.roundRect(
        segment.x * size + 2,
        segment.y * size + 2,
        size - 4,
        size - 4,
        radius
      );
      ctx.fill();
      
      // Add a little detail to the head
      if (isHead) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#000';
        // Placeholder for eyes or detail
        ctx.fillRect(segment.x * size + size/2 - 2, segment.y * size + size/2 - 2, 4, 4);
        ctx.fillStyle = accentColor;
        ctx.shadowBlur = 20;
      }
    });

    // Reset shadow
    ctx.shadowBlur = 0;
  }, [snake, food, accentColor]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
      <div className="grid grid-cols-2 w-full gap-4 px-4">
        <div className="flex flex-col items-start bg-white/5 p-3 rounded-lg border border-white/10">
          <span className="text-[10px] uppercase tracking-widest text-white/50 font-mono">Current Score</span>
          <span className="text-2xl font-bold font-mono tracking-tighter" style={{ color: accentColor }}>
            {score.toString().padStart(4, '0')}
          </span>
        </div>
        <div className="flex flex-col items-end bg-white/5 p-3 rounded-lg border border-white/10">
          <span className="text-[10px] uppercase tracking-widest text-white/50 font-mono flex items-center gap-1">
            <Trophy className="w-3 h-3" /> High Score
          </span>
          <span className="text-2xl font-bold font-mono tracking-tighter text-white">
            {highScore.toString().padStart(4, '0')}
          </span>
        </div>
      </div>

      <div className="relative group">
        {/* Neon Border Glow */}
        <div 
          className="absolute -inset-1 blur-md opacity-25 group-hover:opacity-40 transition-opacity"
          style={{ backgroundColor: accentColor }}
        />
        
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="relative bg-black rounded-sm border-2 shadow-2xl transition-colors duration-500"
          style={{ borderColor: accentColor }}
        />

        <AnimatePresence>
          {status !== 'playing' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/70 backdrop-blur-[2px]"
            >
              {status === 'idle' && (
                <motion.div initial={{ y: 20 }} animate={{ y: 0 }} className="text-center">
                  <h3 className="text-3xl font-black mb-2 tracking-tighter uppercase italic">Ready?</h3>
                  <p className="text-white/60 text-sm mb-6 uppercase tracking-wider">Use arrows to start</p>
                </motion.div>
              )}

              {status === 'paused' && (
                <div className="text-center">
                  <h3 className="text-3xl font-black mb-6 tracking-tighter uppercase italic">Paused</h3>
                  <button 
                    onClick={() => setStatus('playing')}
                    className="p-4 rounded-full border border-white/20 hover:bg-white/10 transition-colors"
                  >
                    <Play className="w-8 h-8 fill-white" />
                  </button>
                </div>
              )}

              {status === 'gameover' && (
                <motion.div 
                  initial={{ scale: 0.9 }} 
                  animate={{ scale: 1 }}
                  className="text-center px-8"
                >
                  <h3 className="text-4xl font-black mb-2 tracking-tighter uppercase text-red-500 italic">Game Over</h3>
                  <p className="text-white/40 text-sm mb-6 uppercase tracking-[0.2em]">Final Score: {score}</p>
                  <button 
                    onClick={resetGame}
                    className="flex items-center gap-2 mx-auto px-6 py-2 rounded-full font-bold uppercase tracking-widest text-xs transition-all border border-white/20 hover:bg-white hover:text-black"
                  >
                    <RefreshCw className="w-4 h-4" /> Try Again
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-4">
        <div className="p-2 rounded border border-white/10 bg-white/5 opacity-50 flex flex-col items-center">
          <span className="text-[8px] uppercase font-mono text-white/50 mb-1">Space</span>
          <Pause className="w-4 h-4" />
        </div>
        <div className="p-2 rounded border border-white/10 bg-white/5 opacity-50 flex flex-col items-center">
          <span className="text-[8px] uppercase font-mono text-white/50 mb-1">Arrows</span>
          <div className="grid grid-cols-2 gap-1">
             <div className="w-2 h-2 border-t border-l border-white/40 rotate-45" />
             <div className="w-2 h-2 border-t border-l border-white/40 rotate-45" />
          </div>
        </div>
      </div>
    </div>
  );
};
