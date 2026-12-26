import { initializeApp } from 'firebase/app';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
// Pass explicit firestoreDatabaseId (critical for Enterprise Edition database)
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const PLAYER_ID_KEY = 'fish_downstream_mp_id_v1';
const PLAYER_NAME_KEY = 'fish_downstream_mp_name_v1';

/**
 * Generates a persistent, login-free arcade player ID stored in localStorage.
 * Works seamlessly on iOS Home Screen bookmarks, mobile Safari, and desktop
 * without popups or Gmail sign-in.
 */
export function getOrCreatePlayerId(): string {
  try {
    const existing = localStorage.getItem(PLAYER_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const rand =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
    const id = `p_${rand.slice(0, 28)}`;
    localStorage.setItem(PLAYER_ID_KEY, id);
    return id;
  } catch {
    return `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function loadSavedNickname(): string {
  try {
    const raw = localStorage.getItem(PLAYER_NAME_KEY);
    if (raw && raw.trim()) return raw.trim().slice(0, 18);
  } catch {
    // ignore storage errors
  }
  return `Captain${Math.floor(10 + Math.random() * 89)}`;
}

export function saveNickname(name: string): void {
  try {
    const clean = name.trim().slice(0, 18);
    if (clean) localStorage.setItem(PLAYER_NAME_KEY, clean);
  } catch {
    // ignore storage errors
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  playerId: string | null;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    playerId: (() => {
      try {
        return localStorage.getItem(PLAYER_ID_KEY);
      } catch {
        return null;
      }
    })(),
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration — client is offline.');
      return false;
    }
    // Permission denied on test/connection still confirms live server connectivity.
    return true;
  }
}
