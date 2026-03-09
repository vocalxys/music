'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { Music, Menu, X, LogIn } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, login, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 flex items-center justify-center">
                <Music className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-white">Reborn Music</span>
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-8">
              <Link href="/#features" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">기능</Link>
              <Link href="/dashboard" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">대시보드</Link>
              <Link href="/admin" className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors">관리자</Link>
              
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {user.avatar ? (
                      <img src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`} alt="Avatar" className="w-8 h-8 rounded-full" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                        {user.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="text-sm font-medium text-white">{user.username}</span>
                  </div>
                  <button onClick={logout} className="text-xs text-gray-400 hover:text-white">로그아웃</button>
                </div>
              ) : (
                <button onClick={login} className="glass-button text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
                  <LogIn className="w-4 h-4" />
                  Discord 로그인
                </button>
              )}
            </div>
          </div>
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-white/10 focus:outline-none"
            >
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden glass-panel border-t border-white/10"
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <Link href="/#features" className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium">기능</Link>
            <Link href="/dashboard" className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium">대시보드</Link>
            <Link href="/admin" className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium">관리자</Link>
            
            {user ? (
              <div className="px-3 py-2 flex items-center justify-between border-t border-white/10 mt-2 pt-4">
                <div className="flex items-center gap-2">
                  {user.avatar ? (
                    <img src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`} alt="Avatar" className="w-8 h-8 rounded-full" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-xs">
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-sm font-medium text-white">{user.username}</span>
                </div>
                <button onClick={logout} className="text-sm text-gray-400 hover:text-white">로그아웃</button>
              </div>
            ) : (
              <button onClick={login} className="w-full text-left text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium mt-2 pt-4 border-t border-white/10">
                Discord 로그인
              </button>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  );
}
