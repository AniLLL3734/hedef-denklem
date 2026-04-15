import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { generateLevel, LevelData, TileData, calculateNewScore } from '../utils/gameLogic';
import { RotateCcw, ArrowRight, CheckCircle, XCircle } from 'lucide-react';

export default function Game() {
  const [level, setLevel] = useState<LevelData | null>(null);
  const [levelNum, setLevelNum] = useState(1);
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });
  const [visited, setVisited] = useState<Set<string>>(new Set(['0,0']));
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');

  const initLevel = useCallback(() => {
    const newLevel = generateLevel(5);
    setLevel(newLevel);
    setCurrentPos({ x: 0, y: 0 });
    setVisited(new Set(['0,0']));
    setScore(0);
    setGameState('playing');
  }, []);

  useEffect(() => {
    initLevel();
  }, [initLevel]);

  const handleReset = () => {
    setCurrentPos({ x: 0, y: 0 });
    setVisited(new Set(['0,0']));
    setScore(0);
    setGameState('playing');
  };

  const handleNextLevel = () => {
    setLevelNum(n => n + 1);
    initLevel();
  };

  const handleTileClick = (tile: TileData) => {
    if (gameState !== 'playing') return;

    // Check if adjacent
    const isAdjacent =
      (Math.abs(tile.x - currentPos.x) === 1 && tile.y === currentPos.y) ||
      (Math.abs(tile.y - currentPos.y) === 1 && tile.x === currentPos.x);

    if (!isAdjacent) return;

    const posKey = `${tile.x},${tile.y}`;
    if (visited.has(posKey)) return; // Cannot revisit

    const newScore = calculateNewScore(score, tile);
    setScore(newScore);
    setCurrentPos({ x: tile.x, y: tile.y });

    const newVisited = new Set(visited);
    newVisited.add(posKey);
    setVisited(newVisited);

    if (tile.isEnd) {
      if (newScore === level?.targetScore) {
        setGameState('won');
      } else {
        setGameState('lost');
      }
    }
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing' || !level) return;
      let nx = currentPos.x;
      let ny = currentPos.y;

      if (e.key === 'ArrowUp') ny -= 1;
      else if (e.key === 'ArrowDown') ny += 1;
      else if (e.key === 'ArrowLeft') nx -= 1;
      else if (e.key === 'ArrowRight') nx += 1;
      else return;

      if (nx >= 0 && nx < level.size && ny >= 0 && ny < level.size) {
        handleTileClick(level.grid[ny][nx]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPos, gameState, level, visited, score]);

  if (!level) return null;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full max-w-2xl mx-auto p-4 md:p-8">
      {/* Header */}
      <div className="w-full flex justify-between items-center mb-10 px-8 py-6 neu-flat rounded-3xl">
        <div className="flex flex-col items-start w-1/3">
          <span className="text-[10px] md:text-xs uppercase tracking-widest text-gray-400 mb-1">Seviye</span>
          <span className="text-2xl md:text-3xl font-light text-gray-600">{levelNum}</span>
        </div>
        <div className="flex flex-col items-center w-1/3">
          <span className="text-[10px] md:text-xs uppercase tracking-widest text-gray-400 mb-1">Mevcut Puan</span>
          <span className="text-4xl md:text-5xl font-medium text-gray-700">{score}</span>
        </div>
        <div className="flex flex-col items-end w-1/3">
          <span className="text-[10px] md:text-xs uppercase tracking-widest text-gray-400 mb-1">Hedef</span>
          <span className="text-2xl md:text-3xl font-light text-blue-500">{level.targetScore}</span>
        </div>
      </div>

      {/* Grid */}
      <div
        className="grid gap-3 md:gap-4 mb-10 p-6 md:p-8 neu-flat rounded-[2rem]"
        style={{ gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))` }}
      >
        {level.grid.map((row, y) =>
          row.map((tile, x) => {
            const posKey = `${x},${y}`;
            const isVisited = visited.has(posKey);
            const isCurrent = currentPos.x === x && currentPos.y === y;
            const isEnd = tile.isEnd;
            const isStart = tile.isStart;

            let tileClass = 'neu-tile w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 flex items-center justify-center text-lg md:text-xl font-medium cursor-pointer select-none ';

            if (isCurrent) {
              tileClass += 'current ';
            } else if (isVisited) {
              tileClass += 'visited ';
            } else if (isEnd) {
              tileClass += 'end ';
            } else {
              tileClass += 'hover:scale-[1.03] ';
            }

            return (
              <motion.div
                key={posKey}
                className={tileClass}
                onClick={() => handleTileClick(tile)}
                whileTap={!isVisited ? { scale: 0.92 } : {}}
              >
                {isStart && <span className="text-xs md:text-sm uppercase tracking-wider opacity-60">Başla</span>}
                {!isStart && !isEnd && (
                  <span className="flex items-center gap-1">
                    <span className="opacity-60 text-sm md:text-base">{tile.op}</span>
                    <span>{tile.val}</span>
                  </span>
                )}
                {isEnd && (
                  <div className="flex flex-col items-center">
                    <span className="text-[9px] md:text-[10px] uppercase tracking-widest opacity-50 mb-0.5">Çıkış</span>
                    <span className="text-base md:text-lg font-semibold">{level.targetScore}</span>
                  </div>
                )}
              </motion.div>
            );
          })
        )}
      </div>

      {/* Controls & Status */}
      <div className="w-full flex justify-between items-center px-4 md:px-8 h-16">
        <button
          onClick={handleReset}
          className="neu-button px-6 py-3 rounded-2xl flex items-center gap-3 text-gray-500 hover:text-gray-700"
        >
          <RotateCcw size={18} strokeWidth={2} />
          <span className="uppercase tracking-widest text-xs font-medium">Sıfırla</span>
        </button>

        {gameState === 'won' && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-6"
          >
            <div className="flex items-center gap-2 text-emerald-500">
              <CheckCircle size={20} strokeWidth={2} />
              <span className="font-medium tracking-widest uppercase text-xs">Başarılı</span>
            </div>
            <button
              onClick={handleNextLevel}
              className="neu-button px-6 py-3 rounded-2xl flex items-center gap-3 text-blue-500 hover:text-blue-600"
            >
              <span className="uppercase tracking-widest text-xs font-medium">Sonraki</span>
              <ArrowRight size={18} strokeWidth={2} />
            </button>
          </motion.div>
        )}

        {gameState === 'lost' && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-rose-400"
          >
            <XCircle size={20} strokeWidth={2} />
            <span className="font-medium tracking-widest uppercase text-xs">Hedef Tutmadı</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}
