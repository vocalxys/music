import type {Metadata} from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/AuthProvider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Reborn Music | 고퀄리티 디스코드 노래 봇',
  description: '웹패널, 대시보드, 빠른 처리, 초고퀄리티 기능들을 제공하는 디스코드 노래 봇 Reborn Music 입니다.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="ko" className={`${inter.variable}`}>
      <body className="antialiased min-h-screen relative overflow-x-hidden" suppressHydrationWarning>
        <div className="fixed inset-0 -z-10 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center opacity-20 mix-blend-screen"></div>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
