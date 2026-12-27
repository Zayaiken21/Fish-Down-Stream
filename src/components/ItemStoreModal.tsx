import React from 'react';
import { Check, Coins, Lock, Package, Sparkles, X } from 'lucide-react';
import {
  BIOME_LOADOUTS,
  MAX_TOOL_SLOTS,
  SLOT_UNLOCK_COSTS,
  TOOL_META,
  TOOL_ORDER,
  type BiomeId,
  type SaveData,
  type ToolId,
} from '../game/types';
import { ToolIcon } from './ToolIcon';

interface ItemStoreModalProps {
  open: boolean;
  save: SaveData;
  activeBiome: BiomeId;
  onClose: () => void;
  onUnlockSlot: () => void;
  onUnlockTool: (toolId: ToolId) => void;
  onBuyToolPack: (toolId: ToolId) => void;
  onToggleAutoBiome: (auto: boolean) => void;
  onToggleEquipTool: (toolId: ToolId) => void;
}

export const ItemStoreModal: React.FC<ItemStoreModalProps> = ({
  open,
  save,
  activeBiome,
  onClose,
  onUnlockSlot,
  onUnlockTool,
  onBuyToolPack,
  onToggleAutoBiome,
  onToggleEquipTool,
}) => {
  if (!open) return null;

  const nextSlot = save.maxSlots + 1;
  const nextSlotCost = SLOT_UNLOCK_COSTS[nextSlot];
  const canUnlockSlot = nextSlot <= MAX_TOOL_SLOTS && nextSlotCost !== undefined;
  const canAffordSlot = canUnlockSlot && save.coins >= nextSlotCost;

  const biomeRecommended = BIOME_LOADOUTS[activeBiome] ?? TOOL_ORDER;
  const effectiveEquipped: ToolId[] = save.autoBiomeLoadout
    ? [
        ...biomeRecommended.filter((t) => save.unlockedTools.includes(t)),
        ...save.unlockedTools.filter((t) => !biomeRecommended.includes(t)),
      ].slice(0, save.maxSlots)
    : save.equippedTools.filter((t) => save.unlockedTools.includes(t)).slice(0, save.maxSlots);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02171d]/80 backdrop-blur-sm p-2.5 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Item Store"
    >
      <div
        className="w-full max-w-3xl max-h-[88dvh] flex flex-col rounded-2xl bg-[#062d36]/95 border border-cyan-300/30 text-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 px-4 py-3 border-b border-cyan-300/18 bg-[#041f27]/80 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-teal-500 flex items-center justify-center text-[#04242b] shrink-0">
              <Package className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-extrabold leading-tight truncate">
                Item Store & Loadout
              </h2>
              <p className="text-[11px] text-cyan-100/70 truncate">
                Unlock gear, extra slots, and pre-pack refills
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-400/15 border border-amber-300/35 text-amber-300 font-mono-num text-xs sm:text-sm font-bold">
              <Coins className="w-3.5 h-3.5" />
              {save.coins}
            </div>
            <button
              onClick={onClose}
              aria-label="Close Store"
              className="min-h-[34px] min-w-[34px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-4 space-y-3">
          {/* Loadout Slots Panel */}
          <div className="rounded-xl bg-[#042129]/85 border border-cyan-300/20 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs sm:text-sm font-display font-bold text-white">
                  Loadout Slots ({save.maxSlots}/{MAX_TOOL_SLOTS})
                </div>
                <div className="text-[10px] sm:text-[11px] text-cyan-100/70">
                  {save.autoBiomeLoadout
                    ? 'Auto-rotates the best items for each biome'
                    : 'Using your custom chosen dock items'}
                </div>
              </div>

              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/10 text-[11px] font-bold">
                <button
                  onClick={() => onToggleAutoBiome(true)}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap ${
                    save.autoBiomeLoadout
                      ? 'bg-cyan-400 text-[#052930]'
                      : 'text-cyan-100/80 hover:text-white'
                  }`}
                >
                  Auto Biome
                </button>
                <button
                  onClick={() => onToggleAutoBiome(false)}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer whitespace-nowrap ${
                    !save.autoBiomeLoadout
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-cyan-100/80 hover:text-white'
                  }`}
                >
                  Custom
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {Array.from({ length: MAX_TOOL_SLOTS }, (_, idx) => {
                const slotNum = idx + 1;
                const unlocked = slotNum <= save.maxSlots;
                const toolId = unlocked ? effectiveEquipped[idx] : undefined;
                const isNext = slotNum === nextSlot;

                if (unlocked) {
                  return (
                    <div
                      key={slotNum}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-300/35 text-xs font-semibold min-w-[82px]"
                    >
                      {toolId ? (
                        <>
                          <span style={{ color: TOOL_META[toolId].accent }}>
                            <ToolIcon tool={toolId} className="w-3.5 h-3.5" />
                          </span>
                          <span className="truncate text-[11px]">{TOOL_META[toolId].name}</span>
                        </>
                      ) : (
                        <span className="text-[10px] text-cyan-200/50">Slot {slotNum}</span>
                      )}
                    </div>
                  );
                }

                if (isNext && nextSlotCost !== undefined) {
                  return (
                    <button
                      key={slotNum}
                      onClick={onUnlockSlot}
                      disabled={!canAffordSlot}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition ${
                        canAffordSlot
                          ? 'bg-gradient-to-r from-amber-400/25 to-orange-400/25 border-amber-300/60 text-amber-200 hover:from-amber-400/35 hover:to-orange-400/35 cursor-pointer'
                          : 'bg-white/5 border-white/15 text-white/40 cursor-not-allowed'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      <span>Slot {slotNum}</span>
                      <span className="font-mono-num text-amber-300">{nextSlotCost}c</span>
                    </button>
                  );
                }

                return (
                  <div
                    key={slotNum}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/5 border border-dashed border-white/15 text-[10px] text-white/35"
                  >
                    <Lock className="w-3 h-3" />
                    Slot {slotNum}
                  </div>
                );
              })}
            </div>
          </div>

          {/* All 11 Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {TOOL_ORDER.map((toolId) => {
              const meta = TOOL_META[toolId];
              const isUnlocked = save.unlockedTools.includes(toolId);
              const isEquipped = save.autoBiomeLoadout
                ? effectiveEquipped.includes(toolId)
                : save.equippedTools.includes(toolId);
              const inCurrentBiome = biomeRecommended.includes(toolId);
              const reserveCount = save.reserveTools[toolId] ?? 0;
              const canUnlock = !isUnlocked && save.coins >= meta.unlockCost;
              const canBuyPack = isUnlocked && save.coins >= meta.packCost;
              const fullSlots =
                !save.autoBiomeLoadout && !isEquipped && save.equippedTools.length >= save.maxSlots;

              return (
                <div
                  key={toolId}
                  className={`rounded-xl border p-2.5 flex flex-col justify-between gap-2 transition ${
                    isUnlocked
                      ? isEquipped
                        ? 'bg-[#083842] border-cyan-300/50 shadow'
                        : 'bg-[#072f38] border-white/15'
                      : 'bg-[#041f27]/85 border-amber-300/25'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-white/15"
                          style={{
                            backgroundColor: `${meta.accent}24`,
                            color: meta.accent,
                          }}
                        >
                          <ToolIcon tool={toolId} className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-display font-bold text-xs sm:text-sm leading-tight truncate">
                            {meta.name}
                          </div>
                          <div className="text-[10px] text-cyan-200/70 truncate">
                            {meta.biomeHint}
                          </div>
                        </div>
                      </div>

                      {inCurrentBiome && isUnlocked && (
                        <span className="shrink-0 px-1.5 py-0.5 rounded-md bg-cyan-400/15 border border-cyan-300/30 text-[9px] font-bold text-cyan-200">
                          Biome
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-snug text-cyan-50/80">
                      {meta.shortDesc}
                    </p>
                  </div>

                  {isUnlocked ? (
                    <div className="flex items-center gap-1.5 pt-1 border-t border-white/10">
                      <button
                        onClick={() => onToggleEquipTool(toolId)}
                        disabled={fullSlots}
                        className={`flex-1 min-h-[30px] px-2 rounded-lg text-[10px] sm:text-[11px] font-bold inline-flex items-center justify-center gap-1 transition whitespace-nowrap ${
                          isEquipped
                            ? 'bg-cyan-400 text-[#052930] cursor-pointer hover:bg-cyan-300'
                            : fullSlots
                              ? 'bg-white/5 text-white/35 cursor-not-allowed'
                              : 'bg-white/10 text-white hover:bg-white/20 cursor-pointer'
                        }`}
                      >
                        {isEquipped && <Check className="w-3 h-3" />}
                        {isEquipped ? 'Equipped' : 'Equip'}
                      </button>

                      <button
                        onClick={() => onBuyToolPack(toolId)}
                        disabled={!canBuyPack}
                        title={`Pre-pack +${meta.packQty} ${meta.name} for your next round`}
                        className={`flex-1 min-h-[30px] px-2 rounded-lg text-[10px] sm:text-[11px] font-bold inline-flex items-center justify-center gap-1 transition whitespace-nowrap ${
                          canBuyPack
                            ? 'bg-amber-400/20 border border-amber-300/50 text-amber-200 hover:bg-amber-400/30 cursor-pointer'
                            : 'bg-white/5 border border-white/10 text-white/35 cursor-not-allowed'
                        }`}
                      >
                        <span>
                          +{meta.packQty} · {meta.packCost}c
                        </span>
                      </button>

                      {reserveCount > 0 && (
                        <span
                          title={`${reserveCount} pre-packed for next round`}
                          className="shrink-0 px-1.5 min-h-[30px] inline-flex items-center rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-mono-num text-[10px] font-bold"
                        >
                          x{reserveCount}
                        </span>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => onUnlockTool(toolId)}
                      disabled={!canUnlock}
                      className={`w-full min-h-[32px] px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                        canUnlock
                          ? 'bg-gradient-to-r from-orange-400 to-amber-400 text-[#052930] hover:from-orange-300 hover:to-amber-300 cursor-pointer shadow'
                          : 'bg-white/8 text-white/40 border border-white/10 cursor-not-allowed'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Unlock · {meta.unlockCost} coins
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-center text-[10px] sm:text-[11px] text-cyan-100/65 px-2">
            Mid-round refill prices rise each time you restock on the same map — pre-packing saves coins!
          </p>
        </div>
      </div>
    </div>
  );
};
