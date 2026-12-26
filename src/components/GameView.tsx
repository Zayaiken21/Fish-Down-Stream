import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CloudRain,
  Coins,
  FastForward,
  Fish,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DownstreamEngine } from '../game/engine';
import { WORLD_H, WORLD_W } from '../game/levels';
import {
  TOOL_META,
  TOOL_ORDER,
  type BiomeId,
  type GameMode,
  type HudSnapshot,
  type LevelDef,
  type ToolId,
} from '../game/types';
import { ToolIcon } from './ToolIcon';

interface GameViewProps {
  level: LevelDef;
  mode: GameMode;
  survivalWave: number;
  coinsBank: number;
  muted: boolean;
  onToggleMute: () => void;
  onBackToMenu: () => void;
  onNextRound: () => void;
  onRestartSurvival: () => void;
  onRoundComplete: (snapshot: HudSnapshot) => void;
  onSpendCoins: (amount: number) => boolean;
  hasNextRound: boolean;
}

const BIOME_BACKDROP: Record<BiomeId, string> = {
  tropical: 'bg-gradient-to-b from-[#0b6a88] via-[#074256] to-[#03242e]',
  canyon: 'bg-gradient-to-b from-[#5d3726] via-[#273842] to-[#062430]',
  arctic: 'bg-gradient-to-b from-[#0f2948] via-[#0b3e5e] to-[#041d30]',
};

export const GameView: React.FC<GameViewProps> = ({
  level,
  mode,
  survivalWave,
  coinsBank,
  muted,
  onToggleMute,
  onBackToMenu,
  onNextRound,
  onRestartSurvival,
  onRoundComplete,
  onSpendCoins,
  hasNextRound,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<DownstreamEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>({
    levelId: level.id,
    levelName: level.name,
    biome: level.biome,
    mode,
    totalFish: level.totalFish,
    spawnedFish: 0,
    aliveFish: 0,
    savedFish: 0,
    lostFish: 0,
    quota: level.quota,
    coinsEarned: 0,
    totalCoins: coinsBank,
    score: 0,
    combo: 0,
    elapsed: 0,
    speed: 1,
    tools: {
      bomb: mode === 'freeplay' ? 99 : level.tools.bomb ?? 0,
      plant: mode === 'freeplay' ? 99 : level.tools.plant ?? 0,
      harpoon: mode === 'freeplay' ? 99 : level.tools.harpoon ?? 0,
      fan: mode === 'freeplay' ? 99 : level.tools.fan ?? 0,
      freeze: mode === 'freeplay' ? 99 : level.tools.freeze ?? 0,
      vortex: mode === 'freeplay' ? 99 : level.tools.vortex ?? 0,
      net: mode === 'freeplay' ? 99 : level.tools.net ?? 0,
    },
    selectedTool:
      TOOL_ORDER.find((t) => (mode === 'freeplay' ? true : (level.tools[t] ?? 0) > 0)) ?? 'bomb',
    outcome: 'playing',
    stars: 0,
    hint: level.hint,
    showHint: true,
    survivalWave,
    waterCount: 0,
  });
  const [paused, setPaused] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [rotateToast, setRotateToast] = useState(false);

  const onRoundCompleteRef = useRef(onRoundComplete);
  onRoundCompleteRef.current = onRoundComplete;
  const onSpendCoinsRef = useRef(onSpendCoins);
  onSpendCoinsRef.current = onSpendCoins;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setPaused(false);
    setHintDismissed(false);

    const engine = new DownstreamEngine(canvas, {
      onHudUpdate: (snap) => setHud(snap),
      onOutcome: (snap) => {
        setHud(snap);
        onRoundCompleteRef.current(snap);
      },
      onSpendCoin: (amt) => onSpendCoinsRef.current(amt),
    });
    engineRef.current = engine;
    engine.loadLevel(level, mode, coinsBank, survivalWave);
    engine.startLoop();

    return () => {
      engine.stopLoop();
      engineRef.current = null;
    };
  }, [level, mode, survivalWave]);

  useEffect(() => {
    engineRef.current?.setCoinsBank(coinsBank);
  }, [coinsBank]);

  const handleRestart = useCallback(() => {
    setPaused(false);
    setHintDismissed(false);
    engineRef.current?.loadLevel(level, mode, coinsBank, survivalWave);
  }, [level, mode, coinsBank, survivalWave]);

  const handleTogglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      engineRef.current?.setPaused(next);
      return next;
    });
  }, []);

  const handleRotateSideways = useCallback(async () => {
    try {
      const el = rootRef.current;
      if (el && !document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
      }
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
        return;
      }
    } catch {
      // Fallback toast for browsers (like iOS Safari) that require manual rotation
    }
    setRotateToast(true);
    setTimeout(() => setRotateToast(false), 2200);
  }, []);

  // Desktop keyboard shortcuts (1-7 tools, Space pause, F fast-forward, R restart, M mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= '1' && e.key <= '7') {
        const tool = TOOL_ORDER[Number(e.key) - 1];
        if (tool) engineRef.current?.setSelectedTool(tool);
      } else if (e.key === ' ') {
        e.preventDefault();
        handleTogglePause();
      } else if (e.key.toLowerCase() === 'f') {
        engineRef.current?.toggleSpeed();
      } else if (e.key.toLowerCase() === 'r') {
        handleRestart();
      } else if (e.key.toLowerCase() === 'm') {
        onToggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRestart, handleTogglePause, onToggleMute]);

  const toWorldCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * WORLD_W;
    const y = ((e.clientY - rect.top) / rect.height) * WORLD_H;
    const isTouch = e.pointerType === 'touch';
    const meta = TOOL_META[hud.selectedTool];
    const yOffset = isTouch && !meta.draggable ? -18 : 0;
    return {
      wx: Math.max(0, Math.min(WORLD_W, x)),
      wy: Math.max(0, Math.min(WORLD_H, y + yOffset)),
      isTouch,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const { wx, wy, isTouch } = toWorldCoords(e);
    engineRef.current?.onPointerDown(wx, wy, isTouch);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { wx, wy } = toWorldCoords(e);
    engineRef.current?.onPointerMove(wx, wy);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { wx, wy } = toWorldCoords(e);
    engineRef.current?.onPointerUp(wx, wy);
  };

  const visibleTools: ToolId[] =
    mode === 'freeplay'
      ? TOOL_ORDER
      : TOOL_ORDER.filter((t) => (level.tools[t] ?? 0) > 0 || hud.tools[t] > 0);

  const progressPct = Math.min(100, Math.round((hud.savedFish / Math.max(1, hud.quota)) * 100));
  const quotaMet = hud.savedFish >= hud.quota;

  return (
    <div
      ref={rootRef}
      className={`fixed inset-0 h-dvh w-full flex flex-col text-white overflow-hidden select-none ${BIOME_BACKDROP[level.biome]}`}
    >
      {/* Ultra-compact Top HUD — shrinks seamlessly when phone is turned sideways */}
      <header className="pt-safe pl-safe pr-safe shrink-0 z-20 bg-[#041f27]/88 border-b border-cyan-300/18 backdrop-blur-md">
        <div className="game-header-bar flex items-center justify-between gap-1 px-1.5 sm:px-4 h-10 sm:h-11">
          <div className="flex items-center gap-1 sm:gap-2 min-w-0">
            <button
              onClick={onBackToMenu}
              aria-label="Back to Menu"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg hover:bg-white/10 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <div className="min-w-0">
              <div className="font-display font-bold text-xs sm:text-sm leading-tight truncate">
                {mode === 'survival'
                  ? `Wave ${hud.survivalWave}`
                  : `R${String(hud.levelId).padStart(2, '0')} · ${hud.levelName}`}
              </div>
              <div className="hidden md:flex items-center gap-1.5 text-[10px] text-cyan-200/75 whitespace-nowrap">
                <span className="capitalize">{mode}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{hud.score.toLocaleString()} pts</span>
              </div>
            </div>
          </div>

          {/* Central Fish Quota Meter */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded-md ${
                quotaMet ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/8 text-white'
              }`}
            >
              <Fish className={`w-3.5 h-3.5 ${quotaMet ? 'text-emerald-400' : 'text-orange-400'}`} />
              <span className="font-mono-num font-bold text-xs sm:text-sm">
                {hud.savedFish}
                <span className="text-cyan-200/65 font-normal">/{hud.quota}</span>
              </span>
            </div>
            <div className="hidden sm:block w-20 md:w-24 h-2 rounded-full bg-white/12 overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${
                  quotaMet ? 'bg-emerald-400' : 'bg-cyan-400'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="hidden sm:flex items-center gap-1 text-amber-300 font-mono-num text-xs font-bold">
              <Coins className="w-3.5 h-3.5" />
              {hud.totalCoins}
            </div>
          </div>

          {/* Right Quick Actions */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              onClick={handleRotateSideways}
              title="Wide / Sideways View"
              aria-label="Rotate for wide view"
              className="sm:hidden min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg hover:bg-white/10 text-cyan-200 transition cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => engineRef.current?.toggleSpeed()}
              title="Toggle 2× Speed (F)"
              aria-label="Toggle Speed"
              className={`min-h-[34px] px-2 flex items-center justify-center gap-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                hud.speed === 2
                  ? 'bg-cyan-400 text-[#052930]'
                  : 'hover:bg-white/10 text-cyan-100'
              }`}
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>{hud.speed}×</span>
            </button>
            <button
              onClick={handleRestart}
              title="Restart Round (R)"
              aria-label="Restart"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onToggleMute}
              title="Toggle Music & Sound (M)"
              aria-label="Toggle Sound"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-slate-400" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={handleTogglePause}
              title="Pause (Space)"
              aria-label="Pause"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg hover:bg-white/10 transition cursor-pointer"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Play Area + Adaptive Tool Dock (Bottom on Portrait/Desktop, Right Rail on Sideways Phone!) */}
      <div className="game-body">
        <main className="relative flex-1 min-h-0 min-w-0 flex items-center justify-center p-0 sm:p-1.5 md:p-2 overflow-hidden">
          <div className="relative w-full h-full flex items-center justify-center">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => engineRef.current?.onPointerCancel()}
              className="touch-canvas block max-w-full max-h-full w-auto h-auto aspect-[1000/620] sm:rounded-xl md:rounded-2xl shadow-2xl border-y sm:border border-cyan-300/20 cursor-crosshair bg-[#06313a]"
            />

            {/* Tap-to-dismiss quiet hint strip */}
            {hud.showHint && !hintDismissed && hud.outcome === 'playing' && !paused && (
              <button
                type="button"
                onClick={() => setHintDismissed(true)}
                className="absolute top-2 left-1/2 -translate-x-1/2 max-w-[92%] sm:max-w-md px-3 py-1 rounded-lg bg-[#041f26]/82 backdrop-blur-sm border border-cyan-300/25 text-center text-[11px] sm:text-xs font-medium text-cyan-50 shadow-lg cursor-pointer"
              >
                {hud.hint}
              </button>
            )}

            {/* Rotate toast for iOS Safari */}
            {rotateToast && (
              <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-slate-950/90 border border-cyan-300/35 text-[11px] font-semibold text-cyan-100 shadow-xl whitespace-nowrap">
                Turn phone sideways for wide view!
              </div>
            )}

            {/* Quick win celebration badge before modal opens */}
            {quotaMet && hud.outcome === 'playing' && mode !== 'freeplay' && (
              <div className="pointer-events-none absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-emerald-500/90 text-slate-950 font-display font-extrabold text-xs shadow-lg">
                Quota Met!
              </div>
            )}

            {/* Free Play Rain Burst Button */}
            {mode === 'freeplay' && hud.outcome === 'playing' && (
              <button
                onClick={() => engineRef.current?.triggerRainBurst()}
                className="absolute top-2 right-2 inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg bg-sky-500/90 hover:bg-sky-400 text-slate-950 font-bold text-[11px] shadow-lg cursor-pointer transition active:scale-95"
              >
                <CloudRain className="w-3.5 h-3.5" />
                Rain
              </button>
            )}
          </div>
        </main>

        {/* Adaptive Ergonomic Thumb-Zone Tool Dock */}
        <footer className="game-dock pb-safe shrink-0 z-20 bg-[#041f27]/92 border-t border-cyan-300/18 backdrop-blur-md">
          <div className="game-dock-inner">
            {visibleTools.map((toolId) => {
              const meta = TOOL_META[toolId];
              const count = hud.tools[toolId] ?? 0;
              const selected = hud.selectedTool === toolId;
              const empty = mode !== 'freeplay' && count <= 0;

              return (
                <button
                  key={toolId}
                  onClick={() => {
                    if (empty) {
                      engineRef.current?.buyTool(toolId);
                    } else {
                      engineRef.current?.setSelectedTool(toolId);
                    }
                  }}
                  title={`${meta.name} (${meta.hotkey}) — ${meta.shortDesc}`}
                  className={`relative flex flex-col items-center justify-center min-w-[46px] sm:min-w-[60px] min-h-[42px] sm:min-h-[46px] px-1.5 py-1 rounded-xl transition cursor-pointer shrink-0 active:scale-95 ${
                    selected
                      ? 'bg-cyan-400 text-[#04242b] shadow-lg shadow-cyan-500/25'
                      : empty
                        ? 'bg-white/5 text-white/45 border border-dashed border-amber-300/35 hover:bg-white/10'
                        : 'bg-white/8 text-teal-50 hover:bg-white/15'
                  }`}
                >
                  <ToolIcon tool={toolId} className="w-4 h-4" />
                  <span className="text-[9px] sm:text-[10px] font-bold leading-tight mt-0.5 whitespace-nowrap">
                    {meta.name}
                  </span>
                  <span
                    className={`absolute -top-1 -right-1 min-w-[17px] h-4 px-1 rounded-md text-[9px] font-mono-num font-bold flex items-center justify-center ${
                      empty
                        ? 'bg-amber-400 text-slate-950'
                        : selected
                          ? 'bg-[#04242b] text-cyan-300'
                          : 'bg-slate-900/90 text-white'
                    }`}
                  >
                    {mode === 'freeplay' ? '∞' : empty ? `${meta.coinCost}c` : count}
                  </span>
                </button>
              );
            })}
          </div>
        </footer>
      </div>

      {/* Compact Pause Overlay */}
      {paused && hud.outcome === 'playing' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#03191f]/75 backdrop-blur-sm p-3">
          <div className="w-full max-w-[270px] rounded-2xl bg-[#07343e] border border-cyan-300/25 p-5 text-center shadow-2xl">
            <h2 className="font-display text-xl font-bold">Paused</h2>
            <p className="mt-0.5 text-xs text-cyan-100/75">
              Saved {hud.savedFish} of {hud.quota} required fish
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={handleTogglePause}
                className="min-h-[42px] rounded-xl bg-cyan-400 text-[#052930] font-bold text-sm hover:bg-cyan-300 transition cursor-pointer"
              >
                Resume
              </button>
              <button
                onClick={handleRestart}
                className="min-h-[40px] rounded-xl bg-white/10 text-white font-semibold text-sm hover:bg-white/15 transition cursor-pointer"
              >
                Restart Round
              </button>
              <button
                onClick={onToggleMute}
                className="min-h-[38px] rounded-xl bg-white/5 text-cyan-100 text-xs font-medium hover:bg-white/10 transition cursor-pointer"
              >
                Sound: {muted ? 'Muted' : 'On'}
              </button>
              <button
                onClick={onBackToMenu}
                className="min-h-[36px] rounded-xl text-cyan-200/80 text-xs font-medium hover:text-white transition cursor-pointer"
              >
                Back to Rounds
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compact Victory / Next Level Popup (fits both portrait & sideways mobile!) */}
      {hud.outcome !== 'playing' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#03191f]/80 backdrop-blur-sm p-3">
          <div className="w-full max-w-[300px] sm:max-w-xs rounded-2xl bg-[#07343e] border border-cyan-300/35 p-4 sm:p-5 text-center shadow-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-tight">
              {hud.outcome === 'won' ? 'School Saved!' : 'So Close'}
            </h2>
            <p className="mt-0.5 text-xs text-cyan-100/80">
              {mode === 'survival'
                ? `Survival Wave ${hud.survivalWave}`
                : `Round ${String(hud.levelId).padStart(2, '0')} · ${hud.levelName}`}
            </p>

            {/* Stars */}
            <div className="mt-2.5 flex items-center justify-center gap-1.5">
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-7 h-7 sm:w-8 sm:h-8 transition-transform ${
                    n <= hud.stars
                      ? 'text-amber-400 fill-amber-400 scale-105'
                      : 'text-white/20'
                  }`}
                />
              ))}
            </div>

            {/* Clean stat row */}
            <div className="mt-3 grid grid-cols-3 gap-1.5 py-2 border-y border-white/10">
              <div>
                <div className="font-mono-num text-base sm:text-lg font-bold text-cyan-300">
                  {hud.savedFish}/{hud.totalFish}
                </div>
                <div className="text-[10px] text-cyan-100/65">Saved</div>
              </div>
              <div>
                <div className="font-mono-num text-base sm:text-lg font-bold text-amber-300">
                  +{hud.coinsEarned}
                </div>
                <div className="text-[10px] text-cyan-100/65">Coins</div>
              </div>
              <div>
                <div className="font-mono-num text-base sm:text-lg font-bold text-white">
                  {hud.score.toLocaleString()}
                </div>
                <div className="text-[10px] text-cyan-100/65">Score</div>
              </div>
            </div>

            <div className="mt-3.5 flex flex-col gap-2">
              {hud.outcome === 'won' && mode === 'survival' ? (
                <button
                  onClick={onNextRound}
                  className="min-h-[44px] rounded-xl bg-orange-500 text-white font-display font-bold text-sm hover:bg-orange-400 shadow-lg transition cursor-pointer"
                >
                  Next Wave ({hud.survivalWave + 1})
                </button>
              ) : hud.outcome === 'won' && hasNextRound ? (
                <button
                  onClick={onNextRound}
                  className="min-h-[44px] rounded-xl bg-orange-500 text-white font-display font-bold text-sm hover:bg-orange-400 shadow-lg transition cursor-pointer"
                >
                  Next Level
                </button>
              ) : null}
              <button
                onClick={
                  mode === 'survival' && hud.outcome === 'lost' ? onRestartSurvival : handleRestart
                }
                className="min-h-[40px] rounded-xl bg-cyan-400 text-[#052930] font-bold text-sm hover:bg-cyan-300 transition cursor-pointer"
              >
                {hud.outcome === 'won' ? 'Replay Level' : 'Try Again'}
              </button>
              <button
                onClick={onBackToMenu}
                className="min-h-[34px] rounded-xl text-cyan-100/80 text-xs font-medium hover:text-white transition cursor-pointer"
              >
                All Rounds
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
