import React, { useState } from 'react';
import { ArrowLeft, Copy, Check, Users, Radio, Play } from 'lucide-react';
import { createHostRoomDraft } from '../game/multiplayer';
import { LEVELS } from '../game/levels';
import type { GameMode, HostRoomConfig } from '../game/types';

interface MultiplayerViewProps {
  onBack: () => void;
  onStartLocalHostPreview: (roundId: number, mode: GameMode) => void;
}

export const MultiplayerView: React.FC<MultiplayerViewProps> = ({
  onBack,
  onStartLocalHostPreview,
}) => {
  const [hostName, setHostName] = useState('Captain');
  const [room, setRoom] = useState<HostRoomConfig>(() =>
    createHostRoomDraft('Captain', 'adventure', 1)
  );
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  const handleRegenerate = () => {
    setRoom(createHostRoomDraft(hostName, room.mode, room.selectedRoundId));
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(room.roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="h-dvh overflow-y-auto bg-[#052930] text-white flex flex-col">
      <header className="pt-safe px-3 sm:px-5 h-12 sm:h-14 flex items-center justify-between border-b border-white/10 shrink-0 sticky top-0 z-10 bg-[#052930]/95 backdrop-blur-md">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[38px] px-2 -ml-1.5 text-cyan-100 hover:text-white text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          Back
        </button>
        <div className="font-display font-bold text-base sm:text-lg">Host Lobby</div>
        <div className="w-12" />
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-8 pb-safe">
        <div className="max-w-2xl">
          <h1 className="font-display text-xl sm:text-3xl font-extrabold tracking-tight">
            Single-Host Co-op &amp; Race
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-cyan-100/75 leading-relaxed">
            Every tool action already routes through a single host command pipeline so you can
            connect online play later without changing gameplay or GitHub Pages hosting.
          </p>
        </div>

        <div className="mt-4 sm:mt-6 grid gap-3.5 sm:gap-5 md:grid-cols-2">
          {/* Host Setup */}
          <section className="rounded-2xl bg-[#083842] border border-cyan-300/20 p-4 sm:p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Radio className="w-5 h-5 text-cyan-300" />
                Host a Game
              </h2>
              <span className="text-xs text-cyan-200/75 font-medium">Up to 4 players</span>
            </div>

            <div className="rounded-xl bg-[#04232a] p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-cyan-200/70">Room Code</div>
                <div className="font-mono-num text-3xl font-bold tracking-[0.2em] text-amber-300 mt-0.5">
                  {room.roomCode}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="min-h-[40px] px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={handleRegenerate}
                  className="min-h-[40px] px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold cursor-pointer"
                >
                  New
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-cyan-100/80">Host Name</span>
                <input
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  maxLength={18}
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#04232a] border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-300"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-cyan-100/80">Starting Round</span>
                <select
                  value={room.selectedRoundId}
                  onChange={(e) =>
                    setRoom((r) => ({ ...r, selectedRoundId: Number(e.target.value) }))
                  }
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#04232a] border border-white/15 text-sm text-white focus:outline-none focus:border-cyan-300"
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl.id} value={lvl.id}>
                      {String(lvl.id).padStart(2, '0')}. {lvl.name} ({lvl.totalFish} fish)
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              onClick={() => onStartLocalHostPreview(room.selectedRoundId, 'adventure')}
              className="mt-auto min-h-[48px] rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Test Round as Host
            </button>
          </section>

          {/* Join & Architecture Info */}
          <section className="rounded-2xl bg-[#083842] border border-white/12 p-6 flex flex-col gap-5">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-300" />
              Join a Host
            </h2>

            <div className="space-y-3">
              <label className="block">
                <span className="text-xs font-medium text-cyan-100/80">Enter 4-Letter Code</span>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 4))}
                  placeholder="ABCD"
                  className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#04232a] border border-white/15 font-mono-num tracking-[0.2em] text-base text-white focus:outline-none focus:border-cyan-300"
                />
              </label>
              <button
                disabled
                className="w-full min-h-[46px] rounded-xl bg-white/10 text-white/50 text-sm font-semibold cursor-not-allowed"
              >
                Online Joining Coming Next
              </button>
            </div>

            <div className="pt-4 border-t border-white/10 text-sm text-cyan-100/75 space-y-2 leading-relaxed">
              <div className="font-semibold text-white">Ready for single-host networking:</div>
              <p>
                Every bomb, plant, harpoon, fan, freeze, vortex, and net runs through one
                authoritative command handler so one browser host can stream state to invited
                friends once you connect PeerJS or a WebSocket relay.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
