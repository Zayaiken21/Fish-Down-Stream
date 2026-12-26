import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coins,
  Flame,
  Lock,
  Play,
  Sparkles,
  Star,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import biomeTropicalImg from './assets/images/biome_tropical_sky_1798319770590.jpg';
import biomeCanyonImg from './assets/images/biome_canyon_sky_1798319771499.jpg';
import biomeArcticImg from './assets/images/biome_arctic_sky_1798319771677.jpg';
import { GameView } from './components/GameView';
import { MultiplayerView } from './components/MultiplayerView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TitleBackdropCanvas } from './components/TitleBackdropCanvas';
import { sound } from './game/audio';
import { createSurvivalLevel, getLevelById, LEVELS } from './game/levels';
import { getTotalStars, loadSave, persistSave } from './game/storage';
import type {
  GameMode,
  GameScreen,
  HudSnapshot,
  LevelDef,
  SaveData,
} from './game/types';

export function App() {
  const [save, setSave] = useState<SaveData>(() => loadSave());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('adventure');
  const [activeRoundId, setActiveRoundId] = useState<number>(1);
  const [survivalWave, setSurvivalWave] = useState<number>(1);

  useEffect(() => {
    sound.setMuted(save.muted);
    persistSave(save);
  }, [save]);

  const totalStars = useMemo(() => getTotalStars(save), [save]);

  const activeLevel: LevelDef = useMemo(() => {
    if (mode === 'survival') return createSurvivalLevel(survivalWave);
    return getLevelById(activeRoundId);
  }, [mode, activeRoundId, survivalWave]);

  const handleToggleMute = useCallback(() => {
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

  const handleSpendCoins = useCallback(
    (amount: number): boolean => {
      let ok = false;
      setSave((prev) => {
        if (prev.coins < amount) return prev;
        ok = true;
        return { ...prev, coins: prev.coins - amount };
      });
      return ok;
    },
    []
  );

  const handleRoundComplete = useCallback(
    (snap: HudSnapshot) => {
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
    },
    []
  );

  const handleNextRound = () => {
    sound.click();
    if (mode === 'survival') {
      setSurvivalWave((w) => w + 1);
    } else if (activeRoundId < LEVELS.length) {
      setActiveRoundId((id) => id + 1);
    }
  };

  if (screen === 'PLAYING') {
    return (
      <>
        <GameView
          level={activeLevel}
          mode={mode}
          survivalWave={survivalWave}
          coinsBank={save.coins}
          muted={save.muted}
          onToggleMute={handleToggleMute}
          onBackToMenu={() => setScreen(mode === 'survival' ? 'TITLE_MENU' : 'LEVEL_SELECT')}
          onNextRound={handleNextRound}
          onRestartSurvival={() => handleStartSurvival(1)}
          onRoundComplete={handleRoundComplete}
          onSpendCoins={handleSpendCoins}
          hasNextRound={mode === 'survival' || activeRoundId < LEVELS.length}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (screen === 'MULTIPLAYER') {
    return (
      <>
        <MultiplayerView
          onBack={() => setScreen('TITLE_MENU')}
          onStartLocalHostPreview={(roundId, selectedMode) =>
            handleStartRound(roundId, selectedMode)
          }
        />
        <OfflineIndicator />
      </>
    );
  }

  if (screen === 'LEVEL_SELECT') {
    const biomes: Array<{
      id: 'tropical' | 'canyon' | 'arctic';
      title: string;
      range: string;
      img: string;
    }> = [
      { id: 'tropical', title: 'Tropical Lagoon', range: 'Rounds 1–4', img: biomeTropicalImg },
      { id: 'canyon', title: 'Geyser Canyon', range: 'Rounds 5–7', img: biomeCanyonImg },
      { id: 'arctic', title: 'Aurora Glacier', range: 'Rounds 8–10', img: biomeArcticImg },
    ];

    return (
      <div className="h-dvh overflow-y-auto bg-[#052930] text-white flex flex-col">
        <header className="pt-safe sticky top-0 z-20 bg-[#052930]/92 backdrop-blur-md border-b border-white/10 shrink-0">
          <div className="max-w-6xl mx-auto px-3 sm:px-5 h-12 sm:h-14 flex items-center justify-between gap-2">
            <button
              onClick={() => setScreen('TITLE_MENU')}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-2 -ml-1.5 text-cyan-100 hover:text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              Home
            </button>

            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/10">
              <button
                onClick={() => setMode('adventure')}
                className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold rounded-md transition cursor-pointer whitespace-nowrap ${
                  mode === 'adventure'
                    ? 'bg-cyan-400 text-[#052930]'
                    : 'text-cyan-100 hover:text-white'
                }`}
              >
                Adventure
              </button>
              <button
                onClick={() => setMode('freeplay')}
                className={`px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold rounded-md transition cursor-pointer whitespace-nowrap ${
                  mode === 'freeplay'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-cyan-100 hover:text-white'
                }`}
              >
                Free Play
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0 font-mono-num text-xs font-bold">
              <span className="inline-flex items-center gap-1 text-amber-300">
                <Coins className="w-3.5 h-3.5" />
                {save.coins}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-cyan-200">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                {totalStars}/30
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-6 pb-safe space-y-5 sm:space-y-6">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <h1 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
              {mode === 'freeplay' ? 'Free Play Sandbox' : '10 Rounds'}
            </h1>
            <p className="text-[11px] sm:text-xs text-cyan-100/70">
              {mode === 'freeplay'
                ? 'All tools unlimited + Rain Burst'
                : `${totalStars}/30 Stars earned`}
            </p>
          </div>

          {biomes.map((biome) => {
            const group = LEVELS.filter((l) => l.biome === biome.id);
            return (
              <section key={biome.id} className="space-y-2.5">
                <div className="relative h-12 sm:h-16 rounded-xl overflow-hidden border border-white/15 flex items-end justify-between px-3.5 sm:px-4 pb-2 shadow-lg">
                  <img
                    src={biome.img}
                    alt={biome.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#04232a]/90 via-[#04232a]/35 to-transparent" />
                  <h2 className="relative z-10 font-display text-base sm:text-xl font-bold drop-shadow">
                    {biome.title}
                  </h2>
                  <span className="relative z-10 text-[11px] sm:text-xs font-semibold text-cyan-100/90">
                    {biome.range}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                  {group.map((lvl) => {
                    const prog = save.rounds[lvl.id];
                    const unlocked = mode === 'freeplay' || Boolean(prog?.unlocked) || lvl.id === 1;
                    const stars = prog?.stars ?? 0;

                    return (
                      <button
                        key={lvl.id}
                        disabled={!unlocked}
                        onClick={() => handleStartRound(lvl.id, mode)}
                        className={`text-left rounded-xl p-2.5 sm:p-3.5 border transition flex flex-col justify-between gap-2 min-h-[96px] sm:min-h-[112px] ${
                          unlocked
                            ? 'bg-[#083842] border-cyan-300/20 hover:border-cyan-300/55 hover:-translate-y-0.5 cursor-pointer shadow-md'
                            : 'bg-[#062a32]/70 border-white/8 opacity-60 cursor-not-allowed'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono-num text-[10px] sm:text-[11px] font-bold text-cyan-300">
                              R{String(lvl.id).padStart(2, '0')}
                            </span>
                            {unlocked ? (
                              <div className="flex items-center gap-0.5">
                                {[1, 2, 3].map((n) => (
                                  <Star
                                    key={n}
                                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                                      n <= stars
                                        ? 'text-amber-400 fill-amber-400'
                                        : 'text-white/18'
                                    }`}
                                  />
                                ))}
                              </div>
                            ) : (
                              <Lock className="w-3 h-3 text-white/40" />
                            )}
                          </div>
                          <h3 className="mt-1 font-display text-sm sm:text-base font-bold leading-snug line-clamp-1">
                            {lvl.name}
                          </h3>
                          <p className="mt-0.5 text-[10px] sm:text-[11px] text-cyan-100/65 line-clamp-1">
                            {lvl.hint}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-cyan-200/80 pt-1.5 border-t border-white/10">
                          <span>
                            {lvl.quota}/{lvl.totalFish} fish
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
        </main>
        <OfflineIndicator />
      </div>
    );
  }

  // TITLE MENU — full-bleed LIVE animated sunlit tropical sky-lagoon diorama
  const nextUnbeaten =
    LEVELS.find((l) => (save.rounds[l.id]?.unlocked || l.id === 1) && (save.rounds[l.id]?.stars ?? 0) === 0)?.id ??
    1;

  return (
    <div className="fixed inset-0 h-dvh w-full overflow-hidden bg-[#052930] text-white flex flex-col select-none">
      {/* Live 60 FPS animated lagoon waterfalls, waves, god-rays, birds & leaping 3D fish */}
      <TitleBackdropCanvas />

      {/* Ultra-compact top HUD bar — keeps the full sky & waterfalls clear */}
      <header className="relative z-10 pt-safe px-3 sm:px-5 py-2 flex items-center justify-between gap-2 shrink-0">
        <div className="inline-flex items-center gap-2.5 sm:gap-3 px-2.5 sm:px-3 py-1.5 rounded-xl bg-black/25 border border-white/15 backdrop-blur-md text-[11px] sm:text-xs font-mono-num font-bold text-white/95">
          <span className="inline-flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            {totalStars}/30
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
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-black/25 hover:bg-black/40 border border-white/20 backdrop-blur-md transition cursor-pointer"
          >
            {save.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Open scenery showcase — zero text blocking the waterfalls, island, waves & leaping fish */}
      <div className="flex-1 min-h-0 pointer-events-none" aria-hidden="true" />

      {/* Compact bottom-anchored title & launch dock (fits any phone, tablet, or desktop with zero scrolling) */}
      <main className="relative z-10 w-full max-w-md sm:max-w-lg mx-auto px-3 sm:px-5 pb-3 sm:pb-5 pb-safe shrink-0 text-center">
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-none tracking-tight drop-shadow-[0_3px_12px_rgba(2,20,28,0.85)]">
          Fish Down Stream
        </h1>
        <p className="mt-1 text-[11px] sm:text-xs font-semibold text-cyan-100/90 drop-shadow-[0_2px_6px_rgba(2,20,28,0.8)]">
          10 Handcrafted Rounds · Fluid Physics Puzzle
        </p>

        {/* Primary Action Row */}
        <div className="mt-3 sm:mt-3.5 flex items-center justify-center gap-2 sm:gap-2.5">
          <button
            onClick={() => handleStartRound(nextUnbeaten, 'adventure')}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[48px] px-5 sm:px-7 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-display font-bold text-sm sm:text-base shadow-xl shadow-orange-950/50 active:scale-[0.97] transition cursor-pointer whitespace-nowrap"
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
            className="flex-1 sm:flex-none inline-flex items-center justify-center min-h-[44px] sm:min-h-[48px] px-4 sm:px-6 rounded-xl bg-black/30 hover:bg-black/45 backdrop-blur-md border border-white/25 text-white font-semibold text-sm sm:text-base active:scale-[0.97] transition cursor-pointer whitespace-nowrap"
          >
            All Rounds
          </button>
        </div>

        {/* Compact Secondary Modes Strip */}
        <div className="mt-2.5 flex items-center justify-center gap-4 sm:gap-6 text-[11px] sm:text-xs font-semibold text-cyan-50/95 drop-shadow-[0_1px_6px_rgba(2,20,28,0.9)]">
          <button
            onClick={() => {
              sound.click();
              setMode('freeplay');
              setScreen('LEVEL_SELECT');
            }}
            className="inline-flex items-center gap-1.5 min-h-[32px] hover:text-amber-300 transition cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Free Play
          </button>
          <button
            onClick={() => handleStartSurvival(1)}
            className="inline-flex items-center gap-1.5 min-h-[32px] hover:text-orange-300 transition cursor-pointer whitespace-nowrap"
          >
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            Survival
          </button>
          <button
            onClick={() => {
              sound.click();
              setScreen('MULTIPLAYER');
            }}
            className="inline-flex items-center gap-1.5 min-h-[32px] hover:text-cyan-300 transition cursor-pointer whitespace-nowrap"
          >
            <Users className="w-3.5 h-3.5 text-cyan-300" />
            Multiplayer
          </button>
        </div>
      </main>

      <OfflineIndicator />
    </div>
  );
}

export default App;
