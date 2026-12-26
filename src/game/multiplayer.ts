import type { GameMode, HostRoomConfig, PlayerCommand } from './types';

const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PLAYER_COLORS = ['#f97316', '#38bdf8', '#10b981', '#a78bfa'];

export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
  }
  return code;
}

export function createHostRoomDraft(
  hostName: string,
  mode: GameMode,
  selectedRoundId: number
): HostRoomConfig {
  return {
    roomCode: generateRoomCode(),
    mode,
    selectedRoundId,
    hostName: hostName.trim() || 'Host Captain',
    maxPlayers: 4,
    players: [
      {
        id: 'host-local',
        name: hostName.trim() || 'Host Captain',
        role: 'host',
        color: PLAYER_COLORS[0],
        ready: true,
      },
    ],
  };
}

/**
 * Transport contract for connecting a future single-host WebRTC / PeerJS /
 * WebSocket relay without rewriting the core physics engine.
 */
export interface MultiplayerTransport {
  readonly isConnected: boolean;
  readonly isHost: boolean;
  sendCommand: (command: PlayerCommand) => void;
  onCommand: (handler: (command: PlayerCommand) => void) => () => void;
  disconnect: () => void;
}

export function createLocalCommandId(playerId: string, tick: number): string {
  return `${playerId}-${tick}-${Math.random().toString(36).slice(2, 7)}`;
}
