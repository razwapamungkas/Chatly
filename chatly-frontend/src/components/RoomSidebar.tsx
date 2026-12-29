'use client';

import Link from 'next/link';
import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Copy,
  Hash,
  History,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { createRoom } from '@/lib/api';
import { getInitials } from '@/lib/session';
import { GuestSession, RecentRoomItem, RoomSummary } from '@/types/chat';

interface RoomSidebarProps {
  currentCode: string;
  currentRoomName: string;
  session: GuestSession | null;
  publicRooms: RoomSummary[];
  recentRooms: RecentRoomItem[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onEditProfile: () => void;
}

export function RoomSidebar({
  currentCode,
  currentRoomName,
  session,
  publicRooms,
  recentRooms,
  mobileOpen,
  onCloseMobile,
  onEditProfile,
}: RoomSidebarProps) {
  const router = useRouter();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'public' | 'recent'>('public');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const handleCopyInviteLink = async () => {
    const inviteUrl = `${window.location.origin}/room/${currentCode}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleCreateRoom = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newRoomName.trim();
    if (trimmed.length < 2) {
      setCreateError('Minimal 2 karakter');
      return;
    }

    setCreating(true);
    setCreateError('');
    try {
      const room = await createRoom(trimmed);
      setNewRoomName('');
      setShowCreateForm(false);
      onCloseMobile();
      router.push(`/room/${room.code}`);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : 'Gagal membuat room',
      );
    } finally {
      setCreating(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm group-hover:bg-indigo-700 transition-colors">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              Chatly
            </span>
            <span className="ml-1.5 rounded-full bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600">
              LIVE
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowCreateForm((prev) => !prev)}
            title="Buat Room Baru"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-indigo-600 transition-colors"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 md:hidden"
            aria-label="Tutup sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Inline quick-create room form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreateRoom}
          className="border-b border-slate-200 bg-slate-50/80 p-3 space-y-2"
        >
          <p className="text-xs font-semibold text-slate-700">Buat Room Baru</p>
          <input
            type="text"
            value={newRoomName}
            onChange={(e) => {
              setNewRoomName(e.target.value);
              if (createError) setCreateError('');
            }}
            placeholder="Masukkan nama room"
            maxLength={60}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          {createError && (
            <p className="text-[11px] text-red-600">{createError}</p>
          )}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={creating}
              className="flex-1 rounded-lg bg-indigo-600 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {creating ? 'Membuat...' : 'Buat & Masuk'}
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Invite card for active room */}
      <div className="p-3 border-b border-slate-200">
        <div className="rounded-xl bg-gradient-to-br from-indigo-50 via-white to-slate-50 border border-indigo-100 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
              Room Aktif
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-xs font-mono font-medium text-slate-700 border border-slate-200 hover:border-indigo-300 transition-colors"
              title="Salin kode room"
            >
              #{currentCode}
              {copiedCode ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3 text-slate-400" />
              )}
            </button>
          </div>
          <p className="truncate text-sm font-semibold text-slate-900">
            {currentRoomName || `Room #${currentCode}`}
          </p>
          <button
            type="button"
            onClick={handleCopyInviteLink}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Tautan Tersalin!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Invite Link
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs: Public vs History */}
      <div className="grid grid-cols-2 gap-1 px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('public')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
            activeTab === 'public'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Publik ({publicRooms.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('recent')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
            activeTab === 'recent'
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          Riwayat ({recentRooms.length})
        </button>
      </div>

      {/* Room List */}
      <div className="flex-1 overflow-y-auto px-2 py-1 space-y-1">
        {activeTab === 'public' ? (
          publicRooms.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-slate-400">
              Belum ada room publik tersedia.
            </p>
          ) : (
            publicRooms.map((room) => {
              const isActive = room.code === currentCode;
              return (
                <Link
                  key={room.id}
                  href={`/room/${room.code}`}
                  onClick={onCloseMobile}
                  className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-950 border border-indigo-200/80'
                      : 'hover:bg-slate-100/80 text-slate-700'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Hash className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium">
                        {room.name}
                      </span>
                      <span className="shrink-0 text-[10px] font-mono text-slate-400">
                        {room.code}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500 mt-0.5">
                      {room.lastMessage
                        ? `${room.lastMessage.senderName}: ${room.lastMessage.content}`
                        : 'Belum ada pesan'}
                    </p>
                  </div>
                </Link>
              );
            })
          )
        ) : recentRooms.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-slate-400">
            Belum ada riwayat room yang dikunjungi.
          </p>
        ) : (
          recentRooms.map((item) => {
            const isActive = item.code === currentCode;
            return (
              <Link
                key={item.code}
                href={`/room/${item.code}`}
                onClick={onCloseMobile}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-950 border border-indigo-200/80'
                    : 'hover:bg-slate-100/80 text-slate-700'
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  <Hash className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-[11px] font-mono text-slate-400">
                    #{item.code}
                  </p>
                </div>
              </Link>
            );
          })
        )}
      </div>

      {/* Footer Guest Profile */}
      <div className="border-t border-slate-200 p-3 bg-slate-50/70">
        {session ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: session.avatarColor }}
              >
                {getInitials(session.displayName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {session.displayName}
                </p>
                <p className="text-[11px] text-slate-500">Guest Session</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onEditProfile}
                title="Ubah nama/avatar"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <Link
                href="/"
                title="Kembali ke Beranda"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={onEditProfile}
            className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Atur Nama Tampilan
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:block md:w-80 md:shrink-0 h-full">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
