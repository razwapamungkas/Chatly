import { GuestSession, RecentRoomItem } from '@/types/chat';

const SESSION_STORAGE_KEY = 'chatly_guest_session';
const RECENT_ROOMS_KEY = 'chatly_recent_rooms';

export const AVATAR_COLORS = [
  '#4F46E5', // Indigo
  '#3B82F6', // Blue
  '#06B6D4', // Cyan
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#EC4899', // Pink
  '#8B5CF6', // Violet
] as const;

function generateGuestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getGuestSession(): GuestSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GuestSession>;
    if (!parsed.guestId || !parsed.displayName) return null;
    return {
      guestId: parsed.guestId,
      displayName: parsed.displayName,
      avatarColor: parsed.avatarColor || AVATAR_COLORS[0],
    };
  } catch {
    return null;
  }
}

export function saveGuestSession(
  displayName: string,
  avatarColor: string,
): GuestSession {
  const existing = getGuestSession();
  const session: GuestSession = {
    guestId: existing?.guestId || generateGuestId(),
    displayName: displayName.trim(),
    avatarColor: avatarColor || AVATAR_COLORS[0],
  };

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }
  return session;
}

export function getRecentRooms(): RecentRoomItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_ROOMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RecentRoomItem[]) : [];
  } catch {
    return [];
  }
}

export function addRecentRoom(code: string, name: string): RecentRoomItem[] {
  if (typeof window === 'undefined') return [];
  const current = getRecentRooms().filter((item) => item.code !== code);
  const updated: RecentRoomItem[] = [
    { code, name, visitedAt: new Date().toISOString() },
    ...current,
  ].slice(0, 12);

  window.localStorage.setItem(RECENT_ROOMS_KEY, JSON.stringify(updated));
  return updated;
}

/**
 * Extracts a clean room code whether the user pastes a full invite URL
 * or types the short code directly.
 */
export function extractRoomCode(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return '';

  try {
    if (trimmed.includes('://') || trimmed.includes('/room/')) {
      const normalized = trimmed.startsWith('http')
        ? trimmed
        : `https://chatly.local/${trimmed.replace(/^\/+/, '')}`;
      const url = new URL(normalized);
      const parts = url.pathname.split('/').filter(Boolean);
      return parts[parts.length - 1] ?? '';
    }
  } catch {
    // Fallback to raw trimmed string
  }

  return trimmed.replace(/^\/+|\/+$/g, '');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}
