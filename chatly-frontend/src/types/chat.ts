export interface GuestSession {
  guestId: string;
  displayName: string;
  avatarColor: string;
}

export interface LastMessagePreview {
  id: string;
  content: string;
  senderName: string;
  createdAt: string;
}

export interface RoomSummary {
  id: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessage: LastMessagePreview | null;
}

export interface ChatMessage {
  id: string;
  content: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  roomId: string;
  createdAt: string;
}

export interface RoomDetail {
  id: string;
  code: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface RecentRoomItem {
  code: string;
  name: string;
  visitedAt: string;
}
