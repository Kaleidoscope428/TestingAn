import { useMemo, useState } from 'react';
import { audioManager } from '../services/audioManager';
import type { PuzzleDefinition, TileType } from '../types/game';
import { DuoIcon } from './GameIcon';

interface PuzzleScreenProps {
  puzzle: PuzzleDefinition;
  alreadyRestored: boolean;
  onComplete: (firstTimeReward: number) => void;
  onSkip: () => void;
}

// Connectors at rotation 0: [North, East, South, West]
const BASE_CONNECTORS: Record<TileType, [boolean, boolean, boolean, boolean]> = {
  TILE_01: [true, false, false, false], // End Point
  TILE_02: [true, false, true, false],  // Straight
  TILE_03: [true, true, false, false],  // Corner
  TILE_04: [true, true, false, true],   // T Junction
  TILE_05: [true, true, true, true],    // Cross
  TILE_06: [true, true, true, true],    // Trong Dong center
};

function getConnectors(tileId: TileType, rotation: number): [boolean, boolean, boolean, boolean] {
  const base = BASE_CONNECTORS[tileId];
  const r = ((rotation % 4) + 4) % 4;
  return [
    base[(0 - r + 4) % 4], // North
    base[(1 - r + 4) % 4], // East
    base[(2 - r + 4) % 4], // South
    base[(3 - r + 4) % 4], // West
  ];
}

const DIRS = [
  { dr: -1, dc: 0, idx: 0, opp: 2 }, // N
  { dr: 0, dc: 1, idx: 1, opp: 3 },  // E
  { dr: 1, dc: 0, idx: 2, opp: 0 },  // S
  { dr: 0, dc: -1, idx: 3, opp: 1 }, // W
];

export function PuzzleScreen({
  puzzle,
  alreadyRestored,
  onComplete,
  onSkip,
}: PuzzleScreenProps) {
  const [rotations, setRotations] = useState<number[]>(() =>
    puzzle.tiles.map((t) => t.initialRotation)
  );
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);

  const evaluation = useMemo(() => {
    const size = puzzle.gridSize;
    const grid = puzzle.tiles.map((t, i) => ({
      ...t,
      rot: rotations[i],
      conn: getConnectors(t.tileId, rotations[i]),
    }));

    const centerIdx = grid.findIndex((t) => t.row === 1 && t.col === 1);
    const connectedSet = new Set<number>();
    if (centerIdx !== -1) {
      const queue = [centerIdx];
      connectedSet.add(centerIdx);
      while (queue.length > 0) {
        const curIdx = queue.shift()!;
        const cur = grid[curIdx];
        for (const d of DIRS) {
          if (!cur.conn[d.idx]) continue;
          const nr = cur.row + d.dr;
          const nc = cur.col + d.dc;
          if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
          const nIdx = nr * size + nc;
          const neighbor = grid[nIdx];
          if (neighbor.conn[d.opp] && !connectedSet.has(nIdx)) {
            connectedSet.add(nIdx);
            queue.push(nIdx);
          }
        }
      }
    }

    // Check every open connector has a valid matching neighbor
    let allMatched = connectedSet.size === grid.length;
    if (allMatched) {
      for (const tile of grid) {
        for (const d of DIRS) {
          if (!tile.conn[d.idx]) continue;
          const nr = tile.row + d.dr;
          const nc = tile.col + d.dc;
          if (nr < 0 || nr >= size || nc < 0 || nc >= size) {
            allMatched = false;
            break;
          }
          const neighbor = grid[nr * size + nc];
          if (!neighbor.conn[d.opp]) {
            allMatched = false;
            break;
          }
        }
        if (!allMatched) break;
      }
    }

    return { connectedSet, isSolved: allMatched };
  }, [puzzle.gridSize, puzzle.tiles, rotations]);

  const handleRotate = (index: number) => {
    if (solved) return;
    const tile = puzzle.tiles[index];
    if (tile.fixed) return;

    audioManager.playTileRotate();
    const nextRotations = [...rotations];
    nextRotations[index] = (nextRotations[index] + 1) % 4;
    setRotations(nextRotations);
    setMoves((m) => m + 1);

    // Check immediate win with nextRotations
    const size = puzzle.gridSize;
    const grid = puzzle.tiles.map((t, i) => ({
      ...t,
      rot: nextRotations[i],
      conn: getConnectors(t.tileId, nextRotations[i]),
    }));
    const centerIdx = grid.findIndex((t) => t.row === 1 && t.col === 1);
    const vis = new Set<number>([centerIdx]);
    const q = [centerIdx];
    while (q.length > 0) {
      const c = grid[q.shift()!];
      for (const d of DIRS) {
        if (!c.conn[d.idx]) continue;
        const nr = c.row + d.dr;
        const nc = c.col + d.dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const nIdx = nr * size + nc;
        if (grid[nIdx].conn[d.opp] && !vis.has(nIdx)) {
          vis.add(nIdx);
          q.push(nIdx);
        }
      }
    }
    let valid = vis.size === grid.length;
    if (valid) {
      for (const t of grid) {
        for (const d of DIRS) {
          if (!t.conn[d.idx]) continue;
          const nr = t.row + d.dr;
          const nc = t.col + d.dc;
          if (nr < 0 || nr >= size || nc < 0 || nc >= size || !grid[nr * size + nc].conn[d.opp]) {
            valid = false;
            break;
          }
        }
        if (!valid) break;
      }
    }
    if (valid) {
      setSolved(true);
      audioManager.playRestorationComplete();
    } else if (vis.size > evaluation.connectedSet.size) {
      audioManager.playTileConnect();
    }
  };

  const handleReset = () => {
    if (solved) return;
    setRotations(puzzle.tiles.map((t) => t.initialRotation));
    setMoves(0);
  };

  return (
    <div className="no-scrollbar flex h-full flex-col justify-between gap-3 overflow-y-auto bg-gradient-to-b from-[#13211e] via-[#13100d] to-[#0f0c09] p-4 sm:p-5 text-[#f4ede2]">
      <div>
        <p className="text-xs font-semibold text-[#38d9c0]">
          Khôi Phục Long Mạch · {puzzle.locationName}
        </p>
        <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#faf0dc]">
          Nối Mạch Linh Khí
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#cbbda6]">
          Chạm vào các ô đá để xoay 90°. Dẫn toàn bộ mạch ngọc nối liền về tâm Trống Đồng không để hở đầu nối.
        </p>
      </div>

      {/* 3x3 Puzzle Board */}
      <div className="my-auto flex flex-col items-center">
        <div className="game-panel grid grid-cols-3 gap-2 sm:gap-2.5 rounded-2xl p-3 sm:p-3.5">
          {puzzle.tiles.map((tile, idx) => {
            const isConnected = evaluation.connectedSet.has(idx);
            const rot = rotations[idx];
            const baseConn = BASE_CONNECTORS[tile.tileId];
            return (
              <button
                key={`${tile.row}-${tile.col}`}
                type="button"
                onClick={() => handleRotate(idx)}
                disabled={tile.fixed || solved}
                aria-label={`Ô ${tile.row + 1}-${tile.col + 1}`}
                className={`relative flex h-[min(22vw,88px)] w-[min(22vw,88px)] items-center justify-center rounded-xl border transition-colors ${
                  tile.fixed
                    ? 'border-[#d4a24c] bg-[#2a2013] cursor-default'
                    : isConnected
                    ? 'border-[#38d9c0]/60 bg-[#142623] hover:border-[#38d9c0] cursor-pointer'
                    : 'border-[#3e3326] bg-[#241d16] hover:border-[#d4a24c]/70 cursor-pointer'
                }`}
              >
                <svg
                  viewBox="0 0 100 100"
                  className="h-[82%] w-[82%] transition-transform duration-150 ease-out"
                  style={{ transform: `rotate(${rot * 90}deg)` }}
                >
                  {/* Pipe arms in base orientation (0 deg) */}
                  {baseConn[0] && (
                    <line
                      x1="50"
                      y1="50"
                      x2="50"
                      y2="0"
                      stroke={isConnected ? '#38d9c0' : '#9c8e7a'}
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                  )}
                  {baseConn[1] && (
                    <line
                      x1="50"
                      y1="50"
                      x2="100"
                      y2="50"
                      stroke={isConnected ? '#38d9c0' : '#9c8e7a'}
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                  )}
                  {baseConn[2] && (
                    <line
                      x1="50"
                      y1="50"
                      x2="50"
                      y2="100"
                      stroke={isConnected ? '#38d9c0' : '#9c8e7a'}
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                  )}
                  {baseConn[3] && (
                    <line
                      x1="50"
                      y1="50"
                      x2="0"
                      y2="50"
                      stroke={isConnected ? '#38d9c0' : '#9c8e7a'}
                      strokeWidth="12"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Center Node */}
                  {tile.tileId === 'TILE_06' ? (
                    <>
                      <circle cx="50" cy="50" r="22" fill="#2b2115" stroke="#d4a24c" strokeWidth="5" />
                      <circle cx="50" cy="50" r="9" fill="#d4a24c" />
                    </>
                  ) : tile.tileId === 'TILE_01' ? (
                    <circle
                      cx="50"
                      cy="50"
                      r="14"
                      fill={isConnected ? '#38d9c0' : '#d4a24c'}
                    />
                  ) : (
                    <circle
                      cx="50"
                      cy="50"
                      r="9"
                      fill={isConnected ? '#38d9c0' : '#9c8e7a'}
                    />
                  )}
                </svg>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center gap-4 text-xs text-[#cbbda6] tabular-nums">
          <span>Số lượt xoay: {moves}</span>
          <span>·</span>
          <span>
            Đã nối: {evaluation.connectedSet.size} / {puzzle.tiles.length} ô
          </span>
        </div>

        {solved && (
          <div className="mt-4 w-full rounded-xl border border-[#38d9c0]/45 bg-[#122623] p-4 text-center">
            <div className="flex items-center justify-center gap-2 text-[#38d9c0] font-semibold">
              <DuoIcon name="long-mach" className="h-5 w-5" />
              <span>Long Mạch Đã Thông!</span>
            </div>
            <p className="mt-1 text-xs text-[#d6f5ef]">
              {alreadyRestored
                ? 'Địa điểm này đã được khôi phục trước đó.'
                : `Nhận +${puzzle.firstRewardCoins} Linh Đồng & mở khóa lợi thế: ${puzzle.bossBuffDescription}`}
            </p>
            <button
              type="button"
              onClick={() => onComplete(alreadyRestored ? 0 : puzzle.firstRewardCoins)}
              className="game-btn-jade mt-3 w-full min-h-[48px] rounded-xl px-4 py-2.5 text-sm font-extrabold cursor-pointer"
            >
              Hoàn tất & Lưu Checkpoint
            </button>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      {!solved && (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="game-btn-wood flex-1 min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-bold text-[#f4ede2] flex items-center justify-center gap-2 cursor-pointer"
          >
            <DuoIcon name="dat-lai" className="h-4 w-4" />
            Đặt lại
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="game-btn-wood flex-1 min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-semibold text-[#cbbda6] flex items-center justify-center gap-2 cursor-pointer"
          >
            <DuoIcon name="bo-qua" className="h-4 w-4" />
            Bỏ qua
          </button>
        </div>
      )}
    </div>
  );
}
