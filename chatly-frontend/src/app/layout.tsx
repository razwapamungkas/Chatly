import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Chatly — Real-time Room Chat',
  description:
    'Obrolan real-time modern, minimalis, dan instan tanpa registrasi rumit.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="font-sans antialiased text-slate-900 bg-slate-50">
        {children}
      </body>
    </html>
  );
}
