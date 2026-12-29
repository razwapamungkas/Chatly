import { ChatMessage, RoomDetail, RoomSummary } from '@/types/chat';

export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  return raw.replace(/\/+$/, '');
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = getApiBaseUrl();
  let response: Response;

  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      cache: 'no-store',
    });
  } catch {
    throw new Error(
      `Tidak dapat terhubung ke server backend (${baseUrl}). Pastikan backend sudah berjalan dan .env sudah terisi.`,
    );
  }

  if (!response.ok) {
    let errorMessage = `Terjadi kesalahan (${response.status})`;
    try {
      const data = (await response.json()) as { message?: string | string[] };
      if (Array.isArray(data.message) && data.message.length > 0) {
        errorMessage = data.message.join(', ');
      } else if (typeof data.message === 'string') {
        errorMessage = data.message;
      }
    } catch {
      // Keep default status error message
    }
    throw new Error(errorMessage);
  }

  return (await response.json()) as T;
}

export function fetchRooms(): Promise<RoomSummary[]> {
  return requestJson<RoomSummary[]>('/api/rooms');
}

export function createRoom(name: string): Promise<RoomDetail> {
  return requestJson<RoomDetail>('/api/rooms', {
    method: 'POST',
    body: JSON.stringify({ name }),
  });
}

export function fetchRoomByCode(code: string, limit = 80): Promise<RoomDetail> {
  return requestJson<RoomDetail>(
    `/api/rooms/${encodeURIComponent(code)}?limit=${limit}`,
  );
}

export interface SendMessageInput {
  content: string;
  senderId: string;
  senderName: string;
  senderColor: string;
}

export function sendMessage(
  code: string,
  payload: SendMessageInput,
): Promise<ChatMessage> {
  return requestJson<ChatMessage>(
    `/api/rooms/${encodeURIComponent(code)}/messages`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
  );
}
