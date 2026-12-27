import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Flame,
  Lock,
  Play,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import biomeTropicalImg from './assets/images/biome_tropical_sky_1798319770590.jpg';
import biomeCanyonImg from './assets/images/biome_canyon_sky_1798319771499.jpg';
import biomeArcticImg from './assets/images/biome_arctic_sky_1798319771677.jpg';
import biomeVolcanoImg from './assets/images/biome_amber_sky_1798344132686.jpg';
import biomeJungleImg from './assets/images/biome_jungle_sky_1798323754893.jpg';
import biomeCoralImg from './assets/images/biome_coral_sky_1798323755024.jpg';
import biomeSakuraImg from './assets/images/biome_sakura_sky_1798344131210.jpg';
import biomeAuroraImg from './assets/images/biome_aurora_sky_1798344131530.jpg';
import biomeMeadowImg from './assets/images/biome_meadow_sky_1798344131888.jpg';
import biomePearlImg from './assets/images/biome_pearl_sky_1798344132361.jpg';
import biomeCenoteImg from './assets/images/biome_cenote_sky_1798381049048.jpg';
import biomeAbyssalCanyonImg from './assets/images/biome_abyssal_canyon_sky_1798381049951.jpg';
import biomeAmberGrottoImg from './assets/images/biome_amber_grotto_sky_1798381049630.jpg';
import biomeOpalTrenchImg from './assets/images/biome_opal_trench_sky_1798381050254.jpg';
import { GameView, type MultiplayerGameSession } from './components/GameView';
import { ItemStoreModal } from './components/ItemStoreModal';
import { MultiplayerView } from './components/MultiplayerView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TitleBackdropCanvas } from './components/TitleBackdropCanvas';
import { sound } from './game/audio';
import { getOrCreatePlayerId, testConnection } from './game/firebase';
import { createSurvivalLevel, getLevelById, LEVELS } from './game/levels';
import {
  fetchLobbyPlayersOnce,
  fetchPublicLobbiesOnce,
  hostReturnToLobby,
  hostStartLobbyMatch,
  leaveHostedLobby,
  P2PMeshManager,
  subscribeLobby,
  subscribeLobbyPlayers,
  subscribePublicLobbies,
  touchLobbyHeartbeat,
  updateMyLobbyPlayer,
} from './game/p2p';
import { getTotalStars, loadSave, persistSave } from './game/storage';
import {
  BIOME_LOADOUTS,
  DIFFICULTY_META,
  MAX_TOOL_SLOTS,
  SLOT_UNLOCK_COSTS,
  TOOL_META,
  type DifficultyMode,
  type GameMode,
  type GameScreen,
  type HudSnapshot,
  type LevelDef,
  type LobbyDoc,
  type LobbyPlayerDoc,
  type MatchMode,
  type PeerLinkInfo,
  type PlayerCommand,
  type RemoteCursor,
  type SaveData,
  type TeamHostSyncState,
  type ToolId,
  type VersusPlayerStat,
} from './game/types';

export function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('adventure');
  const [activeRoundId, setActiveRoundId] = useState<number>(1);
  const [survivalWave, setSurvivalWave] = useState<number>(1);
  const [levelPack, setLevelPack] = useState<'classic' | 'pro' | 'bloom' | 'caves'>('classic');
  const [storeOpen, setStoreOpen] = useState(false);

  // Instant login-free Global P2P Multiplayer State
  const myUid = useMemo(() => getOrCreatePlayerId(), []);
  const [publicLobbies, setPublicLobbies] = useState<LobbyDoc[]>([]);
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [activeLobby, setActiveLobby] = useState<LobbyDoc | null>(null);
  const [lobbyPlayers, setLobbyPlayers] = useState<LobbyPlayerDoc[]>([]);
  const [peerInfos, setPeerInfos] = useState<Record<string, PeerLinkInfo>>({});
  const [versusStats, setVersusStats] = useState<Record<string, VersusPlayerStat>>({});
  const [remoteCursors, setRemoteCursors] = useState<Record<string, RemoteCursor>>({});
  const [lobbyError, setLobbyError] = useState<string | null>(null);
  const [inMultiplayerMatch, setInMultiplayerMatch] = useState(false);
  const [refreshingLobbies, setRefreshingLobbies] = useState(false);

  const meshRef = useRef<P2PMeshManager | null>(null);
  const incomingCmdQueueRef = useRef<Array<{ cmd: PlayerCommand; color: string }>>([]);
  const incomingBuyQueueRef = useRef<Array<{ tool: ToolId; qty: number; buyerName: string }>>([]);
  const incomingHostSyncRef = useRef<TeamHostSyncState | null>(null);
  const incomingStartRushRef = useRef<boolean>(false);
  const lobbyPlayersRef = useRef<LobbyPlayerDoc[]>([]);
  lobbyPlayersRef.current = lobbyPlayers;
  const coinsRef = useRef<number>(save.coins);
  coinsRef.current = save.coins;

  useEffect(() => {
    sound.setMuted(save.muted);
    persistSave(save);
  }, [save]);

  const totalStars = useMemo(() => getTotalStars(save), [save]);

  const activeLevel: LevelDef = useMemo(() => {
    if (mode === 'survival') return createSurvivalLevel(survivalWave);
    return getLevelById(activeRoundId);
  }, [mode, activeRoundId, survivalWave]);

  const resolvedLoadoutTools: ToolId[] = useMemo(() => {
    const unlocked = save.unlockedTools;
    if (save.autoBiomeLoadout) {
      const biomeOrder = BIOME_LOADOUTS[activeLevel.biome] ?? unlocked;
      const merged = [
        ...biomeOrder.filter((t) => unlocked.includes(t)),
        ...unlocked.filter((t) => !biomeOrder.includes(t)),
      ];
      return merged.slice(0, save.maxSlots);
    }
    const custom = save.equippedTools.filter((t) => unlocked.includes(t));
    if (custom.length > 0) return custom.slice(0, save.maxSlots);
    return unlocked.slice(0, save.maxSlots);
  }, [activeLevel.biome, save.autoBiomeLoadout, save.maxSlots, save.unlockedTools, save.equippedTools]);

  // Unlock & start intense dynamic music on first user gesture
  useEffect(() => {
    const unlockOnce = () => {
      sound.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce);
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  // Switch dynamic soundtrack between ambient lagoon (menus) and intense action (gameplay)
  useEffect(() => {
    if (screen === 'PLAYING') {
      sound.setMusicScene('gameplay', activeLevel.biome);
    } else {
      sound.setMusicScene('menu', 'tropical');
    }
  }, [screen, activeLevel.biome]);

  const handleToggleMute = useCallback(() => {
    sound.unlock();
    setSave((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const handleStartRound = (roundId: number, selectedMode: GameMode) => {
    sound.click();
    setMode(selectedMode);
    setActiveRoundId(roundId);
    setScreen('PLAYING');
  };

  const handleStartSurvival = (wave = 1) => {
    sound.click();
    setMode('survival');
    setSurvivalWave(wave);
    setScreen('PLAYING');
  };

  const handleSpendCoins = useCallback((amount: number): boolean => {
    if (coinsRef.current < amount) return false;
    coinsRef.current -= amount;
    setSave((prev) => ({ ...prev, coins: Math.max(0, prev.coins - amount) }));
    return true;
  }, []);

  const handleSetDifficulty = useCallback((difficulty: DifficultyMode) => {
    sound.click();
    setSave((prev) => ({ ...prev, difficulty }));
  }, []);

  const handleUnlockSlot = useCallback(() => {
    setSave((prev) => {
      const nextSlot = prev.maxSlots + 1;
      const cost = SLOT_UNLOCK_COSTS[nextSlot];
      if (nextSlot > MAX_TOOL_SLOTS || cost === undefined || prev.coins < cost) return prev;
      sound.click();
      return {
        ...prev,
        coins: prev.coins - cost,
        maxSlots: nextSlot,
      };
    });
  }, []);

  const handleUnlockTool = useCallback((toolId: ToolId) => {
    setSave((prev) => {
      if (prev.unlockedTools.includes(toolId)) return prev;
      const cost = TOOL_META[toolId].unlockCost;
      if (prev.coins < cost) return prev;
      sound.click();
      const nextUnlocked = [...prev.unlockedTools, toolId];
      const nextEquipped =
        !prev.autoBiomeLoadout && prev.equippedTools.length < prev.maxSlots
          ? [...prev.equippedTools, toolId]
          : prev.equippedTools;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedTools: nextUnlocked,
        equippedTools: nextEquipped,
      };
    });
  }, []);

  const handleBuyToolPack = useCallback((toolId: ToolId) => {
    setSave((prev) => {
      if (!prev.unlockedTools.includes(toolId)) return prev;
      const meta = TOOL_META[toolId];
      if (prev.coins < meta.packCost) return prev;
      sound.click();
      return {
        ...prev,
        coins: prev.coins - meta.packCost,
        reserveTools: {
          ...prev.reserveTools,
          [toolId]: (prev.reserveTools[toolId] ?? 0) + meta.packQty,
        },
      };
    });
  }, []);

  const handleToggleAutoBiome = useCallback((auto: boolean) => {
    sound.click();
    setSave((prev) => ({ ...prev, autoBiomeLoadout: auto }));
  }, []);

  const handleToggleEquipTool = useCallback((toolId: ToolId) => {
    sound.click();
    setSave((prev) => {
      if (!prev.unlockedTools.includes(toolId)) return prev;
      if (prev.autoBiomeLoadout) {
        return {
          ...prev,
          autoBiomeLoadout: false,
          equippedTools: [toolId, ...prev.equippedTools.filter((t) => t !== toolId)].slice(
            0,
            prev.maxSlots
          ),
        };
      }
      const already = prev.equippedTools.includes(toolId);
      if (already) {
        if (prev.equippedTools.length <= 1) return prev;
        return {
          ...prev,
          equippedTools: prev.equippedTools.filter((t) => t !== toolId),
        };
      }
      if (prev.equippedTools.length >= prev.maxSlots) return prev;
      return {
        ...prev,
        equippedTools: [...prev.equippedTools, toolId],
      };
    });
  }, []);

  const handleConsumeReserve = useCallback(() => {
    setSave((prev) => {
      if (Object.keys(prev.reserveTools).length === 0) return prev;
      return { ...prev, reserveTools: {} };
    });
  }, []);

  const handleRoundComplete = useCallback((snap: HudSnapshot) => {
    setSave((prev) => {
      const coins = prev.coins + snap.coinsEarned;
      if (snap.mode === 'survival') {
        return {
          ...prev,
          coins,
          survivalBestSaved: Math.max(prev.survivalBestSaved, snap.savedFish),
          survivalBestWave: Math.max(prev.survivalBestWave, snap.survivalWave),
        };
      }

      const existing = prev.rounds[snap.levelId] ?? {
        bestSaved: 0,
        stars: 0,
        bestScore: 0,
        unlocked: true,
      };
      const updatedRounds = {
        ...prev.rounds,
        [snap.levelId]: {
          unlocked: true,
          bestSaved: Math.max(existing.bestSaved, snap.savedFish),
          stars: Math.max(existing.stars, snap.stars),
          bestScore: Math.max(existing.bestScore, snap.score),
        },
      };

      if (snap.outcome === 'won' && snap.levelId < LEVELS.length) {
        const nextId = snap.levelId + 1;
        updatedRounds[nextId] = {
          bestSaved: updatedRounds[nextId]?.bestSaved ?? 0,
          stars: updatedRounds[nextId]?.stars ?? 0,
          bestScore: updatedRounds[nextId]?.bestScore ?? 0,
          unlocked: true,
        };
      }

      return {
        ...prev,
        coins,
        rounds: updatedRounds,
      };
    });
  }, []);

  const handleNextRound = () => {
    sound.click();
    if (mode === 'survival') {
      setSurvivalWave((w) => w + 1);
    } else if (activeRoundId < LEVELS.length) {
      setActiveRoundId((id) => id + 1);
    }
  };

  // Startup Firebase connectivity check
  useEffect(() => {
    void testConnection();
  }, []);

  const handleRefreshLobbies = useCallback(async () => {
    setRefreshingLobbies(true);
    try {
      const list = await fetchPublicLobbiesOnce();
      setPublicLobbies(list);
      setLobbyError(null);
    } catch (err) {
      setLobbyError(err instanceof Error ? err.message : 'Could not refresh lobbies.');
    } finally {
      setRefreshingLobbies(false);
    }
  }, []);

  const handleResyncRoom = useCallback(() => {
    if (!activeRoomCode) return;
    void fetchLobbyPlayersOnce(activeRoomCode)
      .then((list) => setLobbyPlayers(list))
      .catch(() => {});
    if (activeLobby?.hostId === myUid) {
      void touchLobbyHeartbeat(activeRoomCode);
    }
    meshRef.current?.reconnectAllPeers();
  }, [activeRoomCode, activeLobby?.hostId, myUid]);

  // Subscribe to global public lobbies + 5s direct server poll & wake-up sync so ALL devices see new hosted games immediately!
  useEffect(() => {
    if (screen !== 'MULTIPLAYER' || activeRoomCode) {
      return;
    }
    let active = true;
    void fetchPublicLobbiesOnce()
      .then((list) => {
        if (active) setPublicLobbies(list);
      })
      .catch(() => {});

    const unsub = subscribePublicLobbies(
      (list) => {
        if (active) setPublicLobbies(list);
      },
      (err) => {
        if (active) setLobbyError(err.message);
      }
    );

    const pollTimer = window.setInterval(() => {
      void fetchPublicLobbiesOnce()
        .then((list) => {
          if (active) setPublicLobbies(list);
        })
        .catch(() => {});
    }, 5000);

    const onWake = () => {
      if (document.visibilityState === 'visible') {
        void fetchPublicLobbiesOnce()
          .then((list) => {
            if (active) setPublicLobbies(list);
          })
          .catch(() => {});
      }
    };
    window.addEventListener('online', onWake);
    document.addEventListener('visibilitychange', onWake);

    return () => {
      active = false;
      unsub();
      window.clearInterval(pollTimer);
      window.removeEventListener('online', onWake);
      document.removeEventListener('visibilitychange', onWake);
    };
  }, [screen, activeRoomCode]);

  // Host keepalive heartbeat: keeps hosted room fresh at the top of the Global Lobby list for every device
  useEffect(() => {
    if (!activeRoomCode || !activeLobby || activeLobby.hostId !== myUid) {
      return;
    }
    void touchLobbyHeartbeat(activeRoomCode);
    const hb = window.setInterval(() => {
      void touchLobbyHeartbeat(activeRoomCode);
    }, 20000);
    return () => window.clearInterval(hb);
  }, [activeRoomCode, activeLobby?.hostId, myUid]);

  // Subscribe to active lobby + players seat list
  useEffect(() => {
    if (!activeRoomCode) {
      setActiveLobby(null);
      setLobbyPlayers([]);
      return;
    }
    const unsubLobby = subscribeLobby(
      activeRoomCode,
      (doc) => {
        if (!doc) {
          // Host closed the room
          setActiveRoomCode(null);
          setInMultiplayerMatch(false);
          setActiveLobby(null);
          setLobbyError('The host closed the lobby.');
          setScreen('MULTIPLAYER');
          return;
        }
        setActiveLobby(doc);
        // Guests auto-launch when Host starts the match
        if (doc.status === 'playing' && doc.hostId !== myUid) {
          setMode('adventure');
          setActiveRoundId(doc.roundId);
          setInMultiplayerMatch(true);
          setScreen('PLAYING');
        } else if (doc.status === 'waiting' && doc.hostId !== myUid && inMultiplayerMatch) {
          setInMultiplayerMatch(false);
          setScreen('MULTIPLAYER');
        }
      },
      (err) => setLobbyError(err.message)
    );

    const unsubPlayers = subscribeLobbyPlayers(
      activeRoomCode,
      (list) => {
        setLobbyPlayers(list);
      },
      (err) => setLobbyError(err.message)
    );

    return () => {
      unsubLobby();
      unsubPlayers();
    };
  }, [myUid, activeRoomCode, inMultiplayerMatch]);

  // Maintain persistent full-mesh WebRTC P2P connections across lobby & match
  useEffect(() => {
    if (!activeRoomCode || !activeLobby) {
      if (meshRef.current) {
        meshRef.current.destroy();
        meshRef.current = null;
      }
      setPeerInfos({});
      setVersusStats({});
      setRemoteCursors({});
      return;
    }

    const isHost = activeLobby.hostId === myUid;
    if (!meshRef.current || meshRef.current.roomCode !== activeRoomCode) {
      meshRef.current?.destroy();
      meshRef.current = new P2PMeshManager(activeRoomCode, myUid, isHost, {
        onPeersChange: (infos) => setPeerInfos(infos),
        onCommand: (cmd) => {
          const sender = lobbyPlayersRef.current.find((p) => p.uid === cmd.playerId);
          incomingCmdQueueRef.current.push({
            cmd,
            color: sender?.color ?? '#38bdf8',
          });
        },
        onBuyTool: (tool, qty, _buyerId, buyerName) => {
          incomingBuyQueueRef.current.push({ tool, qty, buyerName });
        },
        onCursor: (cursor) => {
          setRemoteCursors((prev) => ({ ...prev, [cursor.uid]: cursor }));
        },
        onHostSync: (state) => {
          incomingHostSyncRef.current = state;
        },
        onStartRush: () => {
          incomingStartRushRef.current = true;
        },
        onVersusStat: (stat) => {
          setVersusStats((prev) => ({ ...prev, [stat.uid]: stat }));
        },
        onMatchStart: (roundId, _matchMode) => {
          setVersusStats({});
          incomingCmdQueueRef.current = [];
          incomingBuyQueueRef.current = [];
          incomingHostSyncRef.current = null;
          incomingStartRushRef.current = false;
          setMode('adventure');
          setActiveRoundId(roundId);
          setInMultiplayerMatch(true);
          setScreen('PLAYING');
        },
        onMatchReturnLobby: () => {
          setInMultiplayerMatch(false);
          setScreen('MULTIPLAYER');
        },
      });
    }

    meshRef.current.syncMemberUids(lobbyPlayers.map((p) => p.uid));
  }, [myUid, activeRoomCode, activeLobby?.hostId, lobbyPlayers.map((p) => p.uid).join(',')]);

  // Clean up mesh on unmount
  useEffect(() => {
    return () => {
      meshRef.current?.destroy();
      meshRef.current = null;
    };
  }, []);

  const handleHostLaunchMatch = useCallback(
    (roundId: number, matchMode: MatchMode) => {
      setVersusStats({});
      incomingCmdQueueRef.current = [];
      incomingBuyQueueRef.current = [];
      incomingHostSyncRef.current = null;
      incomingStartRushRef.current = false;
      meshRef.current?.broadcastGame({
        type: 'match-start',
        roundId,
        matchMode,
        ts: Date.now(),
      });
      setMode('adventure');
      setActiveRoundId(roundId);
      setInMultiplayerMatch(true);
      setScreen('PLAYING');
    },
    []
  );

  const handleReturnToLobby = useCallback(() => {
    if (activeLobby && activeLobby.hostId === myUid) {
      meshRef.current?.broadcastGame({ type: 'match-lobby', roundId: activeLobby.roundId });
      void hostReturnToLobby(activeLobby.roomCode, activeLobby.roundId);
    }
    setInMultiplayerMatch(false);
    setScreen('MULTIPLAYER');
  }, [activeLobby, myUid]);

  const handleHostNextRound = useCallback(
    (roundId: number) => {
      if (!activeLobby || activeLobby.hostId !== myUid) return;
      void hostStartLobbyMatch(activeLobby.roomCode, lobbyPlayers, roundId).then(() => {
        handleHostLaunchMatch(roundId, activeLobby.matchMode);
      });
    },
    [activeLobby, myUid, lobbyPlayers, handleHostLaunchMatch]
  );

  const handleLeaveLobby = useCallback(() => {
    meshRef.current?.destroy();
    meshRef.current = null;
    setActiveRoomCode(null);
    setActiveLobby(null);
    setLobbyPlayers([]);
    setInMultiplayerMatch(false);
    setPeerInfos({});
    setVersusStats({});
    setRemoteCursors({});
  }, []);

  const multiplayerSession: MultiplayerGameSession | null = useMemo(() => {
    if (!inMultiplayerMatch || !activeLobby) return null;
    const mySeat = lobbyPlayers.find((p) => p.uid === myUid);
    return {
      roomCode: activeLobby.roomCode,
      matchMode: activeLobby.matchMode,
      isHost: activeLobby.hostId === myUid,
      myUid,
      myName: mySeat?.name ?? 'Player',
      myColor: mySeat?.color ?? '#f97316',
      players: lobbyPlayers,
      peerInfos,
      versusStats,
      remoteCursors: Object.values(remoteCursors),
      incomingCmdQueueRef,
      incomingBuyQueueRef,
      incomingHostSyncRef,
      incomingStartRushRef,
      mesh: meshRef.current,
      onReturnToLobby: handleReturnToLobby,
      onHostNextRound: handleHostNextRound,
    };
  }, [
    inMultiplayerMatch,
    activeLobby,
    myUid,
    lobbyPlayers,
    peerInfos,
    versusStats,
    remoteCursors,
    handleReturnToLobby,
    handleHostNextRound,
  ]);

  const handleRoundCompleteWithMp = useCallback(
    (snap: HudSnapshot) => {
      handleRoundComplete(snap);
      if (inMultiplayerMatch && activeLobby) {
        void updateMyLobbyPlayer(activeLobby.roomCode, {
          savedFish: snap.savedFish,
          score: snap.score,
          outcome: snap.outcome,
        }).catch(() => {});
      }
    },
    [handleRoundComplete, inMultiplayerMatch, activeLobby]
  );

  if (screen === 'PLAYING') {
    return (
      <>
        <GameView
          level={activeLevel}
          mode={mode}
          difficulty={save.difficulty}
          loadoutTools={resolvedLoadoutTools}
          reserveTools={save.reserveTools}
          onConsumeReserve={handleConsumeReserve}
          survivalWave={survivalWave}
          coinsBank={save.coins}
          muted={save.muted}
          onToggleMute={handleToggleMute}
          onBackToMenu={() => {
            if (inMultiplayerMatch) {
              handleReturnToLobby();
            } else {
              setScreen(mode === 'survival' ? 'TITLE_MENU' : 'LEVEL_SELECT');
            }
          }}
          onNextRound={handleNextRound}
          onRestartSurvival={() => handleStartSurvival(1)}
          onRoundComplete={handleRoundCompleteWithMp}
          onSpendCoins={handleSpendCoins}
          hasNextRound={mode === 'survival' || activeRoundId < LEVELS.length}
          multiplayerSession={multiplayerSession}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (screen === 'MULTIPLAYER') {
    return (
      <>
        <MultiplayerView
          myUid={myUid}
          publicLobbies={publicLobbies}
          activeLobby={activeLobby}
          players={lobbyPlayers}
          peerInfos={peerInfos}
          lobbyError={lobbyError}
          onClearError={() => setLobbyError(null)}
          onEnterLobby={(code) => {
            setLobbyError(null);
            setActiveRoomCode(code);
          }}
          onLeaveLobby={handleLeaveLobby}
          onHostLaunchMatch={handleHostLaunchMatch}
          onRefreshLobbies={() => void handleRefreshLobbies()}
          refreshingLobbies={refreshingLobbies}
          onResyncRoom={handleResyncRoom}
          onBack={() => {
            if (activeLobby) {
              void leaveHostedLobby(activeLobby.roomCode, activeLobby.hostId === myUid);
            }
            handleLeaveLobby();
            setScreen('TITLE_MENU');
          }}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (screen === 'LEVEL_SELECT') {
    const classicBiomes: Array<{
      id: 'tropical' | 'canyon' | 'arctic';
      title: string;
      range: string;
      img: string;
    }> = [
      { id: 'tropical', title: 'Tropical Lagoon', range: 'R1–4', img: biomeTropicalImg },
      { id: 'canyon', title: 'Geyser Canyon', range: 'R5–7', img: biomeCanyonImg },
      { id: 'arctic', title: 'Aurora Glacier', range: 'R8–10', img: biomeArcticImg },
    ];
    const proBiomes: Array<{
      id: 'volcano' | 'jungle' | 'coral';
      title: string;
      range: string;
      img: string;
    }> = [
      { id: 'volcano', title: 'Amber Springs', range: 'R11–14', img: biomeVolcanoImg },
      { id: 'jungle', title: 'Biolume Jungle', range: 'R15–18', img: biomeJungleImg },
      { id: 'coral', title: 'Coral Kingdom', range: 'R19–22', img: biomeCoralImg },
    ];
    const bloomBiomes: Array<{
      id: 'sakura' | 'aurora' | 'meadow' | 'pearl';
      title: string;
      range: string;
      img: string;
    }> = [
      { id: 'sakura', title: 'Sakura Rapids', range: 'R23–25', img: biomeSakuraImg },
      { id: 'aurora', title: 'Aurora Fjord', range: 'R26–28', img: biomeAuroraImg },
      { id: 'meadow', title: 'Sky Meadow', range: 'R29–31', img: biomeMeadowImg },
      { id: 'pearl', title: 'Pearl Grotto', range: 'R32–34', img: biomePearlImg },
    ];
    const cavesBiomes: Array<{
      id: 'cenote' | 'abyssal_canyon' | 'amber_grotto' | 'opal_trench';
      title: string;
      range: string;
      img: string;
    }> = [
      { id: 'cenote', title: 'Crystal Cenote', range: 'R35–37', img: biomeCenoteImg },
      { id: 'abyssal_canyon', title: 'Cobalt Canyon', range: 'R38–40', img: biomeAbyssalCanyonImg },
      { id: 'amber_grotto', title: 'Honeycomb Grotto', range: 'R41–43', img: biomeAmberGrottoImg },
      { id: 'opal_trench', title: 'Opal Sea Caves', range: 'R44–46', img: biomeOpalTrenchImg },
    ];
    const biomes =
      levelPack === 'classic'
        ? classicBiomes
        : levelPack === 'pro'
          ? proBiomes
          : levelPack === 'bloom'
            ? bloomBiomes
            : cavesBiomes;

    return (
      <div className="app-viewport bg-[#052930] text-white select-none">
        <header className="pt-safe pl-safe pr-safe shrink-0 z-20 bg-[#041f27]/95 border-b border-cyan-300/15 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-2.5 sm:px-4 h-10 sm:h-11 flex items-center justify-between gap-2">
            <button
              onClick={() => setScreen('TITLE_MENU')}
              className="inline-flex items-center gap-1 min-h-[34px] px-1.5 -ml-1 text-cyan-100 hover:text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              Home
            </button>

            <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-white/10">
              <button
                onClick={() => setMode('adventure')}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition cursor-pointer whitespace-nowrap ${
                  mode === 'adventure'
                    ? 'bg-cyan-400 text-[#052930]'
                    : 'text-cyan-100 hover:text-white'
                }`}
              >
                Adventure
              </button>
              <button
                onClick={() => setMode('freeplay')}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition cursor-pointer whitespace-nowrap ${
                  mode === 'freeplay'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-cyan-100 hover:text-white'
                }`}
              >
                Free Play
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0 font-mono-num text-[11px] sm:text-xs font-bold">
              <button
                onClick={() => {
                  sound.click();
                  setStoreOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-400/15 hover:bg-cyan-400/25 border border-cyan-300/35 text-cyan-100 text-[11px] font-bold transition cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-cyan-300" />
                Store
              </button>
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Coins className="w-3.5 h-3.5" />
                {save.coins}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-cyan-200">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                {totalStars}/{LEVELS.length * 3}
              </span>
            </div>
          </div>
        </header>

        {/* All 46 rounds across Classic (1-10), Pro (11-22), Bloom (23-34) & Caves (35-46) */}
        <main className="flex-1 min-h-0 max-w-6xl w-full mx-auto px-2.5 sm:px-4 py-1.5 sm:py-2 pb-safe pl-safe pr-safe flex flex-col gap-1.5 overflow-y-auto">
          <div className="shrink-0 flex flex-col sm:flex-row gap-1.5">
            <div className="flex-1 grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#041f27]/90 border border-cyan-300/18">
              <button
                onClick={() => {
                  sound.click();
                  setLevelPack('classic');
                }}
                className={`min-h-[30px] sm:min-h-[32px] rounded-lg text-[10px] sm:text-xs font-display font-bold transition cursor-pointer whitespace-nowrap ${
                  levelPack === 'classic'
                    ? 'bg-cyan-400 text-[#052930] shadow'
                    : 'text-cyan-100/80 hover:text-white'
                }`}
              >
                Classic
              </button>
              <button
                onClick={() => {
                  sound.click();
                  setLevelPack('pro');
                }}
                className={`min-h-[30px] sm:min-h-[32px] rounded-lg text-[10px] sm:text-xs font-display font-bold transition cursor-pointer whitespace-nowrap ${
                  levelPack === 'pro'
                    ? 'bg-gradient-to-r from-amber-400 to-teal-400 text-[#04242b] shadow'
                    : 'text-cyan-100/80 hover:text-white'
                }`}
              >
                Pro
              </button>
              <button
                onClick={() => {
                  sound.click();
                  setLevelPack('bloom');
                }}
                className={`min-h-[30px] sm:min-h-[32px] rounded-lg text-[10px] sm:text-xs font-display font-bold transition cursor-pointer whitespace-nowrap ${
                  levelPack === 'bloom'
                    ? 'bg-gradient-to-r from-pink-400 via-sky-300 to-emerald-300 text-[#04242b] shadow'
                    : 'text-cyan-100/80 hover:text-white'
                }`}
              >
                Bloom
              </button>
              <button
                onClick={() => {
                  sound.click();
                  setLevelPack('caves');
                }}
                className={`min-h-[30px] sm:min-h-[32px] rounded-lg text-[10px] sm:text-xs font-display font-bold transition cursor-pointer whitespace-nowrap ${
                  levelPack === 'caves'
                    ? 'bg-gradient-to-r from-teal-300 via-indigo-300 to-fuchsia-300 text-[#04242b] shadow'
                    : 'text-cyan-100/80 hover:text-white'
                }`}
              >
                Caves (35–46)
              </button>
            </div>

            <div className="shrink-0 grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#041f27]/90 border border-cyan-300/18">
              {(['normal', 'hard', 'extreme'] as DifficultyMode[]).map((d) => {
                const active = save.difficulty === d;
                const meta = DIFFICULTY_META[d];
                return (
                  <button
                    key={d}
                    onClick={() => handleSetDifficulty(d)}
                    title={meta.shortDesc}
                    className={`min-h-[28px] sm:min-h-[32px] px-2 sm:px-2.5 rounded-lg text-[10px] sm:text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'text-[#04242b] shadow'
                        : 'text-cyan-100/75 hover:text-white'
                    }`}
                    style={active ? { backgroundColor: meta.accent } : undefined}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="rounds-container flex-1 min-h-0">
            {biomes.map((biome) => {
              const group = LEVELS.filter((l) => l.biome === biome.id);
              return (
                <section
                  key={biome.id}
                  className="rounds-biome flex flex-col gap-1.5 flex-1 min-h-0"
                >
                  <div className="relative h-8 sm:h-10 rounded-lg overflow-hidden border border-white/15 flex items-center justify-between px-2.5 shrink-0 shadow">
                    <img
                      src={biome.img}
                      alt={biome.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#04232a]/85 via-[#04232a]/45 to-[#04232a]/70" />
                    <h2 className="relative z-10 font-display text-xs sm:text-sm font-bold truncate drop-shadow">
                      {biome.title}
                    </h2>
                    <span className="relative z-10 text-[10px] font-mono-num font-bold text-cyan-100/90 shrink-0 ml-1">
                      {biome.range}
                    </span>
                  </div>

                  <div
                    className={`rounds-biome-grid grid flex-1 min-h-0 gap-1.5 sm:gap-2 ${
                      group.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
                    }`}
                  >
                    {group.map((lvl) => {
                      const prog = save.rounds[lvl.id];
                      const unlocked = mode === 'freeplay' || Boolean(prog?.unlocked) || lvl.id === 1;
                      const stars = prog?.stars ?? 0;

                      return (
                        <button
                          key={lvl.id}
                          disabled={!unlocked}
                          onClick={() => handleStartRound(lvl.id, mode)}
                          className={`text-left rounded-xl p-2 sm:p-2.5 border transition flex flex-col justify-between min-h-0 ${
                            unlocked
                              ? 'bg-[#083842] border-cyan-300/22 hover:border-cyan-300/65 active:scale-[0.97] cursor-pointer shadow'
                              : 'bg-[#062a32]/70 border-white/8 opacity-60 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono-num text-[10px] font-bold text-cyan-300">
                              R{String(lvl.id).padStart(2, '0')}
                            </span>
                            {unlocked ? (
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3].map((n) => (
                                  <Star
                                    key={n}
                                    className={`w-2.5 h-2.5 sm:w-3 sm:h-3 ${
                                      n <= stars
                                        ? 'text-amber-400 fill-amber-400'
                                        : 'text-white/20'
                                    }`}
                                  />
                                ))}
                              </div>
                            ) : (
                              <Lock className="w-2.5 h-2.5 text-white/40" />
                            )}
                          </div>

                          <div className="my-auto py-0.5">
                            <h3 className="font-display text-xs sm:text-sm font-bold leading-tight line-clamp-1">
                              {lvl.name}
                            </h3>
                          </div>

                          <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-cyan-200/80 pt-1 border-t border-white/10">
                            <span>
                              {lvl.quota}/{lvl.totalFish}
                            </span>
                            <span className="font-mono-num font-bold text-white">
                              {prog?.bestSaved ? `${prog.bestSaved}` : 'Play'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </main>
        <ItemStoreModal
          open={storeOpen}
          save={save}
          activeBiome={activeLevel.biome}
          onClose={() => setStoreOpen(false)}
          onUnlockSlot={handleUnlockSlot}
          onUnlockTool={handleUnlockTool}
          onBuyToolPack={handleBuyToolPack}
          onToggleAutoBiome={handleToggleAutoBiome}
          onToggleEquipTool={handleToggleEquipTool}
        />
        <OfflineIndicator />
      </div>
    );
  }

  // TITLE MENU — zero-scroll, full-bleed live animated 3-plane lagoon diorama
  const nextUnbeaten =
    LEVELS.find(
      (l) => (save.rounds[l.id]?.unlocked || l.id === 1) && (save.rounds[l.id]?.stars ?? 0) === 0
    )?.id ?? 1;

  return (
    <div className="app-viewport bg-[#052930] text-white select-none">
      {/* Live 60 FPS animated lagoon with 3-plane blended fish, moving ocean bands, waterfalls & god-rays */}
      <TitleBackdropCanvas />

      {/* Safe-area-protected ultra-compact top bar */}
      <header className="relative z-10 pt-safe pl-safe pr-safe shrink-0">
        <div className="px-3 sm:px-5 pb-1.5 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2.5 px-2.5 py-1 rounded-xl bg-black/30 border border-white/15 backdrop-blur-md text-[11px] font-mono-num font-bold text-white/95">
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              {totalStars}/{LEVELS.length * 3}
            </span>
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Coins className="w-3.5 h-3.5" />
              {save.coins}
            </span>
            {save.survivalBestSaved > 0 && (
              <span className="hidden sm:inline-flex items-center gap-1 text-orange-300">
                <Flame className="w-3.5 h-3.5" />
                {save.survivalBestSaved}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <PWAInstallButton compact />
            <button
              onClick={handleToggleMute}
              aria-label={save.muted ? 'Unmute audio' : 'Mute audio'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl bg-black/30 hover:bg-black/45 border border-white/20 backdrop-blur-md transition cursor-pointer"
            >
              {save.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Open scenery showcase */}
      <div className="title-top-spacer" aria-hidden="true" />

      {/* Styled Title & Controls Dock (floats cleanly mid-lower on portrait mobile, compact bottom on sideways!) */}
      <main className="relative z-10 w-full max-w-md sm:max-w-lg mx-auto px-3 sm:px-5 pl-safe pr-safe shrink-0 text-center">
        <div className="title-hero-card">
          <h1 className="title-dock-title font-display text-2xl sm:text-4xl font-extrabold leading-none tracking-tight bg-gradient-to-b from-white via-cyan-50 to-cyan-200 bg-clip-text text-transparent drop-shadow-[0_3px_14px_rgba(2,20,28,0.92)]">
            Fish Down Stream
          </h1>
          <p className="title-dock-sub mt-1 text-[11px] sm:text-xs font-semibold text-cyan-100/95 drop-shadow-[0_2px_6px_rgba(2,20,28,0.85)]">
            {LEVELS.length} Handcrafted Rounds · 14 Beautiful Worlds
          </p>

          {/* Challenge Mode Toggle */}
          <div className="mt-2 inline-flex items-center gap-0.5 p-0.5 rounded-xl bg-black/32 border border-white/15 backdrop-blur-md">
            {(['normal', 'hard', 'extreme'] as DifficultyMode[]).map((d) => {
              const active = save.difficulty === d;
              const meta = DIFFICULTY_META[d];
              return (
                <button
                  key={d}
                  onClick={() => handleSetDifficulty(d)}
                  title={meta.shortDesc}
                  className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                    active ? 'text-[#04242b] shadow' : 'text-cyan-50/85 hover:text-white'
                  }`}
                  style={active ? { backgroundColor: meta.accent } : undefined}
                >
                  {meta.label}
                </button>
              );
            })}
          </div>

          <div className="title-dock-actions mt-2.5 flex items-center justify-center gap-2.5">
            <button
              onClick={() => handleStartRound(nextUnbeaten, 'adventure')}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[46px] px-5 sm:px-7 rounded-xl bg-gradient-to-b from-orange-400 to-orange-500 hover:from-orange-300 hover:to-orange-400 text-white font-display font-bold text-sm sm:text-base shadow-xl shadow-orange-950/50 border border-orange-300/40 active:scale-[0.97] transition cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              Play R{nextUnbeaten}
            </button>

            <button
              onClick={() => {
                sound.click();
                setMode('adventure');
                setScreen('LEVEL_SELECT');
              }}
              className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[44px] sm:min-h-[46px] px-4 sm:px-6 rounded-xl bg-black/32 hover:bg-black/48 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-base active:scale-[0.97] transition cursor-pointer whitespace-nowrap"
            >
              All Rounds
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-center gap-3.5 sm:gap-5 text-[11px] sm:text-xs font-semibold text-cyan-50/95 drop-shadow-[0_1px_6px_rgba(2,20,28,0.9)]">
            <button
              onClick={() => {
                sound.click();
                setMode('freeplay');
                setScreen('LEVEL_SELECT');
              }}
              className="inline-flex items-center gap-1 min-h-[30px] hover:text-amber-300 transition cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Free Play
            </button>
            <button
              onClick={() => handleStartSurvival(1)}
              className="inline-flex items-center gap-1 min-h-[30px] hover:text-orange-300 transition cursor-pointer whitespace-nowrap"
            >
              <Flame className="w-3.5 h-3.5 text-orange-400" />
              Survival
            </button>
            <button
              onClick={() => {
                sound.click();
                setStoreOpen(true);
              }}
              className="inline-flex items-center gap-1 min-h-[30px] hover:text-emerald-300 transition cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-emerald-300" />
              Store
            </button>
            <button
              onClick={() => {
                sound.click();
                setScreen('MULTIPLAYER');
              }}
              className="inline-flex items-center gap-1 min-h-[30px] hover:text-cyan-300 transition cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-cyan-300" />
              Multiplayer
            </button>
          </div>
        </div>
      </main>

      {/* Bottom lagoon showcase & home-indicator lift on portrait phones */}
      <div className="title-bottom-spacer pb-safe" aria-hidden="true" />

      <ItemStoreModal
        open={storeOpen}
        save={save}
        activeBiome={activeLevel.biome}
        onClose={() => setStoreOpen(false)}
        onUnlockSlot={handleUnlockSlot}
        onUnlockTool={handleUnlockTool}
        onBuyToolPack={handleBuyToolPack}
        onToggleAutoBiome={handleToggleAutoBiome}
        onToggleEquipTool={handleToggleEquipTool}
      />

      <OfflineIndicator />
    </div>
  );
}

export default App;
