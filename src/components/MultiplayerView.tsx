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
    <div className="fixed inset-0 h-dvh w-full overflow-hidden bg-[#052930] text-white flex flex-col select-none">
      <header className="pt-safe pl-safe pr-safe shrink-0 z-10 bg-[#041f27]/95 border-b border-cyan-300/15 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 sm:px-5 h-10 sm:h-11 flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[34px] px-1.5 -ml-1 text-cyan-100 hover:text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="font-display font-bold text-sm sm:text-base">Host Lobby</div>
          <div className="w-12" />
        </div>
      </header>

      <main className="flex-1 min-h-0 max-w-4xl w-full mx-auto px-2.5 sm:px-5 py-2 sm:py-4 pb-safe pl-safe pr-safe flex flex-col justify-center overflow-hidden">
        <div className="mp-grid">
          {/* Host Setup */}
          <section className="rounded-2xl bg-[#083842] border border-cyan-300/20 p-3 sm:p-4 flex flex-col gap-2 sm:gap-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-sm sm:text-lg font-bold flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-cyan-300" />
                Host a Game
              </h2>
              <span className="text-[10px] sm:text-xs text-cyan-200/75 font-medium">Up to 4</span>
            </div>

            <div className="rounded-xl bg-[#04232a] px-3 py-2 flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] text-cyan-200/70">Room Code</div>
                <div className="font-mono-num text-xl sm:text-2xl font-bold tracking-[0.2em] text-amber-300 leading-tight">
                  {room.roomCode}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  className="min-h-[34px] px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={handleRegenerate}
                  className="min-h-[34px] px-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold cursor-pointer"
                >
                  New
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[10px] font-medium text-cyan-100/80">Host Name</span>
                <input
                  type="text"
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  maxLength={18}
                  className="mt-0.5 w-full min-h-[36px] px-2.5 rounded-lg bg-[#04232a] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-300"
                />
              </label>

              <label className="block">
                <span className="text-[10px] font-medium text-cyan-100/80">Start Round</span>
                <select
                  value={room.selectedRoundId}
                  onChange={(e) =>
                    setRoom((r) => ({ ...r, selectedRoundId: Number(e.target.value) }))
                  }
                  className="mt-0.5 w-full min-h-[36px] px-2 rounded-lg bg-[#04232a] border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-300"
                >
                  {LEVELS.map((lvl) => (
                    <option key={lvl.id} value={lvl.id}>
                      R{String(lvl.id).padStart(2, '0')} · {lvl.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <button
              onClick={() => onStartLocalHostPreview(room.selectedRoundId, 'adventure')}
              className="mt-auto min-h-[40px] rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Test Round as Host
            </button>
          </section>

          {/* Join a Host */}
          <section className="rounded-2xl bg-[#083842] border border-white/12 p-3 sm:p-4 flex flex-col gap-2 sm:gap-3">
            <h2 className="font-display text-sm sm:text-lg font-bold flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-300" />
              Join a Host
            </h2>

            <label className="block">
              <span className="text-[10px] font-medium text-cyan-100/80">4-Letter Code</span>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 4))}
                placeholder="ABCD"
                className="mt-0.5 w-full min-h-[38px] px-3 rounded-lg bg-[#04232a] border border-white/15 font-mono-num tracking-[0.2em] text-sm text-white focus:outline-none focus:border-cyan-300"
              />
            </label>

            <button
              disabled
              className="w-full min-h-[38px] rounded-xl bg-white/10 text-white/55 text-xs font-semibold cursor-not-allowed"
            >
              Online Joining Coming Next
            </button>

            <p className="mp-desc pt-2 border-t border-white/10 text-[11px] sm:text-xs text-cyan-100/75 leading-snug">
              All 7 tools route through one authoritative host command pipeline, ready for PeerJS or
              WebSocket relay play later.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};
