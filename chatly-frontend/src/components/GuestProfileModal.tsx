'use client';

import { useState, FormEvent } from 'react';
import { Sparkles, UserCheck, X } from 'lucide-react';
import { AVATAR_COLORS, getInitials, saveGuestSession } from '@/lib/session';
import { GuestSession } from '@/types/chat';

interface GuestProfileModalProps {
  initialSession: GuestSession | null;
  required?: boolean;
  onSave: (session: GuestSession) => void;
  onClose?: () => void;
}

export function GuestProfileModal({
  initialSession,
  required = false,
  onSave,
  onClose,
}: GuestProfileModalProps) {
  const [displayName, setDisplayName] = useState(
    initialSession?.displayName ?? '',
  );
  const [avatarColor, setAvatarColor] = useState(
    initialSession?.avatarColor ?? AVATAR_COLORS[0],
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = displayName.trim();
    if (trimmed.length < 2) {
      setError('Nama panggilan minimal 2 karakter.');
      return;
    }
    if (trimmed.length > 50) {
      setError('Nama panggilan maksimal 50 karakter.');
      return;
    }

    const updated = saveGuestSession(trimmed, avatarColor);
    onSave(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {initialSession ? 'Ubah Profil Guest' : 'Masuk ke Chatly'}
              </h2>
              <p className="text-xs text-slate-500">
                Tanpa daftar — cukup pilih nama &amp; warna avatar Anda.
              </p>
            </div>
          </div>
          {!required && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              aria-label="Tutup"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Avatar preview */}
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/80">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm transition-colors"
              style={{ backgroundColor: avatarColor }}
            >
              {getInitials(displayName || 'Guest')}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {displayName.trim() || 'Tamu Chatly'}
              </p>
              <p className="text-xs text-slate-500">Preview tampilan di chat</p>
            </div>
          </div>

          <div>
            <label
              htmlFor="modal-display-name"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Nama Tampilan
            </label>
            <input
              id="modal-display-name"
              type="text"
              autoFocus
              maxLength={50}
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Masukkan nama tampilan"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              Warna Avatar
            </span>
            <div className="flex flex-wrap gap-2.5">
              {AVATAR_COLORS.map((color) => {
                const selected = avatarColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAvatarColor(color)}
                    className={`h-8 w-8 rounded-full transition-transform ${
                      selected
                        ? 'scale-110 ring-2 ring-offset-2 ring-slate-900'
                        : 'hover:scale-105 opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Pilih warna ${color}`}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
          >
            <UserCheck className="h-4 w-4" />
            {initialSession ? 'Simpan Perubahan' : 'Mulai Mengobrol'}
          </button>
        </form>
      </div>
    </div>
  );
}
