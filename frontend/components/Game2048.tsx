"use client";

import { useState, useEffect, useCallback } from "react";

type Grid = number[][];
type Direction = "up" | "down" | "left" | "right";

interface Game2048Props {
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
}

export function Game2048({ onGameOver, onScoreUpdate }: Game2048Props) {
  const [grid, setGrid] = useState<Grid>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isMoving, setIsMoving] = useState(false); // Lock to prevent rapid key presses

  const GRID_SIZE = 4;

  const initializeGrid = useCallback((): Grid => {
    const newGrid: Grid = Array(GRID_SIZE)
      .fill(null)
      .map(() => Array(GRID_SIZE).fill(0));
    
    // Add two random tiles
    addRandomTile(newGrid);
    addRandomTile(newGrid);
    
    return newGrid;
  }, []);

  const addRandomTile = (grid: Grid): void => {
    const emptyCells: [number, number][] = [];
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        if (grid[i][j] === 0) {
          emptyCells.push([i, j]);
        }
      }
    }
    
    if (emptyCells.length > 0) {
      const [row, col] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      grid[row][col] = Math.random() < 0.9 ? 2 : 4;
    }
  };

  const moveLeft = (grid: Grid): { grid: Grid; moved: boolean; scoreIncrease: number } => {
    const newGrid = grid.map((row) => [...row]);
    let moved = false;
    let scoreIncrease = 0;

    for (let i = 0; i < GRID_SIZE; i++) {
      const originalRow = [...newGrid[i]]; // Save original row for comparison
      const row = newGrid[i].filter((val) => val !== 0);
      const newRow: number[] = [];
      let j = 0;
      
      while (j < row.length) {
        if (j < row.length - 1 && row[j] === row[j + 1]) {
          const merged = row[j] * 2;
          newRow.push(merged);
          scoreIncrease += merged;
          j += 2; // Skip next tile
          moved = true;
        } else {
          newRow.push(row[j]);
          j++;
        }
      }
      
      while (newRow.length < GRID_SIZE) {
        newRow.push(0);
      }
      
      // Check if row actually changed (compare original with new)
      const rowChanged = JSON.stringify(originalRow) !== JSON.stringify(newRow);
      if (rowChanged && !moved) {
        moved = true;
      }
      
      newGrid[i] = newRow;
    }

    return { grid: newGrid, moved, scoreIncrease };
  };

  const rotateGrid = (grid: Grid): Grid => {
    const newGrid: Grid = Array(GRID_SIZE)
      .fill(null)
      .map(() => Array(GRID_SIZE).fill(0));
    
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        newGrid[j][GRID_SIZE - 1 - i] = grid[i][j];
      }
    }
    
    return newGrid;
  };

  const move = useCallback((direction: Direction): void => {
    if (gameOver || isMoving) return;

    setIsMoving(true);

    setGrid((currentGrid) => {
      let newGrid = currentGrid.map((row) => [...row]);
      let rotations = 0;

      // Rotate to simulate left move
      switch (direction) {
        case "right":
          rotations = 2;
          break;
        case "up":
          rotations = 3;
          break;
        case "down":
          rotations = 1;
          break;
      }

      for (let i = 0; i < rotations; i++) {
        newGrid = rotateGrid(newGrid);
      }

      const { grid: movedGrid, moved, scoreIncrease } = moveLeft(newGrid);

      if (moved) {
        addRandomTile(movedGrid);
        
        // Rotate back
        let finalGrid = movedGrid;
        const rotationsBack = (4 - rotations) % 4;
        for (let i = 0; i < rotationsBack; i++) {
          finalGrid = rotateGrid(finalGrid);
        }

        // Update score using functional update
        setScore((prevScore) => {
          const newScore = prevScore + scoreIncrease;
          // Use setTimeout to avoid calling callback during state update
          setTimeout(() => onScoreUpdate(newScore), 0);
          return newScore;
        });

        // Check game over and release lock after state updates
        setTimeout(() => {
          if (isGameOver(finalGrid)) {
            setGameOver(true);
            setScore((prevScore) => {
              setTimeout(() => onGameOver(prevScore), 0);
              return prevScore;
            });
          }
          setIsMoving(false);
        }, 50);

        return finalGrid;
      } else {
        // No move was made, release lock immediately
        setTimeout(() => {
          setIsMoving(false);
        }, 0);
        return currentGrid;
      }
    });
  }, [gameOver, isMoving, onScoreUpdate, onGameOver]);

  const isGameOver = (grid: Grid): boolean => {
    // Check for empty cells
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        if (grid[i][j] === 0) return false;
      }
    }

    // Check for possible merges
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        const current = grid[i][j];
        if (
          (i < GRID_SIZE - 1 && grid[i + 1][j] === current) ||
          (j < GRID_SIZE - 1 && grid[i][j + 1] === current)
        ) {
          return false;
        }
      }
    }

    return true;
  };

  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (gameOver || isMoving) return;

      switch (event.key) {
        case "ArrowUp":
          event.preventDefault();
          move("up");
          break;
        case "ArrowDown":
          event.preventDefault();
          move("down");
          break;
        case "ArrowLeft":
          event.preventDefault();
          move("left");
          break;
        case "ArrowRight":
          event.preventDefault();
          move("right");
          break;
      }
    },
    [gameOver, isMoving, move]
  );

  useEffect(() => {
    setGrid(initializeGrid());
  }, [initializeGrid]);

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleKeyPress]);

  const getTileColor = (value: number): string => {
    const colors: Record<number, string> = {
      2: "bg-gray-100 border-2 border-gray-300",
      4: "bg-gray-200 border-2 border-gray-400",
      8: "bg-orange-200 border-2 border-orange-400",
      16: "bg-orange-300 border-2 border-orange-500",
      32: "bg-orange-400 border-2 border-orange-600",
      64: "bg-orange-500 border-2 border-orange-700",
      128: "bg-blue-300 border-2 border-blue-500",
      256: "bg-blue-400 border-2 border-blue-600",
      512: "bg-blue-500 border-2 border-blue-700",
      1024: "bg-blue-600 border-2 border-blue-800",
      2048: "bg-gradient-to-br from-orange-500 via-blue-500 to-gray-700 border-2 border-gray-900",
    };
    return colors[value] || "bg-gray-50 border-2 border-gray-200";
  };

  const getTextColor = (value: number): string => {
    if (value <= 4) return "text-gray-800";
    if (value <= 64) return "text-white";
    return "text-white font-extrabold";
  };

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Score Display */}
      <div className="w-full bg-gradient-to-r from-blue-50 via-orange-50 to-gray-50 border-2 border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-orange-500 flex items-center justify-center">
              <span className="text-white font-bold text-sm">⭐</span>
            </div>
            <div>
              <div className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Current Score</div>
              <div className="text-2xl font-bold text-gray-800">{score}</div>
            </div>
          </div>
          {gameOver && (
            <div className="bg-red-100 border-2 border-red-300 rounded-xl px-4 py-2">
              <span className="text-red-700 font-bold text-sm">🎮 Game Over!</span>
            </div>
          )}
        </div>
      </div>

      {/* Game Grid */}
      <div className="bg-gradient-to-br from-gray-200 to-gray-300 p-4 rounded-2xl shadow-lg border-2 border-gray-400">
        <div className="grid grid-cols-4 gap-3">
          {grid.map((row, i) =>
            row.map((cell, j) => (
              <div
                key={`${i}-${j}`}
                className={`w-20 h-20 rounded-xl flex items-center justify-center font-bold text-2xl transition-all duration-200 shadow-md ${getTileColor(
                  cell
                )} ${getTextColor(cell)} ${cell !== 0 ? "scale-100" : "scale-95 opacity-40"}`}
              >
                {cell !== 0 ? cell : ""}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4">
        <div className="flex items-center gap-2 justify-center text-sm text-gray-600">
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          <span className="font-medium">Use arrow keys to move tiles</span>
          <span className="mx-2">•</span>
          <span className="font-semibold text-orange-600">Reach 2048 to win!</span>
        </div>
      </div>
    </div>
  );
}

