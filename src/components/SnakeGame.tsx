import { useState, useRef, useEffect, useCallback } from 'react';
import { Trophy, RefreshCw, Play, Pause } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Point, Direction } from '../types';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [gameState, setGameState] = useState<{
    snake: Point[];
    food: Point;
    direction: Direction;
    score: number;
    isPaused: boolean;
    isGameOver: boolean;
    highScore: number;
  }>({
    snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
    food: { x: 5, y: 5 },
    direction: 'UP',
    score: 0,
    isPaused: true,
    isGameOver: false,
    highScore: 0,
  });

  const lastUpdateTime = useRef(0);
  const directionQueue = useRef<Direction[]>([]);

  const generateFood = useCallback((snake: Point[]): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = snake.some(s => s.x === newFood!.x && s.y === newFood!.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setGameState(prev => ({
      snake: [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }],
      food: generateFood([{ x: 10, y: 10 }]),
      direction: 'UP',
      score: 0,
      isPaused: false,
      isGameOver: false,
      highScore: Math.max(prev.score, prev.highScore),
    }));
    directionQueue.current = [];
  };

  const moveSnake = useCallback(() => {
    setGameState(prev => {
      if (prev.isPaused || prev.isGameOver) return prev;

      const nextDirection = directionQueue.current.length > 0 
        ? directionQueue.current.shift()! 
        : prev.direction;
        
      const head = prev.snake[0];
      const newHead = { ...head };

      switch (nextDirection) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Wall collision
      if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE) {
        return { ...prev, isGameOver: true };
      }

      // Self collision
      if (prev.snake.some(s => s.x === newHead.x && s.y === newHead.y)) {
        return { ...prev, isGameOver: true };
      }

      const newSnake = [newHead, ...prev.snake];
      let newScore = prev.score;
      let newFood = prev.food;

      // Food collision
      if (newHead.x === prev.food.x && newHead.y === prev.food.y) {
        newScore += 10;
        newFood = generateFood(newSnake);
      } else {
        newSnake.pop();
      }

      return {
        ...prev,
        snake: newSnake,
        food: newFood,
        score: newScore,
        direction: nextDirection,
      };
    });
  }, [generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyMap: Record<string, Direction> = {
        ArrowUp: 'UP', w: 'UP',
        ArrowDown: 'DOWN', s: 'DOWN',
        ArrowLeft: 'LEFT', a: 'LEFT',
        ArrowRight: 'RIGHT', d: 'RIGHT',
      };

      const newDir = keyMap[e.key];
      if (newDir) {
        const lastDir = directionQueue.current[directionQueue.current.length - 1] || gameState.direction;
        const opposites = { UP: 'DOWN', DOWN: 'UP', LEFT: 'RIGHT', RIGHT: 'LEFT' };
        
        if (newDir !== opposites[lastDir]) {
          directionQueue.current.push(newDir);
        }
      }

      if (e.key === ' ') {
        setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.direction]);

  useEffect(() => {
    const loop = (timestamp: number) => {
      const currentSpeed = Math.max(50, INITIAL_SPEED - (gameState.score / 10) * SPEED_INCREMENT);
      
      if (timestamp - lastUpdateTime.current > currentSpeed) {
        moveSnake();
        lastUpdateTime.current = timestamp;
      }
      requestAnimationFrame(loop);
    };

    const animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [moveSnake, gameState.score]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width / GRID_SIZE;

    // Clear
    ctx.fillStyle = '#0a0a0d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid (Subtle)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * size, 0); ctx.lineTo(i * size, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * size); ctx.lineTo(canvas.width, i * size); ctx.stroke();
    }

    // Food
    ctx.fillStyle = '#ff00ff';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff00ff';
    ctx.beginPath();
    ctx.arc(gameState.food.x * size + size/2, gameState.food.y * size + size/2, size/2.5, 0, Math.PI * 2);
    ctx.fill();

    // Snake
    gameState.snake.forEach((p, i) => {
      const isHead = i === 0;
      ctx.fillStyle = isHead ? '#00ffff' : `rgba(0, 255, 255, ${1 - i / gameState.snake.length * 0.7})`;
      ctx.shadowBlur = isHead ? 15 : 5;
      ctx.shadowColor = '#00ffff';
      
      // Draw rounded rectangle for snake segment
      const margin = 2;
      roundRect(ctx, p.x * size + margin, p.y * size + margin, size - margin*2, size - margin*2, 4);
      ctx.fill();
    });

    function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
      if (w < 2 * r) r = w / 2;
      if (h < 2 * r) r = h / 2;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }, [gameState]);

  return (
    <div className="flex flex-col gap-6 items-center w-full max-w-2xl mx-auto">
      <div className="w-full flex justify-between items-end px-4">
        <div className="space-y-1">
          <div className="text-xs font-mono uppercase tracking-[0.3em] text-neutral-500">Player Score</div>
          <div 
            className="text-6xl font-digital font-bold text-neon-cyan neon-text-cyan glitch-text"
            data-text={gameState.score.toString().padStart(4, '0')}
          >
            {gameState.score.toString().padStart(4, '0')}
          </div>
        </div>
        <div className="text-right space-y-1">
          <div className="text-xs font-mono uppercase tracking-[0.3em] text-neutral-500 flex items-center justify-end gap-2">
            <Trophy size={12} /> High Score
          </div>
          <div className="text-3xl font-digital font-bold text-neutral-400">
            {gameState.highScore.toString().padStart(4, '0')}
          </div>
        </div>
      </div>

      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-neon-pink to-neon-cyan rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
        <div className="relative glass-panel rounded-xl overflow-hidden p-2">
          <canvas
            ref={canvasRef}
            width={400}
            height={400}
            className="rounded-lg shadow-inner cursor-none"
          />
          
          <AnimatePresence>
            {(gameState.isPaused || gameState.isGameOver) && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl p-8 text-center"
              >
                {gameState.isGameOver ? (
                  <>
                    <motion.h3 
                      initial={{ y: -20 }}
                      animate={{ y: 0 }}
                      className="text-5xl font-display font-bold text-neon-pink neon-text-pink mb-4"
                    >
                      GAME OVER
                    </motion.h3>
                    <p className="text-neutral-400 font-mono mb-8 uppercase tracking-widest">System Failure Detected</p>
                    <button 
                      onClick={resetGame}
                      className="flex items-center gap-3 px-8 py-4 bg-neon-pink text-white rounded-full font-display font-bold shadow-lg hover:scale-110 active:scale-95 transition-transform"
                    >
                      <RefreshCw size={20} /> REBOOT SYSTEM
                    </button>
                  </>
                ) : (
                  <>
                    <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mb-6">
                      <Pause size={40} className="text-white ml-1" />
                    </div>
                    <p className="text-xl font-display font-bold text-white mb-8 tracking-widest">SYSTEM PAUSED</p>
                    <button 
                      onClick={() => setGameState(prev => ({ ...prev, isPaused: false }))}
                      className="flex items-center gap-3 px-10 py-4 bg-neon-cyan text-black rounded-full font-display font-bold shadow-[0_0_20px_rgba(0,255,255,0.5)] hover:scale-110 active:scale-95 transition-transform"
                    >
                      <Play size={20} fill="currentColor" /> RESUME
                    </button>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="w-full flex justify-center gap-3">
         {['W', 'A', 'S', 'D'].map(key => (
           <div key={key} className="w-10 h-10 border border-white/20 rounded flex items-center justify-center font-mono text-xs text-neutral-500 bg-white/5">
             {key}
           </div>
         ))}
         <div className="px-4 h-10 border border-white/20 rounded flex items-center justify-center font-mono text-xs text-neutral-500 bg-white/5">
           SPACE (PAUSE)
         </div>
      </div>
    </div>
  );
}
