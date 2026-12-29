# Chatly — Real-time Room Chat

Aplikasi obrolan real-time berbasis Room/Channel yang minimalis, tanpa login rumit, dan siap di-deploy ke **Vercel** (Frontend & Backend).

## Struktur Proyek

```text
Chatly/
├── chatly-backend/     # NestJS + Prisma ORM (Neon PostgreSQL) + Pusher Channels
└── chatly-frontend/    # Next.js App Router + Tailwind CSS + Lucide + pusher-js
```

---

## Menjalankan Secara Lokal

### Cara Cepat (1 Terminal dari Root `Chatly/`)
Setelah mengisi `chatly-backend/.env` (`npx prisma db push`) dan `chatly-frontend/.env.local`, cukup jalankan:
```powershell
npm run dev
```
Perintah ini menjalankan **Backend** (`http://localhost:3001/api`) dan **Frontend** (`http://localhost:3000`) sekaligus.

### Cara Terpisah (2 Terminal)

### 1. Backend (`chatly-backend`)
```powershell
cd chatly-backend
npm install
Copy-Item .env.example .env
# Isi DATABASE_URL, DIRECT_URL, dan kredensial PUSHER_* di .env
npx prisma generate
npx prisma db push
npm run start:dev
```
Backend berjalan di `http://localhost:3001/api` (cek kesehatan di `http://localhost:3001/api/health`).

### 2. Frontend (`chatly-frontend`)
```powershell
cd chatly-frontend
npm install
Copy-Item .env.example .env.local
# Isi NEXT_PUBLIC_API_URL, NEXT_PUBLIC_PUSHER_KEY, NEXT_PUBLIC_PUSHER_CLUSTER
npm run dev
```
Frontend berjalan di `http://localhost:3000`.

---

## Tahap 5: Deployment ke Vercel (Backend & Frontend)

Deploy kedua folder sebagai **2 proyek terpisah** di Vercel:

### A. Deploy `chatly-backend` ke Vercel
1. Buat project baru di Vercel dan arahkan **Root Directory** ke `chatly-backend`.
2. Vercel otomatis membaca `vercel.json` dan menjalankan handler serverless di `api/index.ts`.
3. Tambahkan **Environment Variables** berikut di Project Settings Vercel:
   - `DATABASE_URL` — Connection string **Pooled** dari Neon PostgreSQL (`...-pooler...sslmode=require`)
   - `DIRECT_URL` — Connection string **Direct** dari Neon PostgreSQL (`...sslmode=require`)
   - `PUSHER_APP_ID` — App ID dari Pusher Channels
   - `PUSHER_KEY` — Key dari Pusher Channels
   - `PUSHER_SECRET` — Secret dari Pusher Channels
   - `PUSHER_CLUSTER` — Cluster Pusher (mis. `ap1`)
   - `FRONTEND_URL` — URL Vercel frontend Anda (mis. `https://chatly-app.vercel.app`) — bisa diisi setelah frontend di-deploy, lalu redeploy backend agar CORS aktif.
4. Pastikan **Build Command** default (`npm run build` / `prisma generate` via `postinstall`) berjalan sukses.

### B. Deploy `chatly-frontend` ke Vercel
1. Buat project baru di Vercel dan arahkan **Root Directory** ke `chatly-frontend`.
2. Tambahkan **Environment Variables** berikut di Project Settings Vercel:
   - `NEXT_PUBLIC_API_URL` — URL produksi backend Vercel Anda (mis. `https://chatly-api.vercel.app`, tanpa slash di akhir)
   - `NEXT_PUBLIC_PUSHER_KEY` — Sama dengan `PUSHER_KEY` di backend
   - `NEXT_PUBLIC_PUSHER_CLUSTER` — Sama dengan `PUSHER_CLUSTER` di backend
3. Deploy dan pastikan `FRONTEND_URL` di project backend sudah diperbarui ke domain frontend Vercel Anda.
