'use client';

import Link from 'next/link';
import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Hash,
  History,
  Link2,
  Loader2,
  MessageSquare,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { createRoom, fetchRooms } from '@/lib/api';
import {
  AVATAR_COLORS,
  extractRoomCode,
  getGuestSession,
  getInitials,
  getRecentRooms,
  saveGuestSession,
} from '@/lib/session';
import { RecentRoomItem, RoomSummary } from '@/types/chat';

export default function HomePage() {
  const router = useRouter();

  const [displayName, setDisplayName] = useState('');
  const [avatarColor, setAvatarColor] = useState<string>(AVATAR_COLORS[0]);

  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [roomName, setRoomName] = useState('');
  const [joinInput, setJoinInput] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const [publicRooms, setPublicRooms] = useState<RoomSummary[]>([]);
  const [recentRooms, setRecentRooms] = useState<RecentRoomItem[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);

  useEffect(() => {
    const saved = getGuestSession();
    if (saved) {
      setDisplayName(saved.displayName);
      setAvatarColor(saved.avatarColor);
    }
    setRecentRooms(getRecentRooms());

    let active = true;
    fetchRooms()
      .then((rooms) => {
        if (active) setPublicRooms(rooms);
      })
      .catch(() => {
        // Silently ignore if backend is not yet started
      })
      .finally(() => {
        if (active) setLoadingRooms(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const ensureValidSession = (): boolean => {
    const trimmedName = displayName.trim();
    if (trimmedName.length < 2) {
      setFormError('Masukkan nama tampilan minimal 2 karakter terlebih dahulu.');
      return false;
    }
    if (trimmedName.length > 50) {
      setFormError('Nama tampilan maksimal 50 karakter.');
      return false;
    }
    saveGuestSession(trimmedName, avatarColor);
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!ensureValidSession()) return;

    if (mode === 'create') {
      const trimmedRoom = roomName.trim();
      if (trimmedRoom.length < 2) {
        setFormError('Nama room minimal 2 karakter.');
        return;
      }

      setSubmitting(true);
      try {
        const created = await createRoom(trimmedRoom);
        router.push(`/room/${created.code}`);
      } catch (err) {
        setFormError(
          err instanceof Error ? err.message : 'Gagal membuat room baru.',
        );
        setSubmitting(false);
      }
      return;
    }

    const code = extractRoomCode(joinInput);
    if (!code) {
      setFormError('Masukkan kode room atau tautan undangan yang valid.');
      return;
    }

    router.push(`/room/${encodeURIComponent(code)}`);
  };

  const handleQuickEnterRoom = (code: string) => {
    setFormError('');
    if (!ensureValidSession()) return;
    router.push(`/room/${encodeURIComponent(code)}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Navbar */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-6 py-4 sm:px-10 lg:px-14">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                Chatly
              </span>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-600">
                Real-time
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            <span>Tanpa registrasi — langsung terhubung lewat kode atau tautan</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-6 py-8 sm:px-10 lg:px-14 lg:py-10">
        {/* Top Hero Strip */}
        <div className="mb-8 flex flex-col gap-3 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
              Obrolan room instan,{' '}
              <span className="text-indigo-600">cepat &amp; minimalis.</span>
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Buat ruang obrolan dalam hitungan detik, bagikan tautan undangan,
              dan berkomunikasi secara real-time tanpa perlu membuat akun.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium">
              <Zap className="h-3.5 w-3.5 text-indigo-600" />
              Real-time Messaging
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium">
              <Link2 className="h-3.5 w-3.5 text-indigo-600" />
              Invite Link Instan
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-medium">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
              Guest Session
            </span>
          </div>
        </div>

        {/* Balanced 2-Column Workspace */}
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Left Column: Entry Form */}
          <section className="lg:col-span-7 flex">
            <form
              onSubmit={handleSubmit}
              className="flex w-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-6"
            >
              <div className="space-y-6">
                {/* Step 1: Guest Identity */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-900">
                      1. Identitas Guest
                    </h2>
                    <div className="flex items-center gap-2 rounded-full bg-slate-50 border border-slate-200 px-3 py-1">
                      <span
                        className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: avatarColor }}
                      >
                        {getInitials(displayName || 'G')}
                      </span>
                      <span className="max-w-[140px] truncate text-xs font-medium text-slate-700">
                        {displayName.trim() || 'Guest'}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="display-name"
                      className="block text-xs font-medium text-slate-600 mb-1.5"
                    >
                      Nama Tampilan (Display Name)
                    </label>
                    <input
                      id="display-name"
                      type="text"
                      maxLength={50}
                      value={displayName}
                      onChange={(e) => {
                        setDisplayName(e.target.value);
                        if (formError) setFormError('');
                      }}
                      placeholder="Masukkan nama tampilan"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-600 mb-2">
                      Warna Avatar
                    </span>
                    <div className="flex flex-wrap gap-2.5">
                      {AVATAR_COLORS.map((color) => {
                        const active = avatarColor === color;
                        return (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setAvatarColor(color)}
                            className={`h-8 w-8 rounded-full transition-transform ${
                              active
                                ? 'scale-110 ring-2 ring-offset-2 ring-slate-900'
                                : 'opacity-85 hover:opacity-100 hover:scale-105'
                            }`}
                            style={{ backgroundColor: color }}
                            aria-label={`Pilih warna ${color}`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                <hr className="border-slate-200" />

                {/* Step 2: Create or Join Room */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold text-slate-900">
                      2. Pilih Aksi Room
                    </h2>
                    <div className="inline-flex rounded-xl bg-slate-100 p-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMode('create');
                          setFormError('');
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          mode === 'create'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Buat Room
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('join');
                          setFormError('');
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                          mode === 'join'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Gabung Room
                      </button>
                    </div>
                  </div>

                  {mode === 'create' ? (
                    <div>
                      <label
                        htmlFor="room-name"
                        className="block text-xs font-medium text-slate-600 mb-1.5"
                      >
                        Nama Room Baru
                      </label>
                      <input
                        id="room-name"
                        type="text"
                        maxLength={60}
                        value={roomName}
                        onChange={(e) => {
                          setRoomName(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="Masukkan nama room"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="room-code"
                        className="block text-xs font-medium text-slate-600 mb-1.5"
                      >
                        Kode Room atau Tautan Undangan
                      </label>
                      <input
                        id="room-code"
                        type="text"
                        value={joinInput}
                        onChange={(e) => {
                          setJoinInput(e.target.value);
                          if (formError) setFormError('');
                        }}
                        placeholder="Masukkan kode room atau tautan undangan"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  )}

                  {formError && (
                    <p className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs text-red-700">
                      {formError}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-60 transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses...
                  </>
                ) : mode === 'create' ? (
                  <>
                    <PlusCircle className="h-4 w-4" />
                    Buat &amp; Masuk Room
                  </>
                ) : (
                  <>
                    <ArrowRight className="h-4 w-4" />
                    Gabung ke Room
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Right Column: Public & Recent Rooms */}
          <aside className="lg:col-span-5 flex flex-col gap-6">
            {/* Public Rooms */}
            <div className="flex flex-1 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Room Publik Terbaru
                  </h2>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                  {publicRooms.length} room
                </span>
              </div>

              {loadingRooms ? (
                <div className="flex flex-1 items-center justify-center py-12 text-slate-400">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              ) : publicRooms.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-12 text-center">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-slate-400">
                    <Hash className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-slate-700">
                    Belum ada room aktif
                  </p>
                  <p className="mt-1 text-xs text-slate-500 max-w-xs">
                    Buat room pertama Anda melalui formulir di sebelah kiri untuk
                    mulai mengobrol.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {publicRooms.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => handleQuickEnterRoom(room.code)}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 px-3.5 py-2.5 text-left hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-indigo-600">
                          <Hash className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {room.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {room.lastMessage
                              ? `${room.lastMessage.senderName}: ${room.lastMessage.content}`
                              : `${room.messageCount} pesan`}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-md bg-white px-2 py-0.5 text-[11px] font-mono text-slate-500 border border-slate-200">
                        {room.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Local Recent Rooms */}
            {recentRooms.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <History className="h-4 w-4 text-slate-500" />
                  <h2 className="text-sm font-semibold text-slate-900">
                    Riwayat Room Anda
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentRooms.map((item) => (
                    <Link
                      key={item.code}
                      href={`/room/${item.code}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                    >
                      <Hash className="h-3 w-3" />
                      <span>{item.name}</span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {item.code}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
