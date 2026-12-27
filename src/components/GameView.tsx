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
  Wifi,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { DownstreamEngine } from '../game/engine';
import { WORLD_H, WORLD_W } from '../game/levels';
import type { P2PMeshManager } from '../game/p2p';
import {
  DIFFICULTY_META,
  TOOL_META,
  TOOL_ORDER,
  type BiomeId,
  type DifficultyMode,
  type GameMode,
  type HudSnapshot,
  type LevelDef,
  type LobbyPlayerDoc,
  type MatchMode,
  type PeerLinkInfo,
  type PlayerCommand,
  type RemoteCursor,
  type TeamHostSyncState,
  type ToolId,
  type VersusPlayerStat,
} from '../game/types';
import { ToolIcon } from './ToolIcon';

export interface MultiplayerGameSession {
  roomCode: string;
  matchMode: MatchMode;
  isHost: boolean;
  myUid: string;
  myName: string;
  myColor: string;
  players: LobbyPlayerDoc[];
  peerInfos: Record<string, PeerLinkInfo>;
  versusStats: Record<string, VersusPlayerStat>;
  remoteCursors: RemoteCursor[];
  incomingCmdQueueRef: React.MutableRefObject<Array<{ cmd: PlayerCommand; color: string }>>;
  incomingBuyQueueRef: React.MutableRefObject<Array<{ tool: ToolId; qty: number; buyerName: string }>>;
  incomingHostSyncRef: React.MutableRefObject<TeamHostSyncState | null>;
  incomingStartRushRef: React.MutableRefObject<boolean>;
  mesh: P2PMeshManager | null;
  onReturnToLobby: () => void;
  onHostNextRound: (roundId: number) => void;
}

interface GameViewProps {
  level: LevelDef;
  mode: GameMode;
  difficulty: DifficultyMode;
  loadoutTools: ToolId[];
  reserveTools?: Partial<Record<ToolId, number>>;
  onConsumeReserve?: () => void;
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
  multiplayerSession?: MultiplayerGameSession | null;
}

const BIOME_BACKDROP: Record<BiomeId, string> = {
  tropical: 'bg-gradient-to-b from-[#0b6a88] via-[#074256] to-[#03242e]',
  canyon: 'bg-gradient-to-b from-[#5d3726] via-[#273842] to-[#062430]',
  arctic: 'bg-gradient-to-b from-[#0f2948] via-[#0b3e5e] to-[#041d30]',
  volcano: 'bg-gradient-to-b from-[#9a5b25] via-[#2c6b78] to-[#08303b]',
  jungle: 'bg-gradient-to-b from-[#0a5448] via-[#073a3b] to-[#031f26]',
  coral: 'bg-gradient-to-b from-[#0c5ea8] via-[#08467a] to-[#042340]',
  sakura: 'bg-gradient-to-b from-[#c97ea1] via-[#4a7c9b] to-[#0b3a4a]',
  aurora: 'bg-gradient-to-b from-[#1e4d6b] via-[#135b6b] to-[#062b38]',
  meadow: 'bg-gradient-to-b from-[#3f8fbf] via-[#267c72] to-[#0a3c3d]',
  pearl: 'bg-gradient-to-b from-[#3d7ea6] via-[#1b5e7a] to-[#062a3d]',
  cenote: 'bg-gradient-to-b from-[#115e59] via-[#0d4a4b] to-[#042428]',
  abyssal_canyon: 'bg-gradient-to-b from-[#1e3a8a] via-[#0f294d] to-[#041226]',
  amber_grotto: 'bg-gradient-to-b from-[#92400e] via-[#514232] to-[#112733]',
  opal_trench: 'bg-gradient-to-b from-[#4c1d95] via-[#1e3a5f] to-[#081b33]',
};

export const GameView: React.FC<GameViewProps> = ({
  level,
  mode,
  difficulty,
  loadoutTools,
  reserveTools,
  onConsumeReserve,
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
  multiplayerSession,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<DownstreamEngine | null>(null);

  const buildZeroToolMap = (): Record<ToolId, number> => ({
    bomb: 0,
    plant: 0,
    harpoon: 0,
    fan: 0,
    freeze: 0,
    vortex: 0,
    net: 0,
    bubble: 0,
    magnet: 0,
    geyser: 0,
    prism: 0,
    sponge: 0,
    lantern: 0,
    bridge: 0,
  });

  const buildInitialCostMap = (): Record<ToolId, number> => ({
    bomb: TOOL_META.bomb.coinCost,
    plant: TOOL_META.plant.coinCost,
    harpoon: TOOL_META.harpoon.coinCost,
    fan: TOOL_META.fan.coinCost,
    freeze: TOOL_META.freeze.coinCost,
    vortex: TOOL_META.vortex.coinCost,
    net: TOOL_META.net.coinCost,
    bubble: TOOL_META.bubble.coinCost,
    magnet: TOOL_META.magnet.coinCost,
    geyser: TOOL_META.geyser.coinCost,
    prism: TOOL_META.prism.coinCost,
    sponge: TOOL_META.sponge.coinCost,
    lantern: TOOL_META.lantern.coinCost,
    bridge: TOOL_META.bridge.coinCost,
  });

  const initialVisibleTools = mode === 'freeplay' ? TOOL_ORDER : loadoutTools;

  const [hud, setHud] = useState<HudSnapshot>({
    levelId: level.id,
    levelName: level.name,
    biome: level.biome,
    mode,
    difficulty,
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
      bubble: mode === 'freeplay' ? 99 : level.tools.bubble ?? 0,
      magnet: mode === 'freeplay' ? 99 : level.tools.magnet ?? 0,
      geyser: mode === 'freeplay' ? 99 : level.tools.geyser ?? 0,
      prism: mode === 'freeplay' ? 99 : level.tools.prism ?? 0,
      sponge: mode === 'freeplay' ? 99 : level.tools.sponge ?? 0,
      lantern: mode === 'freeplay' ? 99 : level.tools.lantern ?? 0,
      bridge: mode === 'freeplay' ? 99 : level.tools.bridge ?? 0,
    },
    toolBuyCounts: buildZeroToolMap(),
    toolCosts: buildInitialCostMap(),
    visibleTools: initialVisibleTools,
    selectedTool:
      initialVisibleTools.find((t) => (mode === 'freeplay' ? true : (level.tools[t] ?? 0) > 0)) ??
      initialVisibleTools[0] ??
      'bomb',
    outcome: 'playing',
    stars: 0,
    hint: level.hint,
    showHint: true,
    previewRemaining: 10,
    rushStarted: false,
    survivalWave,
    waterCount: 0,
  });
  const [paused, setPaused] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [rotateToast, setRotateToast] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(1);
  const [previewPan, setPreviewPan] = useState({ x: 0, y: 0 });
  const previewPointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const previewDragRef = useRef<{
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
    startTime: number;
    movedDist: number;
    multiTouch: boolean;
    pinchStartDist: number;
    pinchStartZoom: number;
  } | null>(null);

  const onRoundCompleteRef = useRef(onRoundComplete);
  onRoundCompleteRef.current = onRoundComplete;
  const onSpendCoinsRef = useRef(onSpendCoins);
  onSpendCoinsRef.current = onSpendCoins;
  const loadoutToolsRef = useRef(loadoutTools);
  loadoutToolsRef.current = loadoutTools;
  const reserveToolsRef = useRef(reserveTools);
  reserveToolsRef.current = reserveTools;
  const onConsumeReserveRef = useRef(onConsumeReserve);
  onConsumeReserveRef.current = onConsumeReserve;

  const mpRef = useRef(multiplayerSession);
  mpRef.current = multiplayerSession;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setPaused(false);
    setHintDismissed(false);

    const mp = mpRef.current;
    const engine = new DownstreamEngine(canvas, {
      onHudUpdate: (snap) => setHud(snap),
      onOutcome: (snap) => {
        setHud(snap);
        onRoundCompleteRef.current(snap);
      },
      onSpendCoin: (amt) => onSpendCoinsRef.current(amt),
      localPlayerId: mp?.myUid,
      localPlayerColor: mp?.myColor,
      onLocalCommand: (cmd) => {
        const s = mpRef.current;
        if (s?.mesh && s.matchMode === 'team') {
          s.mesh.broadcastGame({ type: 'cmd', cmd });
        }
      },
      onLocalBuyTool: (tool, qty) => {
        const s = mpRef.current;
        if (s?.mesh && s.matchMode === 'team') {
          s.mesh.broadcastGame({
            type: 'buy-tool',
            tool,
            qty,
            buyerId: s.myUid,
            buyerName: s.myName,
          });
        }
      },
      onLocalCursor: (x, y, tool, active) => {
        const s = mpRef.current;
        if (s?.mesh && s.matchMode === 'team') {
          s.mesh.broadcastTelemetry({
            type: 'cursor',
            cursor: {
              uid: s.myUid,
              name: s.myName,
              color: s.myColor,
              x,
              y,
              tool,
              active,
            },
          });
        }
      },
      onLocalStartRush: () => {
        const s = mpRef.current;
        if (s?.mesh && s.matchMode === 'team') {
          s.mesh.broadcastGame({
            type: 'start-rush',
            byUid: s.myUid,
          });
        }
      },
    });
    setPreviewZoom(1);
    setPreviewPan({ x: 0, y: 0 });
    engineRef.current = engine;
    const reserve = mode !== 'freeplay' ? reserveToolsRef.current : undefined;
    engine.loadLevel(level, mode, coinsBank, survivalWave, {
      difficulty,
      loadoutTools: loadoutToolsRef.current,
      reserveTools: reserve,
    });
    if (reserve && Object.values(reserve).some((v) => (v ?? 0) > 0)) {
      onConsumeReserveRef.current?.();
    }
    engine.startLoop();

    return () => {
      engine.stopLoop();
      engineRef.current = null;
    };
  }, [level, mode, survivalWave, difficulty]);

  // Drain incoming remote commands & host sync state in Team Co-op
  useEffect(() => {
    if (!multiplayerSession) return;
    const timer = window.setInterval(() => {
      const engine = engineRef.current;
      const mp = mpRef.current;
      if (!engine || !mp) return;

      if (mp.matchMode === 'team') {
        engine.setRemoteCursors(mp.remoteCursors);
        const buyQueue = mp.incomingBuyQueueRef.current;
        while (buyQueue.length > 0) {
          const item = buyQueue.shift();
          if (item) {
            engine.applyRemoteBuyTool(item.tool, item.qty, item.buyerName);
          }
        }
        const queue = mp.incomingCmdQueueRef.current;
        while (queue.length > 0) {
          const item = queue.shift();
          if (item) {
            engine.applyRemoteCommand(item.cmd, item.color);
          }
        }
        if (!mp.isHost && mp.incomingHostSyncRef.current) {
          engine.applyTeamHostSync(mp.incomingHostSyncRef.current);
          mp.incomingHostSyncRef.current = null;
        }
        if (mp.incomingStartRushRef.current) {
          mp.incomingStartRushRef.current = false;
          engine.startRush(true);
        }
      }
    }, 30);
    return () => window.clearInterval(timer);
  }, [Boolean(multiplayerSession)]);

  // Broadcast Team host authoritative state OR Versus live progress every 400ms
  const hudRef = useRef(hud);
  hudRef.current = hud;
  useEffect(() => {
    if (!multiplayerSession?.mesh) return;
    const timer = window.setInterval(() => {
      const mp = mpRef.current;
      const engine = engineRef.current;
      const h = hudRef.current;
      if (!mp?.mesh || !engine) return;

      if (mp.matchMode === 'team' && mp.isHost) {
        mp.mesh.broadcastGame({
          type: 'host-sync',
          state: engine.getTeamSyncState(),
        });
      } else if (mp.matchMode === 'versus') {
        mp.mesh.broadcastTelemetry({
          type: 'stats',
          stat: {
            uid: mp.myUid,
            name: mp.myName,
            color: mp.myColor,
            savedFish: h.savedFish,
            quota: h.quota,
            lostFish: h.lostFish,
            score: h.score,
            stars: h.stars,
            outcome: h.outcome,
            pingMs: null,
          },
        });
      }
    }, 400);
    return () => window.clearInterval(timer);
  }, [Boolean(multiplayerSession?.mesh), multiplayerSession?.matchMode, multiplayerSession?.isHost]);

  useEffect(() => {
    engineRef.current?.setCoinsBank(coinsBank);
  }, [coinsBank]);

  const handleRestart = useCallback(() => {
    setPaused(false);
    setHintDismissed(false);
    setPreviewZoom(1);
    setPreviewPan({ x: 0, y: 0 });
    previewPointersRef.current.clear();
    previewDragRef.current = null;
    engineRef.current?.loadLevel(level, mode, coinsBank, survivalWave, {
      difficulty,
      loadoutTools: loadoutToolsRef.current,
    });
  }, [level, mode, coinsBank, survivalWave, difficulty]);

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

  // Reset pan/zoom immediately when Bubble Rush begins so tool targeting matches canvas 1:1
  useEffect(() => {
    if (hud.rushStarted) {
      setPreviewZoom(1);
      setPreviewPan({ x: 0, y: 0 });
      previewPointersRef.current.clear();
      previewDragRef.current = null;
    }
  }, [hud.rushStarted]);

  // Desktop keyboard shortcuts (1-9, 0, -, =, [, ] for tools, Space/Enter start rush, Space pause, F speed, R restart, M mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!hudRef.current.rushStarted && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        engineRef.current?.startRush(false);
        return;
      }
      const list = hudRef.current.visibleTools;
      if (e.key >= '1' && e.key <= '9') {
        const tool = list[Number(e.key) - 1];
        if (tool) engineRef.current?.setSelectedTool(tool);
      } else if (e.key === '0') {
        const tool = list[9];
        if (tool) engineRef.current?.setSelectedTool(tool);
      } else if (e.key === '-') {
        const tool = list[10];
        if (tool) engineRef.current?.setSelectedTool(tool);
      } else if (e.key === '=') {
        const tool = list[11];
        if (tool) engineRef.current?.setSelectedTool(tool);
      } else if (e.key === '[') {
        const tool = list[12];
        if (tool) engineRef.current?.setSelectedTool(tool);
      } else if (e.key === ']') {
        const tool = list[13];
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

  const clampPan = (nx: number, ny: number, z: number, rect: DOMRect) => {
    const maxX = Math.max(72, ((z - 1) * rect.width) / 2 + (z === 1 ? 64 : 24));
    const maxY = Math.max(54, ((z - 1) * rect.height) / 2 + (z === 1 ? 48 : 24));
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!hud.rushStarted && hud.outcome === 'playing' && !paused) {
      previewPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const pts = Array.from(previewPointersRef.current.values());
      if (pts.length >= 2) {
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        previewDragRef.current = {
          startX: e.clientX,
          startY: e.clientY,
          startPanX: previewPan.x,
          startPanY: previewPan.y,
          startTime: performance.now(),
          movedDist: 999,
          multiTouch: true,
          pinchStartDist: dist,
          pinchStartZoom: previewZoom,
        };
      } else {
        previewDragRef.current = {
          startX: e.clientX,
          startY: e.clientY,
          startPanX: previewPan.x,
          startPanY: previewPan.y,
          startTime: performance.now(),
          movedDist: 0,
          multiTouch: false,
          pinchStartDist: 1,
          pinchStartZoom: previewZoom,
        };
      }
      return;
    }
    const { wx, wy, isTouch } = toWorldCoords(e);
    engineRef.current?.onPointerDown(wx, wy, isTouch);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!hud.rushStarted && hud.outcome === 'playing' && !paused) {
      if (!previewPointersRef.current.has(e.pointerId)) return;
      previewPointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const drag = previewDragRef.current;
      if (!drag) return;
      const pts = Array.from(previewPointersRef.current.values());
      if (pts.length >= 2) {
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
        const nextZoom = Math.max(1, Math.min(2.0, drag.pinchStartZoom * (dist / drag.pinchStartDist)));
        drag.multiTouch = true;
        drag.movedDist = 999;
        setPreviewZoom(nextZoom);
        return;
      }
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      drag.movedDist = Math.max(drag.movedDist, Math.hypot(dx, dy));
      if (drag.movedDist > 4) {
        const rect = e.currentTarget.parentElement?.getBoundingClientRect() ?? e.currentTarget.getBoundingClientRect();
        setPreviewPan(clampPan(drag.startPanX + dx, drag.startPanY + dy, previewZoom, rect));
      }
      return;
    }
    const { wx, wy } = toWorldCoords(e);
    engineRef.current?.onPointerMove(wx, wy);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!hud.rushStarted && hud.outcome === 'playing' && !paused) {
      previewPointersRef.current.delete(e.pointerId);
      const drag = previewDragRef.current;
      const remaining = previewPointersRef.current.size;
      if (remaining === 0) {
        previewDragRef.current = null;
        if (drag && !drag.multiTouch && drag.movedDist <= 10 && performance.now() - drag.startTime < 650) {
          engineRef.current?.startRush(false);
          return;
        }
        if (previewZoom <= 1.02) {
          setPreviewPan({ x: 0, y: 0 });
        }
      }
      return;
    }
    const { wx, wy } = toWorldCoords(e);
    engineRef.current?.onPointerUp(wx, wy);
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    previewPointersRef.current.delete(e.pointerId);
    if (previewPointersRef.current.size === 0) {
      previewDragRef.current = null;
      if (previewZoom <= 1.02) setPreviewPan({ x: 0, y: 0 });
    }
    engineRef.current?.onPointerCancel();
  };

  const handleTogglePreviewZoom = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreviewZoom((z) => {
      const next = z > 1.1 ? 1 : 1.45;
      if (next === 1) setPreviewPan({ x: 0, y: 0 });
      return next;
    });
  };

  const visibleTools: ToolId[] = hud.visibleTools?.length
    ? hud.visibleTools
    : mode === 'freeplay'
      ? TOOL_ORDER
      : loadoutTools;

  const progressPct = Math.min(100, Math.round((hud.savedFish / Math.max(1, hud.quota)) * 100));
  const quotaMet = hud.savedFish >= hud.quota;

  return (
    <div
      ref={rootRef}
      className={`app-viewport text-white ${BIOME_BACKDROP[level.biome]}`}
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
                {hud.difficulty !== 'normal' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span
                      className="font-bold uppercase tracking-wide"
                      style={{ color: DIFFICULTY_META[hud.difficulty].accent }}
                    >
                      {DIFFICULTY_META[hud.difficulty].label}
                    </span>
                  </>
                )}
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
            {multiplayerSession && (() => {
              const list = Object.values(multiplayerSession.peerInfos);
              const directCount = list.filter((p) => p.state === 'direct').length;
              const pings = list.map((p) => p.pingMs).filter((v): v is number => v !== null);
              const avgPing = pings.length > 0 ? Math.round(pings.reduce((a, b) => a + b, 0) / pings.length) : null;
              return (
                <div
                  title={`Room ${multiplayerSession.roomCode} (${multiplayerSession.matchMode})`}
                  className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono-num font-bold text-emerald-300"
                >
                  <Wifi className="w-3 h-3" />
                  <span>
                    {directCount}/{Math.max(1, list.length)}
                    {avgPing !== null ? ` · ${avgPing}ms` : ''}
                  </span>
                </div>
              );
            })()}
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
              onPointerCancel={handlePointerCancel}
              style={
                !hud.rushStarted
                  ? {
                      transform: `translate3d(${previewPan.x}px, ${previewPan.y}px, 0) scale(${previewZoom})`,
                      transition: previewPointersRef.current.size > 0 ? 'none' : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }
                  : undefined
              }
              className={`touch-canvas block max-w-full max-h-full w-auto h-auto aspect-[1000/620] sm:rounded-xl md:rounded-2xl shadow-2xl border-y sm:border border-cyan-300/20 bg-[#06313a] will-change-transform ${
                !hud.rushStarted ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
              }`}
            />

            {/* 10-Second Map Planning Preview Banner (swipe/pinch safely without triggering start!) */}
            {!hud.rushStarted && hud.outcome === 'playing' && !paused && (
              <div className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 max-w-[94%]">
                <div className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#041f27]/88 backdrop-blur-md border border-cyan-300/35 shadow-xl">
                  <span className="min-w-[26px] h-[26px] rounded-full bg-gradient-to-b from-orange-400 to-orange-500 text-white font-mono-num font-extrabold text-xs inline-flex items-center justify-center shadow">
                    {Math.max(1, Math.ceil(hud.previewRemaining))}
                  </span>
                  <div className="text-left leading-tight">
                    <div className="text-[11px] sm:text-xs font-display font-bold text-white whitespace-nowrap">
                      Tap to Start Bubble Rush
                    </div>
                    <div className="text-[9px] sm:text-[10px] text-cyan-200/80 whitespace-nowrap">
                      Swipe or pinch to inspect map
                    </div>
                  </div>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onPointerUp={(e) => e.stopPropagation()}
                    onClick={handleTogglePreviewZoom}
                    aria-label={previewZoom > 1.1 ? 'Reset zoom' : 'Zoom in to inspect map'}
                    className="min-h-[28px] min-w-[28px] px-1.5 rounded-full bg-white/12 hover:bg-white/22 text-cyan-100 text-[10px] font-bold inline-flex items-center justify-center gap-0.5 transition cursor-pointer"
                  >
                    {previewZoom > 1.1 ? (
                      <ZoomOut className="w-3.5 h-3.5" />
                    ) : (
                      <ZoomIn className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Tap-to-dismiss quiet hint strip (shows once Bubble Rush begins) */}
            {hud.rushStarted && hud.showHint && !hintDismissed && hud.outcome === 'playing' && !paused && (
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

            {/* Live Versus Race Leaderboard Strip */}
            {multiplayerSession && multiplayerSession.matchMode === 'versus' && (() => {
              const rows: VersusPlayerStat[] = multiplayerSession.players
                .map((p) => {
                  if (p.uid === multiplayerSession.myUid) {
                    return {
                      uid: p.uid,
                      name: p.name,
                      color: p.color,
                      savedFish: hud.savedFish,
                      quota: hud.quota,
                      lostFish: hud.lostFish,
                      score: hud.score,
                      stars: hud.stars,
                      outcome: hud.outcome,
                      pingMs: null,
                    };
                  }
                  return (
                    multiplayerSession.versusStats[p.uid] ?? {
                      uid: p.uid,
                      name: p.name,
                      color: p.color,
                      savedFish: p.savedFish,
                      quota: hud.quota,
                      lostFish: 0,
                      score: p.score,
                      stars: 0,
                      outcome: p.outcome,
                      pingMs: multiplayerSession.peerInfos[p.uid]?.pingMs ?? null,
                    }
                  );
                })
                .sort((a, b) => {
                  if (a.outcome === 'won' && b.outcome !== 'won') return -1;
                  if (b.outcome === 'won' && a.outcome !== 'won') return 1;
                  if (b.savedFish !== a.savedFish) return b.savedFish - a.savedFish;
                  return b.score - a.score;
                });

              return (
                <div className="pointer-events-none absolute top-1.5 left-1.5 flex flex-col gap-1 z-10 max-w-[155px] sm:max-w-[185px]">
                  {rows.map((r, i) => {
                    const pct = Math.min(100, Math.round((r.savedFish / Math.max(1, r.quota)) * 100));
                    return (
                      <div
                        key={r.uid}
                        className="rounded-lg bg-[#041f27]/82 backdrop-blur-sm border border-white/15 px-2 py-1 text-[10px]"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1 min-w-0 font-bold text-white">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: r.color }}
                            />
                            <span className="truncate">{i + 1}. {r.name}</span>
                          </span>
                          <span className="font-mono-num font-bold text-cyan-200 shrink-0">
                            {r.savedFish}/{r.quota}
                          </span>
                        </div>
                        <div className="mt-0.5 h-1 rounded-full bg-white/12 overflow-hidden">
                          <div
                            className="h-full transition-all duration-150"
                            style={{ width: `${pct}%`, backgroundColor: r.color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}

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
            {visibleTools.map((toolId, idx) => {
              const meta = TOOL_META[toolId];
              const count = hud.tools[toolId] ?? 0;
              const selected = hud.selectedTool === toolId;
              const empty = mode !== 'freeplay' && count <= 0;
              const refillCost = hud.toolCosts?.[toolId] ?? meta.coinCost;
              const canAfford = hud.totalCoins >= refillCost;
              const slotKey =
                idx < 9 ? String(idx + 1) : idx === 9 ? '0' : idx === 10 ? '-' : idx === 11 ? '=' : idx === 12 ? '[' : ']';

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
                  title={
                    empty
                      ? `Buy +1 ${meta.name} for ${refillCost} coins (price rises per refill)`
                      : `${meta.name} (${slotKey}) — ${meta.shortDesc}`
                  }
                  className={`relative flex flex-col items-center justify-center min-w-[46px] sm:min-w-[60px] min-h-[42px] sm:min-h-[46px] px-1.5 py-1 rounded-xl transition cursor-pointer shrink-0 active:scale-95 ${
                    selected
                      ? 'bg-cyan-400 text-[#04242b] shadow-lg shadow-cyan-500/25'
                      : empty
                        ? canAfford
                          ? 'bg-amber-500/15 text-amber-100 border border-amber-300/60 hover:bg-amber-500/25'
                          : 'bg-white/5 text-white/40 border border-dashed border-white/20 hover:bg-white/10'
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
                        ? canAfford
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-800 text-white/60'
                        : selected
                          ? 'bg-[#04242b] text-cyan-300'
                          : 'bg-slate-900/90 text-white'
                    }`}
                  >
                    {mode === 'freeplay' ? '∞' : empty ? `+${refillCost}` : count}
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

            {/* Versus Race Podium Standings */}
            {multiplayerSession && multiplayerSession.matchMode === 'versus' && (
              <div className="mt-2.5 flex flex-col gap-1 text-left">
                {multiplayerSession.players
                  .map((p) =>
                    p.uid === multiplayerSession.myUid
                      ? { uid: p.uid, name: p.name, color: p.color, savedFish: hud.savedFish, score: hud.score }
                      : {
                          uid: p.uid,
                          name: p.name,
                          color: p.color,
                          savedFish: multiplayerSession.versusStats[p.uid]?.savedFish ?? p.savedFish,
                          score: multiplayerSession.versusStats[p.uid]?.score ?? p.score,
                        }
                  )
                  .sort((a, b) => (b.savedFish !== a.savedFish ? b.savedFish - a.savedFish : b.score - a.score))
                  .map((row, idx) => (
                    <div
                      key={row.uid}
                      className="rounded-lg bg-white/8 px-2.5 py-1 flex items-center justify-between text-[11px]"
                    >
                      <span className="inline-flex items-center gap-1.5 font-bold truncate">
                        <span className="font-mono-num text-amber-300">#{idx + 1}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: row.color }}
                        />
                        <span className="truncate">{row.name}</span>
                      </span>
                      <span className="font-mono-num font-bold text-cyan-200 shrink-0">
                        {row.savedFish} · {row.score.toLocaleString()}
                      </span>
                    </div>
                  ))}
              </div>
            )}

            <div className="mt-3.5 flex flex-col gap-2">
              {multiplayerSession ? (
                <>
                  {multiplayerSession.isHost && hasNextRound && (
                    <button
                      onClick={() => multiplayerSession.onHostNextRound(hud.levelId + 1)}
                      className="min-h-[44px] rounded-xl bg-orange-500 text-white font-display font-bold text-sm hover:bg-orange-400 shadow-lg transition cursor-pointer"
                    >
                      Next Round (All Players)
                    </button>
                  )}
                  <button
                    onClick={multiplayerSession.onReturnToLobby}
                    className="min-h-[40px] rounded-xl bg-cyan-400 text-[#052930] font-bold text-sm hover:bg-cyan-300 transition cursor-pointer"
                  >
                    Back to Lobby
                  </button>
                </>
              ) : (
                <>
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
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
