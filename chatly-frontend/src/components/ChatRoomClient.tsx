'use client';

import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  FormEvent,
  KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Hash,
  Loader2,
  Menu,
  Send,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { fetchRoomByCode, fetchRooms, sendMessage } from '@/lib/api';
import { createPusherClient } from '@/lib/pusher';
import {
  addRecentRoom,
  getGuestSession,
  getInitials,
  getRecentRooms,
} from '@/lib/session';
import {
  ChatMessage,
  GuestSession,
  RecentRoomItem,
  RoomDetail,
  RoomSummary,
} from '@/types/chat';
import { GuestProfileModal } from './GuestProfileModal';
import { RoomSidebar } from './RoomSidebar';

interface ChatRoomClientProps {
  code: string;
}

type ConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'unavailable'
  | 'unconfigured';

function formatMessageTime(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

export function ChatRoomClient({ code }: ChatRoomClientProps) {
  const [session, setSession] = useState<GuestSession | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [room, setRoom] = useState<RoomDetail | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [roomError, setRoomError] = useState('');

  const [publicRooms, setPublicRooms] = useState<RoomSummary[]>([]);
  const [recentRooms, setRecentRooms] = useState<RecentRoomItem[]>([]);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>('connecting');
  const [activeMembers, setActiveMembers] = useState<number>(1);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Hydrate guest session & local recent rooms
  useEffect(() => {
    const saved = getGuestSession();
    setSession(saved);
    setRecentRooms(getRecentRooms());
    setSessionLoaded(true);
    if (!saved) {
      setShowProfileModal(true);
    }
  }, []);

  // Load room details, message history, and sidebar public rooms
  useEffect(() => {
    let active = true;

    async function loadRoomData() {
      setLoadingRoom(true);
      setRoomError('');
      try {
        const [roomData, roomsList] = await Promise.all([
          fetchRoomByCode(code),
          fetchRooms().catch(() => [] as RoomSummary[]),
        ]);

        if (!active) return;

        setRoom(roomData);
        setMessages(roomData.messages);
        setPublicRooms(roomsList);
        const updatedRecent = addRecentRoom(roomData.code, roomData.name);
        setRecentRooms(updatedRecent);
      } catch (err) {
        if (!active) return;
        setRoomError(
          err instanceof Error
            ? err.message
            : 'Room tidak ditemukan atau gagal dimuat.',
        );
      } finally {
        if (active) setLoadingRoom(false);
      }
    }

    void loadRoomData();
    return () => {
      active = false;
    };
  }, [code]);

  // Subscribe to Pusher message channel & presence channel
  useEffect(() => {
    if (!session || !room) return;

    const pusher = createPusherClient(session);
    if (!pusher) {
      setConnectionStatus('unconfigured');
      return;
    }

    setConnectionStatus('connecting');

    const handleStateChange = ({ current }: { current: string }) => {
      if (current === 'connected') setConnectionStatus('connected');
      else if (current === 'connecting' || current === 'initialized') {
        setConnectionStatus('connecting');
      } else if (current === 'unavailable' || current === 'failed') {
        setConnectionStatus('unavailable');
      } else {
        setConnectionStatus('disconnected');
      }
    };

    pusher.connection.bind('state_change', handleStateChange);

    const messageChannel = pusher.subscribe(`room-${room.code}`);
    messageChannel.bind('new-message', (incoming: ChatMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === incoming.id)) return prev;
        return [...prev, incoming];
      });
    });

    const presenceChannel = pusher.subscribe(`presence-room-${room.code}`);
    presenceChannel.bind(
      'pusher:subscription_succeeded',
      (members: { count: number }) => {
        setActiveMembers(Math.max(members.count, 1));
      },
    );
    presenceChannel.bind('pusher:member_added', () => {
      setActiveMembers((prev) => prev + 1);
    });
    presenceChannel.bind('pusher:member_removed', () => {
      setActiveMembers((prev) => Math.max(prev - 1, 1));
    });

    return () => {
      pusher.connection.unbind('state_change', handleStateChange);
      messageChannel.unbind_all();
      presenceChannel.unbind_all();
      pusher.unsubscribe(`room-${room.code}`);
      pusher.unsubscribe(`presence-room-${room.code}`);
      pusher.disconnect();
    };
  }, [session, room]);

  // Auto-scroll to the latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const submitMessage = async () => {
    if (!session || !room || sending) return;
    const trimmed = draft.trim();
    if (!trimmed) return;

    setSending(true);
    setSendError('');
    try {
      const created = await sendMessage(room.code, {
        content: trimmed,
        senderId: session.guestId,
        senderName: session.displayName,
        senderColor: session.avatarColor,
      });

      setDraft('');
      setMessages((prev) => {
        if (prev.some((m) => m.id === created.id)) return prev;
        return [...prev, created];
      });
    } catch (err) {
      setSendError(
        err instanceof Error ? err.message : 'Gagal mengirim pesan.',
      );
    } finally {
      setSending(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submitMessage();
    }
  };

  const handleCopyHeaderInvite = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/room/${code}`,
      );
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  if (loadingRoom) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
          <p className="text-sm font-medium">Memuat ruang obrolan...</p>
        </div>
      </div>
    );
  }

  if (roomError || !room) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="text-lg font-semibold text-slate-900">
            Room Tidak Ditemukan
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            {roomError || `Kode room "${code}" tidak tersedia atau sudah dihapus.`}
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const connectionBadge = (() => {
    switch (connectionStatus) {
      case 'connected':
        return {
          label: 'Terhubung',
          dotClass: 'bg-emerald-500',
          textClass: 'text-emerald-700 bg-emerald-50 border-emerald-200',
          icon: Wifi,
        };
      case 'connecting':
        return {
          label: 'Menghubungkan',
          dotClass: 'bg-amber-500 animate-pulse',
          textClass: 'text-amber-700 bg-amber-50 border-amber-200',
          icon: Wifi,
        };
      case 'unconfigured':
        return {
          label: 'Pusher belum diset',
          dotClass: 'bg-slate-400',
          textClass: 'text-slate-600 bg-slate-100 border-slate-200',
          icon: WifiOff,
        };
      default:
        return {
          label: 'Terputus',
          dotClass: 'bg-red-500',
          textClass: 'text-red-700 bg-red-50 border-red-200',
          icon: WifiOff,
        };
    }
  })();

  const StatusIcon = connectionBadge.icon;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      {/* Left Sidebar */}
      <RoomSidebar
        currentCode={room.code}
        currentRoomName={room.name}
        session={session}
        publicRooms={publicRooms}
        recentRooms={recentRooms}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onEditProfile={() => setShowProfileModal(true)}
      />

      {/* Main Conversation Area */}
      <main className="flex flex-1 flex-col min-w-0 h-full">
        {/* Room Header */}
        <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 md:hidden"
              aria-label="Buka daftar room"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Hash className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-semibold text-slate-900">
                  {room.name}
                </h1>
                <span className="hidden sm:inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-600">
                  #{room.code}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                Bagikan kode atau tautan untuk mengundang teman
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Active members badge */}
            <div
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
              title="Anggota aktif di room ini"
            >
              <Users className="h-3.5 w-3.5 text-slate-500" />
              <span>{activeMembers}</span>
            </div>

            {/* Real-time status badge */}
            <div
              className={`hidden sm:flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${connectionBadge.textClass}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${connectionBadge.dotClass}`}
              />
              <StatusIcon className="h-3.5 w-3.5" />
              <span>{connectionBadge.label}</span>
            </div>

            {/* Quick copy invite on mobile */}
            <button
              type="button"
              onClick={handleCopyHeaderInvite}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 md:hidden"
            >
              {copiedInvite ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedInvite ? 'Disalin' : 'Invite'}</span>
            </button>
          </div>
        </header>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center max-w-sm mx-auto">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <Hash className="h-6 w-6" />
              </div>
              <h2 className="text-sm font-semibold text-slate-900">
                Selamat datang di {room.name}!
              </h2>
              <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                Belum ada pesan di sini. Kirim pesan pertama atau salin link
                undangan di sidebar untuk mengajak orang lain bergabung.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isOwn = session?.guestId === msg.senderId;

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${
                    isOwn ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {!isOwn && (
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white shadow-xs"
                      style={{ backgroundColor: msg.senderColor || '#3B82F6' }}
                      title={msg.senderName}
                    >
                      {getInitials(msg.senderName)}
                    </div>
                  )}

                  <div
                    className={`flex max-w-[78%] sm:max-w-[65%] flex-col ${
                      isOwn ? 'items-end' : 'items-start'
                    }`}
                  >
                    {!isOwn && (
                      <span className="mb-1 px-1 text-[11px] font-medium text-slate-600">
                        {msg.senderName}
                      </span>
                    )}

                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-xs ${
                        isOwn
                          ? 'rounded-br-sm bg-indigo-600 text-white'
                          : 'rounded-bl-sm bg-white border border-slate-200 text-slate-800'
                      }`}
                    >
                      {msg.content}
                    </div>

                    <span className="mt-1 px-1 text-[10px] text-slate-400">
                      {formatMessageTime(msg.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Composer */}
        <footer className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
          {sendError && (
            <div className="mb-2 flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-700">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{sendError}</span>
            </div>
          )}

          <form
            onSubmit={handleFormSubmit}
            className="flex items-end gap-2.5"
          >
            <textarea
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!session || sending}
              maxLength={2000}
              placeholder={
                session
                  ? `Kirim pesan ke #${room.name}... (Enter untuk kirim)`
                  : 'Atur nama tampilan terlebih dahulu...'
              }
              className="max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!session || sending || !draft.trim()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              aria-label="Kirim pesan"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        </footer>
      </main>

      {/* Guest Profile Modal (required on first visit if session missing) */}
      {sessionLoaded && showProfileModal && (
        <GuestProfileModal
          initialSession={session}
          required={!session}
          onSave={(updated) => {
            setSession(updated);
            setShowProfileModal(false);
          }}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}
