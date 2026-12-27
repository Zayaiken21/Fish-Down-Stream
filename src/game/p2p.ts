import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getDocsFromServer,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, getOrCreatePlayerId, handleFirestoreError, OperationType } from './firebase';
import { generateRoomCode } from './multiplayer';
import type {
  LobbyDoc,
  LobbyPlayerDoc,
  LobbyStatus,
  MatchMode,
  PeerLinkInfo,
  PeerLinkState,
  PlayerCommand,
  RemoteCursor,
  TeamHostSyncState,
  ToolId,
  VersusPlayerStat,
} from './types';

export const PLAYER_COLORS = ['#f97316', '#38bdf8', '#10b981', '#a78bfa'];

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' },
    { urls: 'stun:global.stun.twilio.com:3478' },
  ],
  iceCandidatePoolSize: 4,
  bundlePolicy: 'max-bundle',
};

function tsToMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function sanitizeName(raw: string, fallback: string, maxLen: number): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, maxLen);
  return cleaned || fallback;
}

function mapLobbyDoc(id: string, data: Record<string, unknown>): LobbyDoc {
  return {
    roomCode: typeof data.roomCode === 'string' ? data.roomCode : id,
    name: typeof data.name === 'string' ? data.name : `${data.hostName ?? 'Captain'}'s Stream`,
    hostId: typeof data.hostId === 'string' ? data.hostId : '',
    hostName: typeof data.hostName === 'string' ? data.hostName : 'Host',
    matchMode: data.matchMode === 'versus' ? 'versus' : 'team',
    roundId: typeof data.roundId === 'number' ? Math.max(1, Math.min(46, Math.round(data.roundId))) : 1,
    status:
      data.status === 'playing' || data.status === 'finished' ? data.status : 'waiting',
    maxPlayers: 4,
    playerCount: typeof data.playerCount === 'number' ? data.playerCount : 1,
    isPublic: data.isPublic !== false,
    createdAtMs: tsToMs(data.createdAt),
    updatedAtMs: tsToMs(data.updatedAt),
  };
}

function mapPlayerDoc(id: string, data: Record<string, unknown>): LobbyPlayerDoc {
  return {
    uid: typeof data.uid === 'string' ? data.uid : id,
    lobbyId: typeof data.lobbyId === 'string' ? data.lobbyId : '',
    name: typeof data.name === 'string' ? data.name : 'Angler',
    color:
      typeof data.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(data.color)
        ? data.color
        : PLAYER_COLORS[0],
    role: data.role === 'host' ? 'host' : 'guest',
    team: data.team === 'cyan' ? 'cyan' : 'gold',
    ready: Boolean(data.ready),
    savedFish: typeof data.savedFish === 'number' ? data.savedFish : 0,
    score: typeof data.score === 'number' ? data.score : 0,
    outcome:
      data.outcome === 'won' || data.outcome === 'lost' ? data.outcome : 'playing',
  };
}

// ---------- GLOBAL LOBBY DIRECTORY (FIRESTORE) ----------

function processLobbyDocs(
  docs: Array<{ id: string; data: () => unknown }>
): LobbyDoc[] {
  const now = Date.now();
  const waitingCutoff = now - 45 * 60 * 1000; // Active hosted rooms stay fresh with 20s heartbeats
  const playingCutoff = now - 3 * 60 * 60 * 1000;
  return docs
    .map((d) => mapLobbyDoc(d.id, d.data() as Record<string, unknown>))
    .filter((l) => {
      if (l.status === 'finished') return false;
      const cutoff = l.status === 'waiting' ? waitingCutoff : playingCutoff;
      // Allow slight clock skew so brand-new hosted rooms ALWAYS show immediately
      return l.updatedAtMs >= cutoff || l.createdAtMs >= cutoff;
    })
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'waiting' ? -1 : 1;
      if (b.updatedAtMs !== a.updatedAtMs) return b.updatedAtMs - a.updatedAtMs;
      return b.createdAtMs - a.createdAtMs;
    });
}

export function subscribePublicLobbies(
  onUpdate: (lobbies: LobbyDoc[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'lobbies';
  // Use a generous cap (no composite index needed) so new hosted rooms are never hidden behind old ones
  const q = query(collection(db, path), where('isPublic', '==', true), limit(100));
  return onSnapshot(
    q,
    { includeMetadataChanges: false },
    (snap) => {
      onUpdate(processLobbyDocs(snap.docs));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped as Error);
      }
    }
  );
}

/**
 * Forces a fresh read directly from the Firestore server (bypassing stale mobile caches).
 */
export async function fetchPublicLobbiesOnce(): Promise<LobbyDoc[]> {
  const path = 'lobbies';
  const q = query(collection(db, path), where('isPublic', '==', true), limit(100));
  try {
    const snap = await getDocsFromServer(q);
    return processLobbyDocs(snap.docs);
  } catch (error) {
    // Fallback to normal getDocs if briefly offline
    try {
      const snap = await getDocs(q);
      return processLobbyDocs(snap.docs);
    } catch {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }
}

/**
 * Forces a fresh read of a lobby's players directly from Firestore server.
 */
export async function fetchLobbyPlayersOnce(roomCode: string): Promise<LobbyPlayerDoc[]> {
  const code = roomCode.toUpperCase();
  const q = query(
    collection(db, 'lobbies', code, 'players'),
    where('lobbyId', '==', code),
    limit(8)
  );
  const snap = await getDocsFromServer(q);
  return snap.docs
    .map((d) => mapPlayerDoc(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => {
      if (a.role !== b.role) return a.role === 'host' ? -1 : 1;
      return a.uid.localeCompare(b.uid);
    });
}

/**
 * Lightweight heartbeat ping sent by the host so live lobbies stay pinned at the top
 * for every device worldwide.
 */
export async function touchLobbyHeartbeat(roomCode: string): Promise<void> {
  if (!roomCode) return;
  const code = roomCode.toUpperCase();
  try {
    await updateDoc(doc(db, 'lobbies', code), {
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal keepalive failure
  }
}

export function subscribeLobby(
  roomCode: string,
  onUpdate: (lobby: LobbyDoc | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const code = roomCode.toUpperCase();
  const path = `lobbies/${code}`;
  return onSnapshot(
    doc(db, 'lobbies', code),
    (snap) => {
      if (!snap.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(mapLobbyDoc(snap.id, snap.data() as Record<string, unknown>));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError?.(wrapped as Error);
      }
    }
  );
}

export function subscribeLobbyPlayers(
  roomCode: string,
  onUpdate: (players: LobbyPlayerDoc[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const code = roomCode.toUpperCase();
  const path = `lobbies/${code}/players`;
  const q = query(
    collection(db, 'lobbies', code, 'players'),
    where('lobbyId', '==', code),
    limit(8)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => mapPlayerDoc(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => {
          if (a.role !== b.role) return a.role === 'host' ? -1 : 1;
          return a.uid.localeCompare(b.uid);
        });
      onUpdate(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError?.(wrapped as Error);
      }
    }
  );
}

export async function createHostedLobby(opts: {
  lobbyName: string;
  hostName: string;
  matchMode: MatchMode;
  roundId: number;
  isPublic: boolean;
}): Promise<string> {
  const myUid = getOrCreatePlayerId();
  const safeHostName = sanitizeName(opts.hostName, 'Captain', 20);
  const safeLobbyName = sanitizeName(opts.lobbyName, `${safeHostName}'s Stream`, 36);
  const roundId = Math.max(1, Math.min(46, Math.round(opts.roundId)));

  // Pick a unique 4-letter uppercase room code
  let roomCode = generateRoomCode();
  for (let i = 0; i < 6; i++) {
    const existing = await getDoc(doc(db, 'lobbies', roomCode)).catch(() => null);
    if (!existing || !existing.exists()) break;
    roomCode = generateRoomCode();
  }

  const batch = writeBatch(db);
  const lobbyRef = doc(db, 'lobbies', roomCode);
  const hostSeatRef = doc(db, 'lobbies', roomCode, 'players', myUid);

  batch.set(lobbyRef, {
    roomCode,
    name: safeLobbyName,
    hostId: myUid,
    hostName: safeHostName.slice(0, 24),
    matchMode: opts.matchMode,
    roundId,
    status: 'waiting',
    maxPlayers: 4,
    playerCount: 1,
    isPublic: opts.isPublic,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    startedAt: null,
  });

  batch.set(hostSeatRef, {
    uid: myUid,
    lobbyId: roomCode,
    name: safeHostName,
    color: PLAYER_COLORS[0],
    role: 'host',
    team: 'gold',
    ready: true,
    savedFish: 0,
    score: 0,
    outcome: 'playing',
    joinedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return roomCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `lobbies/${roomCode}`);
  }
}

export async function joinHostedLobby(rawCode: string, playerName: string): Promise<string> {
  const myUid = getOrCreatePlayerId();

  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length !== 4) throw new Error('Enter a valid 4-character room code.');

  const lobbyRef = doc(db, 'lobbies', code);
  let lobbySnap;
  try {
    lobbySnap = await getDoc(lobbyRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `lobbies/${code}`);
  }

  if (!lobbySnap.exists()) {
    throw new Error(`Room ${code} was not found.`);
  }

  const lobby = mapLobbyDoc(lobbySnap.id, lobbySnap.data() as Record<string, unknown>);
  const playerRef = doc(db, 'lobbies', code, 'players', myUid);
  const existingSeat = await getDoc(playerRef).catch(() => null);

  // Rejoin smoothly if seat already exists
  if (existingSeat && existingSeat.exists()) {
    await updateDoc(playerRef, {
      name: sanitizeName(playerName, 'Angler', 20),
      updatedAt: serverTimestamp(),
    }).catch(() => {});
    return code;
  }

  if (lobby.status !== 'waiting') {
    throw new Error('This match is already underway.');
  }
  if (lobby.playerCount >= 4) {
    throw new Error('This lobby is full (4/4 players).');
  }

  const currentPlayersSnap = await getDocs(
    query(collection(db, 'lobbies', code, 'players'), where('lobbyId', '==', code), limit(6))
  );
  const usedColors = new Set(
    currentPlayersSnap.docs.map((d) => String((d.data() as Record<string, unknown>).color ?? ''))
  );
  const color = PLAYER_COLORS.find((c) => !usedColors.has(c)) ?? PLAYER_COLORS[currentPlayersSnap.size % 4];
  const safeName = sanitizeName(playerName, 'Angler', 20);

  const batch = writeBatch(db);
  batch.set(playerRef, {
    uid: myUid,
    lobbyId: code,
    name: safeName,
    color,
    role: 'guest',
    team: currentPlayersSnap.size % 2 === 0 ? 'gold' : 'cyan',
    ready: true,
    savedFish: 0,
    score: 0,
    outcome: 'playing',
    joinedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.update(lobbyRef, {
    playerCount: increment(1),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return code;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `lobbies/${code}`);
  }
}

export async function leaveHostedLobby(roomCode: string, isHost: boolean): Promise<void> {
  const myUid = getOrCreatePlayerId();
  if (!roomCode) return;
  const code = roomCode.toUpperCase();

  try {
    if (isHost) {
      // Remove player seats & close lobby doc
      const playersSnap = await getDocs(
        query(collection(db, 'lobbies', code, 'players'), where('lobbyId', '==', code), limit(8))
      );
      const batch = writeBatch(db);
      for (const p of playersSnap.docs) batch.delete(p.ref);
      batch.delete(doc(db, 'lobbies', code));
      await batch.commit();
    } else {
      const batch = writeBatch(db);
      batch.delete(doc(db, 'lobbies', code, 'players', myUid));
      batch.update(doc(db, 'lobbies', code), {
        playerCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `lobbies/${code}`);
  }
}

export async function updateLobbySettings(
  roomCode: string,
  patch: Partial<{ name: string; matchMode: MatchMode; roundId: number; isPublic: boolean; status: LobbyStatus }>
): Promise<void> {
  const code = roomCode.toUpperCase();
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.name !== undefined) payload.name = sanitizeName(patch.name, 'Down Stream Lobby', 36);
  if (patch.matchMode !== undefined) payload.matchMode = patch.matchMode;
  if (patch.roundId !== undefined) payload.roundId = Math.max(1, Math.min(46, Math.round(patch.roundId)));
  if (patch.isPublic !== undefined) payload.isPublic = patch.isPublic;
  if (patch.status !== undefined) payload.status = patch.status;
  try {
    await updateDoc(doc(db, 'lobbies', code), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `lobbies/${code}`);
  }
}

export async function hostStartLobbyMatch(
  roomCode: string,
  players: LobbyPlayerDoc[],
  roundId?: number
): Promise<void> {
  const code = roomCode.toUpperCase();
  const batch = writeBatch(db);
  const lobbyUpdate: Record<string, unknown> = {
    status: 'playing',
    startedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (roundId !== undefined) {
    lobbyUpdate.roundId = Math.max(1, Math.min(46, Math.round(roundId)));
  }
  batch.update(doc(db, 'lobbies', code), lobbyUpdate);

  for (const p of players) {
    batch.update(doc(db, 'lobbies', code, 'players', p.uid), {
      savedFish: 0,
      score: 0,
      outcome: 'playing',
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `lobbies/${code}`);
  }
}

export async function hostReturnToLobby(roomCode: string, roundId?: number): Promise<void> {
  const code = roomCode.toUpperCase();
  const payload: Record<string, unknown> = {
    status: 'waiting',
    updatedAt: serverTimestamp(),
  };
  if (roundId !== undefined) {
    payload.roundId = Math.max(1, Math.min(46, Math.round(roundId)));
  }
  try {
    await updateDoc(doc(db, 'lobbies', code), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `lobbies/${code}`);
  }
}

export async function updateMyLobbyPlayer(
  roomCode: string,
  patch: Partial<{ ready: boolean; savedFish: number; score: number; outcome: 'playing' | 'won' | 'lost'; name: string }>
): Promise<void> {
  const myUid = getOrCreatePlayerId();
  const code = roomCode.toUpperCase();
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.ready !== undefined) payload.ready = patch.ready;
  if (patch.name !== undefined) payload.name = sanitizeName(patch.name, 'Angler', 20);
  if (patch.savedFish !== undefined) payload.savedFish = Math.max(0, Math.min(500, Math.round(patch.savedFish)));
  if (patch.score !== undefined) payload.score = Math.max(0, Math.min(10000000, Math.round(patch.score)));
  if (patch.outcome !== undefined) payload.outcome = patch.outcome;
  try {
    await updateDoc(doc(db, 'lobbies', code, 'players', myUid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `lobbies/${code}/players/${myUid}`);
  }
}

// ---------- FULL-MESH WEBRTC P2P ENGINE (UP TO 4 PLAYERS) ----------

export type P2PMessage =
  | { type: 'cmd'; cmd: PlayerCommand }
  | { type: 'buy-tool'; tool: ToolId; qty: number; buyerId: string; buyerName: string }
  | { type: 'cursor'; cursor: Omit<RemoteCursor, 'updatedAt'> }
  | { type: 'host-sync'; state: TeamHostSyncState }
  | { type: 'stats'; stat: VersusPlayerStat }
  | { type: 'match-start'; roundId: number; matchMode: MatchMode; ts: number }
  | { type: 'match-lobby'; roundId: number }
  | { type: 'start-rush'; byUid: string }
  | { type: 'ping'; ts: number }
  | { type: 'pong'; ts: number };

interface PeerEntry {
  uid: string;
  pc: RTCPeerConnection;
  gameChannel: RTCDataChannel | null;
  telemetryChannel: RTCDataChannel | null;
  pendingIce: RTCIceCandidateInit[];
  state: PeerLinkState;
  pingMs: number | null;
  reconnectTimer: number | null;
  reconnectAttempts: number;
}

export interface P2PMeshCallbacks {
  onPeersChange?: (peers: Record<string, PeerLinkInfo>) => void;
  onCommand?: (cmd: PlayerCommand) => void;
  onBuyTool?: (tool: ToolId, qty: number, buyerId: string, buyerName: string) => void;
  onCursor?: (cursor: RemoteCursor) => void;
  onHostSync?: (state: TeamHostSyncState) => void;
  onVersusStat?: (stat: VersusPlayerStat) => void;
  onMatchStart?: (roundId: number, matchMode: MatchMode) => void;
  onMatchReturnLobby?: (roundId: number) => void;
  onStartRush?: (byUid: string) => void;
}

export class P2PMeshManager {
  readonly roomCode: string;
  readonly myUid: string;
  readonly isHost: boolean;

  private peers = new Map<string, PeerEntry>();
  private unsubSignals: Unsubscribe | null = null;
  private pingTimer: number | null = null;
  private destroyed = false;
  private callbacks: P2PMeshCallbacks;

  constructor(roomCode: string, myUid: string, isHost: boolean, callbacks: P2PMeshCallbacks) {
    this.roomCode = roomCode.toUpperCase();
    this.myUid = myUid;
    this.isHost = isHost;
    this.callbacks = callbacks;

    this.subscribeIncomingSignals();
    this.pingTimer = window.setInterval(() => this.sendPings(), 1500);
  }

  public updateCallbacks(callbacks: P2PMeshCallbacks) {
    this.callbacks = callbacks;
  }

  public syncMemberUids(memberUids: string[]) {
    if (this.destroyed) return;
    const remoteSet = new Set(memberUids.filter((id) => id !== this.myUid));

    // Close peers who left
    for (const [uid] of this.peers) {
      if (!remoteSet.has(uid)) {
        this.closePeer(uid);
      }
    }

    // Open direct P2P links with every other player in lobby
    for (const uid of remoteSet) {
      if (!this.peers.has(uid)) {
        this.createPeer(uid, this.myUid > uid);
      }
    }
    this.emitPeerInfo();
  }

  public getPeerInfos(): Record<string, PeerLinkInfo> {
    const out: Record<string, PeerLinkInfo> = {};
    for (const [uid, entry] of this.peers) {
      out[uid] = { uid, state: entry.state, pingMs: entry.pingMs };
    }
    return out;
  }

  public reconnectAllPeers() {
    if (this.destroyed) return;
    for (const entry of this.peers.values()) {
      if (entry.pc.connectionState !== 'connected') {
        entry.reconnectAttempts = 0;
        entry.state = 'reconnecting';
        this.scheduleIceRestart(entry);
      }
    }
    this.emitPeerInfo();
  }

  public broadcastGame(msg: P2PMessage) {
    const raw = JSON.stringify(msg);
    for (const entry of this.peers.values()) {
      if (entry.gameChannel && entry.gameChannel.readyState === 'open') {
        try {
          entry.gameChannel.send(raw);
        } catch {
          // Ignore transient send error while reconnecting
        }
      }
    }
  }

  public broadcastTelemetry(msg: P2PMessage) {
    const raw = JSON.stringify(msg);
    for (const entry of this.peers.values()) {
      const ch = entry.telemetryChannel?.readyState === 'open' ? entry.telemetryChannel : entry.gameChannel;
      if (ch && ch.readyState === 'open') {
        try {
          ch.send(raw);
        } catch {
          // Ignore transient send error
        }
      }
    }
  }

  public destroy() {
    this.destroyed = true;
    if (this.pingTimer !== null) {
      window.clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.unsubSignals) {
      this.unsubSignals();
      this.unsubSignals = null;
    }
    for (const uid of Array.from(this.peers.keys())) {
      this.closePeer(uid);
    }
  }

  private emitPeerInfo() {
    this.callbacks.onPeersChange?.(this.getPeerInfos());
  }

  private sendPings() {
    const now = performance.now();
    this.broadcastTelemetry({ type: 'ping', ts: now });
  }

  private closePeer(uid: string) {
    const entry = this.peers.get(uid);
    if (!entry) return;
    if (entry.reconnectTimer !== null) window.clearTimeout(entry.reconnectTimer);
    try {
      entry.gameChannel?.close();
      entry.telemetryChannel?.close();
      entry.pc.close();
    } catch {
      // ignore close errors
    }
    this.peers.delete(uid);
  }

  private createPeer(peerUid: string, shouldOffer: boolean): PeerEntry {
    const pc = new RTCPeerConnection(RTC_CONFIG);
    const entry: PeerEntry = {
      uid: peerUid,
      pc,
      gameChannel: null,
      telemetryChannel: null,
      pendingIce: [],
      state: 'connecting',
      pingMs: null,
      reconnectTimer: null,
      reconnectAttempts: 0,
    };
    this.peers.set(peerUid, entry);

    pc.onicecandidate = (e) => {
      if (e.candidate && !this.destroyed) {
        this.sendSignal(peerUid, {
          type: 'ice',
          candidate: e.candidate.candidate,
          sdpMid: e.candidate.sdpMid ?? null,
          sdpMLineIndex: e.candidate.sdpMLineIndex ?? null,
        });
      }
    };

    pc.onconnectionstatechange = () => {
      if (this.destroyed) return;
      const st = pc.connectionState;
      if (st === 'connected') {
        entry.state = 'direct';
        entry.reconnectAttempts = 0;
        if (entry.reconnectTimer !== null) {
          window.clearTimeout(entry.reconnectTimer);
          entry.reconnectTimer = null;
        }
      } else if (st === 'connecting' || st === 'new') {
        entry.state = 'connecting';
      } else if (st === 'disconnected') {
        entry.state = 'reconnecting';
        this.scheduleIceRestart(entry);
      } else if (st === 'failed') {
        entry.state = 'lost';
        this.scheduleIceRestart(entry);
      }
      this.emitPeerInfo();
    };

    if (shouldOffer) {
      const gameCh = pc.createDataChannel('game', { ordered: true });
      const telCh = pc.createDataChannel('telemetry', { ordered: false, maxRetransmits: 0 });
      this.attachChannel(entry, gameCh, true);
      this.attachChannel(entry, telCh, false);

      pc.createOffer()
        .then((offer) => pc.setLocalDescription(offer).then(() => offer))
        .then((offer) => {
          if (!this.destroyed && offer.sdp) {
            return this.sendSignal(peerUid, {
              type: 'offer',
              sdpType: 'offer',
              sdp: offer.sdp,
            });
          }
        })
        .catch(() => {
          entry.state = 'reconnecting';
          this.scheduleIceRestart(entry);
        });
    } else {
      pc.ondatachannel = (e) => {
        const isGame = e.channel.label === 'game';
        this.attachChannel(entry, e.channel, isGame);
      };
    }

    return entry;
  }

  private attachChannel(entry: PeerEntry, channel: RTCDataChannel, isGame: boolean) {
    if (isGame) entry.gameChannel = channel;
    else entry.telemetryChannel = channel;

    channel.onopen = () => {
      if (isGame) {
        entry.state = 'direct';
        entry.reconnectAttempts = 0;
        this.emitPeerInfo();
        // Send immediate ping for fast latency readout
        try {
          channel.send(JSON.stringify({ type: 'ping', ts: performance.now() } satisfies P2PMessage));
        } catch {
          // ignore
        }
      }
    };

    channel.onclose = () => {
      if (this.destroyed) return;
      if (isGame) {
        entry.state = 'reconnecting';
        this.emitPeerInfo();
      }
    };

    channel.onmessage = (evt) => {
      if (typeof evt.data !== 'string') return;
      let msg: P2PMessage;
      try {
        msg = JSON.parse(evt.data) as P2PMessage;
      } catch {
        return;
      }
      this.handleMessage(entry, msg);
    };
  }

  private handleMessage(entry: PeerEntry, msg: P2PMessage) {
    switch (msg.type) {
      case 'ping':
        try {
          const ch = entry.telemetryChannel?.readyState === 'open' ? entry.telemetryChannel : entry.gameChannel;
          ch?.send(JSON.stringify({ type: 'pong', ts: msg.ts } satisfies P2PMessage));
        } catch {
          // ignore
        }
        break;
      case 'pong': {
        const rtt = Math.max(1, Math.round(performance.now() - msg.ts));
        entry.pingMs = entry.pingMs === null ? rtt : Math.round(entry.pingMs * 0.65 + rtt * 0.35);
        this.emitPeerInfo();
        break;
      }
      case 'cmd':
        this.callbacks.onCommand?.(msg.cmd);
        break;
      case 'buy-tool':
        this.callbacks.onBuyTool?.(msg.tool, msg.qty, msg.buyerId, msg.buyerName);
        break;
      case 'cursor':
        this.callbacks.onCursor?.({ ...msg.cursor, updatedAt: performance.now() });
        break;
      case 'host-sync':
        this.callbacks.onHostSync?.(msg.state);
        break;
      case 'stats':
        this.callbacks.onVersusStat?.({ ...msg.stat, pingMs: entry.pingMs });
        break;
      case 'match-start':
        this.callbacks.onMatchStart?.(msg.roundId, msg.matchMode);
        break;
      case 'match-lobby':
        this.callbacks.onMatchReturnLobby?.(msg.roundId);
        break;
      case 'start-rush':
        this.callbacks.onStartRush?.(msg.byUid);
        break;
    }
  }

  private scheduleIceRestart(entry: PeerEntry) {
    if (this.destroyed || entry.reconnectTimer !== null) return;
    if (entry.reconnectAttempts >= 4) return;
    entry.reconnectAttempts++;
    const delay = 1000 * entry.reconnectAttempts;
    entry.reconnectTimer = window.setTimeout(() => {
      entry.reconnectTimer = null;
      if (this.destroyed || !this.peers.has(entry.uid)) return;
      if (entry.pc.connectionState === 'connected') return;
      if (this.myUid > entry.uid) {
        try {
          entry.pc.restartIce();
          entry.pc
            .createOffer({ iceRestart: true })
            .then((offer) => entry.pc.setLocalDescription(offer).then(() => offer))
            .then((offer) => {
              if (!this.destroyed && offer.sdp) {
                return this.sendSignal(entry.uid, {
                  type: 'offer',
                  sdpType: 'offer',
                  sdp: offer.sdp,
                });
              }
            })
            .catch(() => {});
        } catch {
          // ignore
        }
      }
    }, delay);
  }

  private subscribeIncomingSignals() {
    const path = `lobbies/${this.roomCode}/signals`;
    const q = query(
      collection(db, 'lobbies', this.roomCode, 'signals'),
      where('lobbyId', '==', this.roomCode),
      where('toUid', '==', this.myUid),
      limit(30)
    );

    this.unsubSignals = onSnapshot(
      q,
      (snap) => {
        for (const change of snap.docChanges()) {
          if (change.type !== 'added') continue;
          const docRef = change.doc.ref;
          const data = change.doc.data() as Record<string, unknown>;
          void this.handleIncomingSignal(data).finally(() => {
            // Immediately clean up consumed signaling message
            deleteDoc(docRef).catch(() => {});
          });
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          // Keep game responsive if signaling temporarily errors
        }
      }
    );
  }

  private async handleIncomingSignal(data: Record<string, unknown>) {
    if (this.destroyed) return;
    const fromUid = typeof data.fromUid === 'string' ? data.fromUid : '';
    const type = typeof data.type === 'string' ? data.type : '';
    if (!fromUid || fromUid === this.myUid) return;

    let entry = this.peers.get(fromUid);
    if (!entry) {
      entry = this.createPeer(fromUid, false);
    }

    try {
      if (type === 'offer' && typeof data.sdp === 'string') {
        await entry.pc.setRemoteDescription({ type: 'offer', sdp: data.sdp });
        await this.flushPendingIce(entry);
        const answer = await entry.pc.createAnswer();
        await entry.pc.setLocalDescription(answer);
        if (answer.sdp) {
          await this.sendSignal(fromUid, {
            type: 'answer',
            sdpType: 'answer',
            sdp: answer.sdp,
          });
        }
      } else if (type === 'answer' && typeof data.sdp === 'string') {
        if (entry.pc.signalingState === 'have-local-offer') {
          await entry.pc.setRemoteDescription({ type: 'answer', sdp: data.sdp });
          await this.flushPendingIce(entry);
        }
      } else if (type === 'ice' && typeof data.candidate === 'string') {
        const candidate: RTCIceCandidateInit = {
          candidate: data.candidate,
          sdpMid: typeof data.sdpMid === 'string' ? data.sdpMid : null,
          sdpMLineIndex: typeof data.sdpMLineIndex === 'number' ? data.sdpMLineIndex : null,
        };
        if (entry.pc.remoteDescription) {
          await entry.pc.addIceCandidate(candidate).catch(() => {});
        } else {
          entry.pendingIce.push(candidate);
        }
      }
    } catch {
      // Ignore stale glare/renegotiation errors gracefully
    }
  }

  private async flushPendingIce(entry: PeerEntry) {
    while (entry.pendingIce.length > 0) {
      const cand = entry.pendingIce.shift();
      if (cand) {
        await entry.pc.addIceCandidate(cand).catch(() => {});
      }
    }
  }

  private async sendSignal(
    toUid: string,
    payload: {
      type: 'offer' | 'answer' | 'ice';
      sdp?: string;
      sdpType?: 'offer' | 'answer';
      candidate?: string;
      sdpMid?: string | null;
      sdpMLineIndex?: number | null;
    }
  ) {
    if (this.destroyed) return;
    const path = `lobbies/${this.roomCode}/signals`;
    try {
      await addDoc(collection(db, 'lobbies', this.roomCode, 'signals'), {
        lobbyId: this.roomCode,
        fromUid: this.myUid,
        toUid,
        ...payload,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      // Avoid crashing gameplay if peer already left mid-handshake
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Logged by handleFirestoreError
      }
    }
  }
}

export function formatToolCursorLabel(tool: ToolId): string {
  return tool.charAt(0).toUpperCase() + tool.slice(1);
}
