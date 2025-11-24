'use client';

import { useEffect, useRef, useState } from 'react';
import { GameState, GameConfig, VampireType } from '../types/game';
import { Background } from '../game/Background';
import { Vampire } from '../game/Vampire';
import { Block } from '../game/Block';
import { Zombie } from '../game/Zombie';
import { Pumpkin } from '../game/Pumpkin';

const GAME_CONFIG: GameConfig = {
  canvasWidth: 1100,
  canvasHeight: 600,
  gravity: 9.0,
  zombieSpawnRate: 200,
  pumpkinSpawnRate: 550,
  winConditionFrames: 600, // 10 seconds at 60fps
};

const SPRITES = {
  male: {
    sheet: '/assets/vampireSprite.png',
    sheetWidth: 400,
    sheetHeight: 450,
    cols: 5,
    rows: 4,
    scale: 1.25,
  },
  female: {
    sheet: '/assets/vampireWomanWalk.png',
    sheetWidth: 768,
    sheetHeight: 128,
    cols: 6,
    rows: 1,
    scale: 1.3,
  },
};

export default function Game() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>('intro');
  const [selectedVampire, setSelectedVampire] = useState<VampireType>('male');
  const requestIdRef = useRef<number | null>(null);
  const framesRef = useRef<number>(0);
  const zombiesRef = useRef<Zombie[]>([]);
  const pumpkinsRef = useRef<Pumpkin[]>([]);
  const gameObjectsRef = useRef<{
    background: Background | null;
    vampire: Vampire | null;
    block: Block | null;
  }>({
    background: null,
    vampire: null,
    block: null,
  });
  const heartImageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Load heart sprite if not loaded
    if (!heartImageRef.current) {
      const heartImg = new Image();
      heartImg.onload = () => {
        console.log('Heart image loaded:', heartImg.width, 'x', heartImg.height);
      };
      heartImg.onerror = () => {
        console.error('Failed to load heart image');
      };
      heartImg.src = '/assets/heart.png';
      heartImageRef.current = heartImg;
    }

    const { background, vampire, block } = gameObjectsRef.current;
    if (!background || !vampire || !block) {
      gameObjectsRef.current = {
        background: new Background(GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight),
        vampire: new Vampire(GAME_CONFIG.canvasHeight, selectedVampire),
        block: new Block(GAME_CONFIG.canvasHeight),
      };
      return;
    }

    const clearCanvas = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const vampireAnimation = () => {
      if (framesRef.current % 20 === 0) {
        const maxFrame = vampire.animateMax ?? 4;
        vampire.animate = vampire.animate >= maxFrame ? 0 : vampire.animate + 1;
      }
    };

    const zombieAnimation = () => {
      zombiesRef.current.forEach((zombie) => {
        if (framesRef.current % 30 === 0) {
          if (zombie.animate === 4) {
            zombie.animate = 0;
          } else {
            zombie.animate++;
          }
        }
      });
    };

    const pumpkinAnimation = () => {
      pumpkinsRef.current.forEach((pumpkin) => {
        if (framesRef.current % 20 === 0) {
          if (pumpkin.animate === 7) {
            pumpkin.animate = 0;
          } else {
            pumpkin.animate++;
          }
        }
      });
    };

    const checkCollisions = () => {
      const canvasWidth = GAME_CONFIG.canvasWidth;

      if (vampire.x <= 0) {
        vampire.x = canvasWidth - vampire.width;
      } else if (vampire.x > canvasWidth) {
        vampire.x = 0;
      }

      zombiesRef.current = zombiesRef.current.filter((zombie, i) => {
        if (vampire.isTouching(zombie)) {
          if (vampire.scale) {
            return false;
          } else {
            vampire.hp--;
            return false;
          }
        }
        return true;
      });

      pumpkinsRef.current = pumpkinsRef.current.filter((pumpkin) => {
        if (vampire.isTouching(pumpkin)) {
          vampire.scale = true;
          setTimeout(() => {
            vampire.scale = false;
          }, 3900);
          return false;
        }
        return true;
      });

      zombiesRef.current.forEach((zombie) => {
        if (zombie.x <= 0) {
          zombie.x = canvasWidth - zombie.width;
        } else if (zombie.x > canvasWidth) {
          zombie.x = 0;
        }

        if (
          (zombie.x < block.x + block.width &&
            zombie.x + zombie.width > block.x &&
            zombie.y < block.y + block.height &&
            zombie.y + zombie.height > block.y) ||
          (zombie.x < block.x1 + block.width &&
            zombie.x + zombie.width > block.x1 &&
            zombie.y < block.y1 + block.height &&
            zombie.y + zombie.height > block.y1)
        ) {
          zombie.vy = 0;
          zombie.y = block.y - zombie.height;
        }
      });

      if (
        (vampire.x < block.x + block.width &&
          vampire.x + vampire.width > block.x &&
          vampire.y < block.y + block.height &&
          vampire.y + vampire.height > block.y) ||
        (vampire.x < block.x1 + block.width &&
          vampire.x + vampire.width > block.x1 &&
          vampire.y < block.y1 + block.height &&
          vampire.y + vampire.height > block.y1)
      ) {
        vampire.vy = 0;
        vampire.y = block.y - vampire.height;
      }
    };

    const generateZombies = () => {
      if (framesRef.current % GAME_CONFIG.zombieSpawnRate === 0) {
        const randomPosition = Math.floor(
          Math.random() * (GAME_CONFIG.canvasWidth - 50)
        );
        const zombie = new Zombie(randomPosition, GAME_CONFIG.canvasHeight);
        zombiesRef.current.push(zombie);
      }
    };

    const generatePumpkin = () => {
      if (framesRef.current % GAME_CONFIG.pumpkinSpawnRate === 0) {
        const randomPosition = Math.floor(
          Math.random() * (GAME_CONFIG.canvasWidth - 50)
        );
        const pumpkin = new Pumpkin(randomPosition);
        pumpkinsRef.current.push(pumpkin);
      }
    };

    const drawInfo = () => {
      const heartImg = heartImageRef.current;
      if (!heartImg || !heartImg.complete || heartImg.width === 0) {
        // Fallback to text if image not loaded
        ctx.font = '24px Verdana';
        ctx.fillStyle = 'white';
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 3;
        ctx.strokeText(`HP: ${vampire.hp}`, 30, 40);
        ctx.fillText(`HP: ${vampire.hp}`, 30, 40);
        return;
      }

      // Heart sprite sheet: 3 hearts horizontally (empty, full, half)
      // Image is 8000x5331, with 3 hearts side by side
      const heartWidth = heartImg.width / 3; // ~2667 pixels per heart
      const heartHeight = heartImg.height; // 5331 pixels
      const targetSize = 70; // Display size in pixels
      const scale = targetSize / heartHeight; // Calculate scale to fit target size
      const displayWidth = heartWidth * scale;
      const displayHeight = heartHeight * scale;
      const spacing = 5;
      const startX = 20;
      const startY = 20;

      // Draw 3 hearts based on HP
      for (let i = 0; i < 3; i++) {
        let spriteIndex;
        if (i < vampire.hp) {
          spriteIndex = 1; // Full heart (middle sprite)
        } else {
          spriteIndex = 0; // Empty heart (left sprite)
        }

        ctx.drawImage(
          heartImg,
          spriteIndex * heartWidth,
          0,
          heartWidth,
          heartHeight,
          startX + i * (displayWidth + spacing),
          startY,
          displayWidth,
          displayHeight
        );
      }
    };

    const checkGameOver = () => {
      if (vampire.hp <= 0) {
        setGameState('lost');
        if (requestIdRef.current) {
          cancelAnimationFrame(requestIdRef.current);
          requestIdRef.current = null;
        }
      }
    };

    const checkWinCondition = () => {
      // Win if no zombies after 10 seconds and player has played for at least 10 seconds
      if (
        framesRef.current >= GAME_CONFIG.winConditionFrames &&
        zombiesRef.current.length === 0
      ) {
        setGameState('won');
        if (requestIdRef.current) {
          cancelAnimationFrame(requestIdRef.current);
          requestIdRef.current = null;
        }
      }
    };

    const updateGame = () => {
      framesRef.current++;
      clearCanvas();
      background.draw(ctx);
      vampireAnimation();
      vampire.draw(ctx, GAME_CONFIG.gravity);
      vampire.x += vampire.vx;
      vampire.y += vampire.vy;
      vampire.y += GAME_CONFIG.gravity;
      block.draw(ctx);
      generateZombies();
      zombiesRef.current.forEach((zombie) => zombie.draw(ctx));
      zombieAnimation();
      generatePumpkin();
      pumpkinsRef.current.forEach((pumpkin) => pumpkin.draw(ctx));
      pumpkinAnimation();
      checkCollisions();
      drawInfo();
      checkGameOver();
      checkWinCondition();

      if (gameState === 'playing') {
        requestIdRef.current = requestAnimationFrame(updateGame);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          vampire.moveLeft();
          break;
        case 'ArrowRight':
          e.preventDefault();
          vampire.moveRight();
          break;
        case 'ArrowUp':
          e.preventDefault();
          vampire.jump();
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        vampire.stopMovement();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    requestIdRef.current = requestAnimationFrame(updateGame);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (requestIdRef.current) {
        cancelAnimationFrame(requestIdRef.current);
      }
    };
  }, [gameState, selectedVampire]);

  const startGame = () => {
    framesRef.current = 0;
    zombiesRef.current = [];
    pumpkinsRef.current = [];
    gameObjectsRef.current = {
      background: new Background(GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight),
      vampire: new Vampire(GAME_CONFIG.canvasHeight, selectedVampire),
      block: new Block(GAME_CONFIG.canvasHeight),
    };
    setGameState('playing');
  };

  const resetGame = () => {
    if (requestIdRef.current) {
      cancelAnimationFrame(requestIdRef.current);
      requestIdRef.current = null;
    }
    framesRef.current = 0;
    zombiesRef.current = [];
    pumpkinsRef.current = [];
    gameObjectsRef.current = {
      background: null,
      vampire: null,
      block: null,
    };
    setGameState('intro');
  };

  const goToCharacterSelect = () => {
    setGameState('characterSelect');
  };

  if (gameState === 'intro') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cover bg-center" style={{ backgroundImage: "url('/assets/bg.jpg')" }}>
        <div className="flex flex-col items-center gap-8 bg-black/70 p-12 rounded-lg">
          <img src="/assets/dracula-vampire.gif" alt="Vampires VS Zombies" className="w-48" />
          <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-600 via-red-500 to-red-700 drop-shadow-2xl" style={{ textShadow: '0 0 20px rgba(220, 38, 38, 0.5), 0 0 40px rgba(220, 38, 38, 0.3)' }}>
            VAMPIRES <span className="text-yellow-400">VS</span> ZOMBIES
          </h1>
          <div className="text-white text-lg text-center max-w-2xl space-y-4">
            <p>Control a vampire who must survive waves of falling zombies!</p>
            <p className="font-semibold">Controls:</p>
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                <img src="/assets/left.png" alt="Left" className="w-8 h-8" />
                <img src="/assets/left.png" alt="Right" className="w-8 h-8 transform rotate-180" />
                <span>Move Left/Right</span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2">
              <img src="/assets/left.png" alt="Up" className="w-8 h-8 transform rotate-90" />
              <span>Jump</span>
            </div>
            <p className="text-yellow-400 mt-4">
              Collect pumpkins to become invincible and destroy zombies!
            </p>
          </div>
          <button
            onClick={goToCharacterSelect}
            className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-2xl font-bold rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            START GAME
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'characterSelect') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cover bg-center" style={{ backgroundImage: "url('/assets/bg.jpg')" }}>
        <div className="flex flex-col items-center gap-8 bg-black/80 p-12 rounded-lg">
          <h1 className="text-4xl font-bold text-red-600 drop-shadow-lg">
            Choose Your Vampire
          </h1>
          <div className="flex gap-8">
            <div
              onClick={() => setSelectedVampire('male')}
              className={`cursor-pointer p-6 rounded-lg border-4 transition-all transform hover:scale-105 w-64 ${
                selectedVampire === 'male'
                  ? 'border-red-600 bg-red-900/50'
                  : 'border-gray-500 bg-gray-800/50'
              }`}
            >
              <div className="flex items-center justify-center h-48">
                {(() => {
                  const sprite = SPRITES.male;
                  const frameWidth = sprite.sheetWidth / sprite.cols;
                  const frameHeight = sprite.sheetHeight / sprite.rows;
                  return (
                    <div
                      style={{
                        width: `${frameWidth * sprite.scale}px`,
                        height: `${frameHeight * sprite.scale}px`,
                        backgroundImage: `url('${sprite.sheet}')`,
                        backgroundPosition: '0px 0px',
                        backgroundSize: `${sprite.sheetWidth * sprite.scale}px ${sprite.sheetHeight * sprite.scale}px`,
                        imageRendering: 'pixelated',
                      }}
                    />
                  );
                })()}
              </div>
              <p className="text-white text-xl font-bold text-center mt-4">
                Alucard
              </p>
            </div>
            <div
              onClick={() => setSelectedVampire('female')}
              className={`cursor-pointer p-6 rounded-lg border-4 transition-all transform hover:scale-105 w-64 ${
                selectedVampire === 'female'
                  ? 'border-red-600 bg-red-900/50'
                  : 'border-gray-500 bg-gray-800/50'
              }`}
            >
              <div className="flex items-center justify-center h-48">
                {(() => {
                  const sprite = SPRITES.female;
                  const frameWidth = sprite.sheetWidth / sprite.cols;
                  const frameHeight = sprite.sheetHeight / sprite.rows;
                  return (
                    <div
                      style={{
                        width: `${frameWidth * sprite.scale}px`,
                        height: `${frameHeight * sprite.scale}px`,
                        backgroundImage: `url('${sprite.sheet}')`,
                        backgroundPosition: '0px 0px',
                        backgroundSize: `${sprite.sheetWidth * sprite.scale}px ${sprite.sheetHeight * sprite.scale}px`,
                        imageRendering: 'pixelated',
                      }}
                    />
                  );
                })()}
              </div>
              <p className="text-white text-xl font-bold text-center mt-4">
                Rosalina
              </p>
            </div>
          </div>
          <button
            onClick={startGame}
            className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-2xl font-bold rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            PLAY NOW
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'won') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cover bg-center" style={{ backgroundImage: "url('/assets/bg.jpg')" }}>
        <div className="flex flex-col items-center gap-8 bg-black/80 p-12 rounded-lg">
          <img src="/assets/youWin.png" alt="You Win" className="w-96" />
          <h1 className="text-6xl font-bold text-green-400 drop-shadow-lg animate-pulse">
            YOU WIN!
          </h1>
          <p className="text-white text-2xl">
            You survived the zombie apocalypse!
          </p>
          <button
            onClick={resetGame}
            className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white text-2xl font-bold rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            PLAY AGAIN
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'lost') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cover bg-center" style={{ backgroundImage: "url('/assets/bg.jpg')" }}>
        <div className="flex flex-col items-center gap-8 bg-black/80 p-12 rounded-lg">
          <img src="/assets/youLose.png" alt="Game Over" className="w-96" />
          <h1 className="text-6xl font-bold text-red-600 drop-shadow-lg animate-pulse">
            GAME OVER
          </h1>
          <p className="text-white text-2xl">
            The zombies got you!
          </p>
          <button
            onClick={resetGame}
            className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-2xl font-bold rounded-lg transition-all transform hover:scale-105 shadow-lg"
          >
            TRY AGAIN
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-900">
      <div className="flex flex-col items-center gap-4">
        <img src="/assets/dracula-vampire.gif" alt="Logo" className="h-12" />
        <canvas
          ref={canvasRef}
          width={GAME_CONFIG.canvasWidth}
          height={GAME_CONFIG.canvasHeight}
          className="border-4 border-red-600 shadow-2xl"
        />
        <button
          onClick={resetGame}
          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-all transform hover:scale-105 shadow-lg"
        >
          Reset Game
        </button>
        <p className="text-white text-sm">
          Use ← → arrow keys to move, ↑ to jump
        </p>
      </div>
    </div>
  );
}
