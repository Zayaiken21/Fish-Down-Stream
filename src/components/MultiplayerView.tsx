import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Globe,
  Lock,
  Play,
  Radio,
  RefreshCw,
  Swords,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { loadSavedNickname, saveNickname } from '../game/firebase';
import { LEVELS } from '../game/levels';
import {
  createHostedLobby,
  hostStartLobbyMatch,
  joinHostedLobby,
  leaveHostedLobby,
  updateLobbySettings,
  updateMyLobbyPlayer,
} from '../game/p2p';
import type {
  LobbyDoc,
  LobbyPlayerDoc,
  MatchMode,
  PeerLinkInfo,
} from '../game/types';

interface MultiplayerViewProps {
  myUid: string;
  publicLobbies: LobbyDoc[];
  activeLobby: LobbyDoc | null;
  players: LobbyPlayerDoc[];
  peerInfos: Record<string, PeerLinkInfo>;
  lobbyError: string | null;
  onClearError: () => void;
  onEnterLobby: (roomCode: string) => void;
  onLeaveLobby: () => void;
  onHostLaunchMatch: (roundId: number, matchMode: MatchMode) => void;
  onRefreshLobbies: () => void;
  refreshingLobbies: boolean;
  onResyncRoom: () => void;
  onBack: () => void;
}

function linkQualityLabel(info?: PeerLinkInfo): { text: string; tone: string } {
  if (!info) return { text: 'Connecting', tone: 'text-amber-300' };
  if (info.state === 'direct') {
    const ms = info.pingMs !== null ? `${info.pingMs}ms` : 'P2P';
    return {
      text: ms,
      tone:
        info.pingMs !== null && info.pingMs > 160
          ? 'text-amber-300'
          : 'text-emerald-300',
    };
  }
  if (info.state === 'reconnecting') return { text: 'Retry…', tone: 'text-amber-300' };
  if (info.state === 'lost') return { text: 'Lost', tone: 'text-rose-300' };
  return { text: 'Sync…', tone: 'text-cyan-200' };
}

export const MultiplayerView: React.FC<MultiplayerViewProps> = ({
  myUid,
  publicLobbies,
  activeLobby,
  players,
  peerInfos,
  lobbyError,
  onClearError,
  onEnterLobby,
  onLeaveLobby,
  onHostLaunchMatch,
  onRefreshLobbies,
  refreshingLobbies,
  onResyncRoom,
  onBack,
}) => {
  const [nickname, setNickname] = useState<string>(() => loadSavedNickname());
  const [lobbyName, setLobbyName] = useState('');
  const [matchMode, setMatchMode] = useState<MatchMode>('team');
  const [roundId, setRoundId] = useState<number>(1);
  const [isPublic, setIsPublic] = useState<boolean>(true);
  const [joinCode, setJoinCode] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'browse' | 'host'>('browse');

  const activeError = localError || lobbyError;
  const clearErr = () => {
    setLocalError(null);
    onClearError();
  };

  const handleNicknameChange = (val: string) => {
    const next = val.slice(0, 18);
    setNickname(next);
    saveNickname(next);
  };

  const handleCreateLobby = async () => {
    clearErr();
    setBusy(true);
    try {
      const cleanName = nickname.trim() || 'Captain';
      saveNickname(cleanName);
      const code = await createHostedLobby({
        lobbyName: lobbyName.trim() || `${cleanName}'s Stream`,
        hostName: cleanName,
        matchMode,
        roundId,
        isPublic,
      });
      onEnterLobby(code);
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : 'Could not create lobby.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (code: string) => {
    clearErr();
    setBusy(true);
    try {
      const cleanName = nickname.trim() || 'Angler';
      saveNickname(cleanName);
      const joined = await joinHostedLobby(code, cleanName);
      onEnterLobby(joined);
    } catch (e) {
      setLocalError(e instanceof Error ? e.message : 'Could not join lobby.');
    } finally {
      setBusy(false);
    }
  };

  const handleLeave = async () => {
    if (!activeLobby) return;
    setBusy(true);
    try {
      await leaveHostedLobby(activeLobby.roomCode, activeLobby.hostId === myUid);
    } catch {
      // ignore
    } finally {
      setBusy(false);
      onLeaveLobby();
    }
  };

  const handleCopyCode = () => {
    if (!activeLobby) return;
    navigator.clipboard?.writeText(activeLobby.roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const isHost = Boolean(activeLobby && activeLobby.hostId === myUid);
  const mySeat = players.find((p) => p.uid === myUid);
  const seats = [0, 1, 2, 3].map((idx) => players[idx] ?? null);

  return (
    <div className="app-viewport bg-gradient-to-b from-[#063644] via-[#052831] to-[#031920] text-white select-none">
      {/* Compact Safe-Area Header */}
      <header className="pt-safe pl-safe pr-safe shrink-0 z-10 bg-[#041f27]/95 border-b border-cyan-300/18 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-2.5 sm:px-5 h-10 sm:h-11 flex items-center justify-between gap-2">
          <button
            onClick={activeLobby ? handleLeave : onBack}
            className="inline-flex items-center gap-1 min-h-[34px] px-1.5 -ml-1 text-cyan-100 hover:text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            {activeLobby ? 'Leave' : 'Home'}
          </button>

          <div className="font-display font-bold text-sm sm:text-base flex items-center gap-1.5 truncate">
            <Radio className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>{activeLobby ? `Room ${activeLobby.roomCode}` : 'Online Lobbies'}</span>
          </div>

          <div className="text-[10px] font-mono-num font-bold text-emerald-300 shrink-0">
            4 Max · P2P
          </div>
        </div>
      </header>

      <main className="flex-1 min-h-0 max-w-5xl w-full mx-auto px-2.5 sm:px-5 py-2 sm:py-3 pb-safe pl-safe pr-safe flex flex-col overflow-hidden gap-2">
        {activeError && (
          <div className="shrink-0 rounded-xl bg-rose-500/20 border border-rose-400/40 px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-rose-100">
            <span className="truncate">{activeError}</span>
            <button
              onClick={clearErr}
              className="text-rose-200 hover:text-white font-bold px-1.5 cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        {activeLobby ? (
          /* ACTIVE 4-PLAYER WAITING ROOM */
          <div className="flex-1 min-h-0 flex flex-col gap-2 sm:gap-3">
            {/* Room Banner */}
            <div className="shrink-0 rounded-2xl bg-[#083842]/95 border border-cyan-300/25 p-2.5 sm:p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-lg">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xl sm:text-2xl font-extrabold tracking-[0.18em] text-amber-300">
                    {activeLobby.roomCode}
                  </span>
                  <button
                    onClick={handleCopyCode}
                    className="min-h-[30px] px-2 rounded-lg bg-white/10 hover:bg-white/18 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={onResyncRoom}
                    title="Refresh players & reconnect P2P"
                    aria-label="Refresh room"
                    className="min-h-[30px] min-w-[30px] rounded-lg bg-white/10 hover:bg-white/18 inline-flex items-center justify-center text-cyan-200 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                      activeLobby.matchMode === 'team'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                        : 'bg-orange-500/20 text-orange-300 border border-orange-400/30'
                    }`}
                  >
                    {activeLobby.matchMode === 'team' ? 'Team Co-op' : 'Versus Race'}
                  </span>
                </div>
                <div className="text-[11px] text-cyan-100/75 truncate flex items-center gap-2 mt-0.5">
                  <span className="font-semibold text-white">{activeLobby.name}</span>
                  <span>·</span>
                  <span>{activeLobby.isPublic ? 'Global Listed' : 'Code Only'}</span>
                </div>
              </div>

              {/* Host Live Controls */}
              {isHost ? (
                <div className="flex items-center gap-1.5 flex-wrap">
                  <select
                    value={activeLobby.matchMode}
                    onChange={(e) =>
                      void updateLobbySettings(activeLobby.roomCode, {
                        matchMode: e.target.value as MatchMode,
                      })
                    }
                    className="min-h-[34px] px-2 rounded-lg bg-[#04232a] border border-white/15 text-[11px] font-bold text-white cursor-pointer"
                  >
                    <option value="team">Team Co-op</option>
                    <option value="versus">Versus Race</option>
                  </select>
                  <select
                    value={activeLobby.roundId}
                    onChange={(e) =>
                      void updateLobbySettings(activeLobby.roomCode, {
                        roundId: Number(e.target.value),
                      })
                    }
                    className="min-h-[34px] px-2 rounded-lg bg-[#04232a] border border-white/15 text-[11px] font-bold text-white cursor-pointer"
                  >
                    {Array.from(new Set(LEVELS.map((l) => l.subtitle))).map((biomeLabel) => (
                      <optgroup key={biomeLabel} label={biomeLabel}>
                        {LEVELS.filter((l) => l.subtitle === biomeLabel).map((l) => (
                          <option key={l.id} value={l.id}>
                            R{String(l.id).padStart(2, '0')} · {l.name}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      void updateLobbySettings(activeLobby.roomCode, {
                        isPublic: !activeLobby.isPublic,
                      })
                    }
                    className="min-h-[34px] px-2 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    title="Toggle global listing"
                  >
                    {activeLobby.isPublic ? (
                      <Globe className="w-3.5 h-3.5 text-cyan-300" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-amber-300" />
                    )}
                  </button>
                </div>
              ) : (
                <div className="text-xs font-bold text-cyan-100">
                  Round {String(activeLobby.roundId).padStart(2, '0')} ·{' '}
                  {LEVELS.find((l) => l.id === activeLobby.roundId)?.name}
                </div>
              )}
            </div>

            {/* 4-Player P2P Mesh Seats */}
            <div className="flex-1 min-h-0 grid grid-cols-2 gap-2 sm:gap-3 content-stretch">
              {seats.map((seat, idx) => {
                if (!seat) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="rounded-2xl bg-[#04232a]/60 border border-dashed border-cyan-300/20 flex flex-col items-center justify-center p-2 text-cyan-200/45 text-xs"
                    >
                      <Users className="w-5 h-5 mb-1 opacity-50" />
                      <span>Open Seat {idx + 1}/4</span>
                    </div>
                  );
                }
                const isMe = seat.uid === myUid;
                const q = isMe
                  ? { text: 'You', tone: 'text-cyan-200' }
                  : linkQualityLabel(peerInfos[seat.uid]);

                return (
                  <div
                    key={seat.uid}
                    className="rounded-2xl bg-[#083842] border border-white/15 p-2.5 sm:p-3.5 flex flex-col justify-between shadow-lg"
                    style={{ borderColor: `${seat.color}66` }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center font-display font-extrabold text-sm text-slate-950 shrink-0 shadow"
                          style={{ backgroundColor: seat.color }}
                        >
                          {seat.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-xs sm:text-sm truncate flex items-center gap-1">
                            <span className="truncate">{seat.name}</span>
                            {seat.role === 'host' && (
                              <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            )}
                          </div>
                          <div className="text-[10px] text-cyan-100/70">
                            {seat.role === 'host' ? 'Host' : 'Player'}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`inline-flex items-center gap-1 text-[10px] font-mono-num font-bold shrink-0 ${q.tone}`}
                      >
                        {!isMe &&
                          (peerInfos[seat.uid]?.state === 'lost' ? (
                            <WifiOff className="w-3 h-3" />
                          ) : (
                            <Wifi className="w-3 h-3" />
                          ))}
                        <span>{q.text}</span>
                      </div>
                    </div>

                    <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-between text-[10px] sm:text-xs font-semibold">
                      <span
                        className={
                          activeLobby.matchMode === 'team'
                            ? 'text-emerald-300'
                            : 'text-orange-300'
                        }
                      >
                        {activeLobby.matchMode === 'team' ? 'Shared Stream' : 'Racer'}
                      </span>
                      <span className={seat.ready ? 'text-emerald-300' : 'text-amber-300'}>
                        {seat.ready ? 'Ready' : 'Waiting'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Footer */}
            <div className="shrink-0 flex items-center justify-between gap-2 pt-0.5">
              <div className="text-[10px] sm:text-xs text-cyan-100/75 truncate">
                {players.length}/4 connected · Direct WebRTC P2P Mesh
              </div>

              {isHost ? (
                <button
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await hostStartLobbyMatch(
                        activeLobby.roomCode,
                        players,
                        activeLobby.roundId
                      );
                      onHostLaunchMatch(activeLobby.roundId, activeLobby.matchMode);
                    } catch (e) {
                      setLocalError(e instanceof Error ? e.message : 'Failed to start.');
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="min-h-[42px] px-5 sm:px-7 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-white font-display font-bold text-sm inline-flex items-center gap-1.5 shadow-lg cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  Start Match
                </button>
              ) : (
                <button
                  onClick={() =>
                    void updateMyLobbyPlayer(activeLobby.roomCode, {
                      ready: !mySeat?.ready,
                    })
                  }
                  className={`min-h-[42px] px-5 rounded-xl font-display font-bold text-sm transition cursor-pointer whitespace-nowrap ${
                    mySeat?.ready
                      ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                      : 'bg-cyan-400 text-[#052930] hover:bg-cyan-300'
                  }`}
                >
                  {mySeat?.ready ? 'Ready ✓' : 'Mark Ready'}
                </button>
              )}
            </div>
          </div>
        ) : (
          /* GLOBAL LOBBY BROWSER + HOST / CODE PANEL (Zero Login Required!) */
          <div className="flex-1 min-h-0 flex flex-col gap-2">
            {/* Compact mobile portrait switcher so zero scrolling! */}
            <div className="sm:hidden shrink-0 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#041f27]/90 border border-white/10">
              <button
                onClick={() => setMobileTab('browse')}
                className={`min-h-[34px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
                  mobileTab === 'browse'
                    ? 'bg-cyan-400 text-[#052930]'
                    : 'text-cyan-100'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                Live ({publicLobbies.length})
              </button>
              <button
                onClick={() => setMobileTab('host')}
                className={`min-h-[34px] rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer ${
                  mobileTab === 'host'
                    ? 'bg-orange-500 text-white'
                    : 'text-cyan-100'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                Host / Code
              </button>
            </div>

            <div className="mp-grid flex-1 min-h-0">
              {/* Live Global Lobbies */}
              <section
                className={`${
                  mobileTab === 'browse' ? 'flex' : 'hidden sm:flex'
                } rounded-2xl bg-[#083842]/92 border border-cyan-300/22 p-2.5 sm:p-3.5 flex-col min-h-0 overflow-hidden`}
              >
                <div className="shrink-0 flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                  <h2 className="font-display text-sm sm:text-base font-bold flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-cyan-300" />
                    Global Lobbies
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono-num font-bold text-emerald-300">
                      {publicLobbies.length} Live
                    </span>
                    <button
                      type="button"
                      onClick={onRefreshLobbies}
                      disabled={refreshingLobbies}
                      aria-label="Refresh live lobbies"
                      className="min-h-[28px] px-2 rounded-lg bg-white/10 hover:bg-white/18 border border-cyan-300/20 text-[10px] font-bold text-cyan-100 inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-3 h-3 ${refreshingLobbies ? 'animate-spin' : ''}`}
                      />
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Quick nickname bar right inside browser for instant mobile join */}
                <div className="shrink-0 pt-2 flex items-center gap-2">
                  <span className="text-[10px] font-medium text-cyan-100/75 shrink-0">
                    Name
                  </span>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => handleNicknameChange(e.target.value)}
                    maxLength={18}
                    placeholder="Your nickname"
                    className="flex-1 min-h-[32px] px-2.5 rounded-lg bg-[#04232a] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-300"
                  />
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto py-2 flex flex-col gap-1.5">
                  {publicLobbies.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center text-xs text-cyan-100/65 px-3 py-4">
                      <Users className="w-7 h-7 opacity-40 mb-1.5" />
                      <div className="font-semibold text-cyan-50/90">
                        No public rooms open yet
                      </div>
                      <div className="mt-0.5 text-[11px]">
                        Host a lobby to appear here for players worldwide!
                      </div>
                    </div>
                  ) : (
                    publicLobbies.map((lobby) => {
                      const full = lobby.playerCount >= 4;
                      const playing = lobby.status === 'playing';
                      return (
                        <div
                          key={lobby.roomCode}
                          className="rounded-xl bg-[#04232a]/90 border border-white/12 px-2.5 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-display font-bold text-xs sm:text-sm truncate">
                                {lobby.name}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 ${
                                  lobby.matchMode === 'team'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-orange-500/20 text-orange-300'
                                }`}
                              >
                                {lobby.matchMode}
                              </span>
                            </div>
                            <div className="text-[10px] text-cyan-100/70 flex items-center gap-1.5 mt-0.5 font-mono-num">
                              <span>{lobby.hostName}</span>
                              <span>·</span>
                              <span>R{String(lobby.roundId).padStart(2, '0')}</span>
                              <span>·</span>
                              <span className={full ? 'text-rose-300' : 'text-cyan-200'}>
                                {lobby.playerCount}/4
                              </span>
                              <span>·</span>
                              <span className="text-amber-300">{lobby.roomCode}</span>
                            </div>
                          </div>

                          <button
                            disabled={busy || full || playing}
                            onClick={() => void handleJoin(lobby.roomCode)}
                            className="min-h-[34px] px-3 rounded-lg bg-cyan-400 hover:bg-cyan-300 disabled:bg-white/10 disabled:text-white/45 text-[#052930] font-bold text-xs shrink-0 cursor-pointer"
                          >
                            {playing ? 'Live' : full ? 'Full' : 'Join'}
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Quick Code Join bar pinned to bottom */}
                <div className="shrink-0 pt-2 border-t border-white/10 flex items-center gap-1.5">
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) =>
                      setJoinCode(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)
                      )
                    }
                    placeholder="CODE"
                    className="w-24 min-h-[36px] px-2.5 rounded-lg bg-[#04232a] border border-white/15 font-mono-num tracking-[0.2em] text-xs font-bold text-amber-300 focus:outline-none focus:border-cyan-300"
                  />
                  <button
                    disabled={busy || joinCode.length !== 4}
                    onClick={() => void handleJoin(joinCode)}
                    className="flex-1 min-h-[36px] rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/10 disabled:text-white/45 text-slate-950 font-bold text-xs cursor-pointer"
                  >
                    Join by Code
                  </button>
                </div>
              </section>

              {/* Host a Lobby Panel */}
              <section
                className={`${
                  mobileTab === 'host' ? 'flex' : 'hidden sm:flex'
                } mp-host-panel rounded-2xl bg-[#083842]/92 border border-orange-400/25 p-2.5 sm:p-3.5 flex-col gap-1.5 sm:gap-2 min-h-0 overflow-hidden`}
              >
                <div className="shrink-0 flex items-center justify-between">
                  <h2 className="font-display text-sm sm:text-base font-bold flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-orange-400" />
                    Host a Lobby
                  </h2>
                  <span className="text-[10px] font-semibold text-cyan-200/80">
                    No Login Needed
                  </span>
                </div>

                <div className="flex-1 min-h-0 flex flex-col gap-1.5 sm:gap-2 overflow-y-auto pr-0.5">
                  {/* Mode Picker: Team Co-op vs Versus Race */}
                  <div className="grid grid-cols-2 gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setMatchMode('team')}
                      className={`mp-host-control min-h-[38px] px-2 rounded-xl border text-left flex items-center gap-1.5 transition cursor-pointer ${
                        matchMode === 'team'
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                          : 'bg-[#04232a] border-white/12 text-cyan-100/80'
                      }`}
                    >
                      <Users className="w-4 h-4 text-emerald-300 shrink-0" />
                      <div className="leading-tight">
                        <div className="text-xs font-bold">Team Co-op</div>
                        <div className="mp-desc text-[9px] opacity-75">1 shared stream</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMatchMode('versus')}
                      className={`mp-host-control min-h-[38px] px-2 rounded-xl border text-left flex items-center gap-1.5 transition cursor-pointer ${
                        matchMode === 'versus'
                          ? 'bg-orange-500/20 border-orange-400 text-orange-100'
                          : 'bg-[#04232a] border-white/12 text-cyan-100/80'
                      }`}
                    >
                      <Swords className="w-4 h-4 text-orange-300 shrink-0" />
                      <div className="leading-tight">
                        <div className="text-xs font-bold">Versus Race</div>
                        <div className="mp-desc text-[9px] opacity-75">Save the most</div>
                      </div>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 shrink-0">
                    <label className="block">
                      <span className="text-[10px] font-medium text-cyan-100/80">Your Name</span>
                      <input
                        type="text"
                        value={nickname}
                        onChange={(e) => handleNicknameChange(e.target.value)}
                        maxLength={18}
                        className="mp-host-input mt-0.5 w-full min-h-[34px] px-2.5 rounded-lg bg-[#04232a] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-300"
                      />
                    </label>

                    <label className="block">
                      <span className="text-[10px] font-medium text-cyan-100/80">Round</span>
                      <select
                        value={roundId}
                        onChange={(e) => setRoundId(Number(e.target.value))}
                        className="mp-host-input mt-0.5 w-full min-h-[34px] px-2 rounded-lg bg-[#04232a] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-300"
                      >
                        {Array.from(new Set(LEVELS.map((l) => l.subtitle))).map((biomeLabel) => (
                          <optgroup key={biomeLabel} label={biomeLabel}>
                            {LEVELS.filter((l) => l.subtitle === biomeLabel).map((l) => (
                              <option key={l.id} value={l.id}>
                                R{String(l.id).padStart(2, '0')} · {l.name}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block shrink-0">
                    <span className="text-[10px] font-medium text-cyan-100/80">Lobby Name</span>
                    <input
                      type="text"
                      value={lobbyName}
                      onChange={(e) => setLobbyName(e.target.value.slice(0, 32))}
                      placeholder={`${nickname || 'Captain'}'s Stream`}
                      className="mp-host-input mt-0.5 w-full min-h-[34px] px-2.5 rounded-lg bg-[#04232a] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-300"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setIsPublic((v) => !v)}
                    className="mp-host-input shrink-0 min-h-[32px] px-2.5 rounded-lg bg-[#04232a] border border-white/12 flex items-center justify-between text-[11px] font-semibold cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {isPublic ? (
                        <Globe className="w-3.5 h-3.5 text-cyan-300" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      {isPublic ? 'Global Browser' : 'Private (Code)'}
                    </span>
                    <span className={isPublic ? 'text-emerald-300' : 'text-amber-300'}>
                      {isPublic ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>

                <button
                  disabled={busy}
                  onClick={() => void handleCreateLobby()}
                  className="mp-host-submit shrink-0 min-h-[40px] rounded-xl bg-orange-500 hover:bg-orange-400 disabled:opacity-60 text-white font-display font-bold text-sm inline-flex items-center justify-center gap-1.5 shadow-lg transition cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {busy ? 'Creating…' : 'Host Lobby'}
                </button>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
