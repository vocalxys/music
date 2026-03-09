'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { Play, Sparkles, ShieldCheck, Music, LogIn } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

export default function Hero() {
  const { user, login } = useAuth();

  return (
    <div className="relative pt-32 pb-20 sm:pt-40 sm:pb-24 lg:pb-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mx-auto max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel border border-white/20 mb-8">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-medium text-gray-200">새로운 차원의 디스코드 음악 경험</span>
          </div>
          
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight text-white mb-8 leading-tight">
            초고퀄리티 음악 봇, <br className="hidden sm:block" />
            <span className="text-gradient">Reborn Music</span>
          </h1>
          
          <p className="mt-6 text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            유튜브, 사운드클라우드, 스포티파이 완벽 지원. <br className="hidden sm:block" />
            웹패널과 대시보드를 통해 서버를 고급스럽게 관리하세요.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <Link href="/dashboard" className="w-full sm:w-auto px-8 py-4 rounded-full bg-white text-black font-bold text-lg hover:bg-gray-100 transition-all flex items-center justify-center gap-2 shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:shadow-[0_0_60px_rgba(255,255,255,0.5)] hover:scale-105">
                <Play className="w-5 h-5 fill-black" />
                대시보드 이동
              </Link>
            ) : (
              <button onClick={login} className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#5865F2] text-white font-bold text-lg hover:bg-[#4752C4] transition-all flex items-center justify-center gap-2 shadow-[0_0_40px_rgba(88,101,242,0.4)] hover:shadow-[0_0_60px_rgba(88,101,242,0.6)] hover:scale-105">
                <LogIn className="w-5 h-5" />
                Discord로 시작하기
              </button>
            )}
            <Link href="/#features" className="w-full sm:w-auto px-8 py-4 rounded-full glass-button text-white font-medium text-lg flex items-center justify-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              기능 알아보기
            </Link>
          </div>
        </motion.div>

        {/* Discord Bot Preview Mockup (Components V2) */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
          className="mt-20 relative mx-auto max-w-3xl text-left px-2 sm:px-0"
        >
          <div className="rounded-xl bg-[#313338] shadow-2xl overflow-hidden border border-[#1e1f22] w-full max-w-full">
            {/* Discord Header */}
            <div className="h-12 bg-[#2b2d31] border-b border-[#1e1f22] flex items-center px-4 gap-3">
              <div className="w-6 h-6 rounded-full bg-[#5865F2] flex items-center justify-center flex-shrink-0">
                <Music className="w-3 h-3 text-white" />
              </div>
              <span className="font-bold text-white text-sm truncate"># 음악-채널</span>
            </div>
            
            {/* Discord Message */}
            <div className="p-4 sm:p-6 flex gap-3 sm:gap-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex-shrink-0 flex items-center justify-center shadow-lg">
                <Music className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                  <span className="font-medium text-white text-base">Reborn Music</span>
                  <span className="text-[10px] sm:text-xs text-[#949ba4] bg-[#5865F2] text-white px-1 rounded flex items-center gap-1">
                    <svg className="w-3 h-3" viewBox="0 0 16 16" fill="currentColor"><path d="M7.4 11.17L4 8.62l-1.4 1.4 4.8 4.8 9.6-9.6L15.6 3.82z"/></svg>
                    BOT
                  </span>
                  <span className="text-xs text-[#949ba4]">오늘 오후 12:34</span>
                </div>
                
                {/* Embed */}
                <div className="mt-2 border-l-4 border-purple-500 bg-[#2b2d31] rounded-r-lg p-3 sm:p-4 w-full max-w-full overflow-hidden">
                  <div className="flex items-center gap-2 mb-2">
                    <Music className="w-4 h-4 text-purple-400 flex-shrink-0" />
                    <span className="font-bold text-white text-sm truncate">현재 재생 중인 곡</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-blue-400 hover:underline cursor-pointer mb-2 truncate break-all">
                    [MV] 아이유(IU) - 밤편지(Through the Night)
                  </h3>
                  <p className="text-xs sm:text-sm text-[#dbdee1] mb-4 truncate break-all">
                    요청자: <span className="font-medium text-white">@User</span> • 길이: 04:13
                  </p>
                  
                  {/* Progress Bar */}
                  <div className="flex items-center gap-2 sm:gap-3 text-xs text-[#949ba4] font-mono mb-4">
                    <span>01:23</span>
                    <div className="flex-1 h-1.5 bg-[#4e5058] rounded-full overflow-hidden">
                      <div className="h-full bg-purple-500 w-1/3 rounded-full"></div>
                    </div>
                    <span>04:13</span>
                  </div>
                  
                  {/* Components V2 - Dropdown */}
                  <div className="mb-3">
                    <div className="bg-[#1e1f22] border border-[#1e1f22] rounded p-2 flex items-center justify-between cursor-pointer hover:bg-[#2b2d31] transition-colors">
                      <span className="text-[#dbdee1] text-xs sm:text-sm truncate">🎵 재생 목록 선택 (3곡 대기 중)</span>
                      <svg className="w-4 h-4 text-[#dbdee1] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>
                  
                  {/* Components V2 - Buttons */}
                  <div className="flex flex-wrap gap-2">
                    <button className="px-3 sm:px-4 py-2 bg-[#5865F2] hover:bg-[#4752C4] text-white text-xs sm:text-sm font-medium rounded transition-colors flex items-center gap-1 sm:gap-2 flex-1 sm:flex-none justify-center">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg>
                      일시정지
                    </button>
                    <button className="px-3 sm:px-4 py-2 bg-[#4e5058] hover:bg-[#6d6f78] text-white text-xs sm:text-sm font-medium rounded transition-colors flex items-center gap-1 sm:gap-2 flex-1 sm:flex-none justify-center">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M5 4h3v16H5zm11 0h3v16h-3zm-6 8l-6-5v10z"/></svg>
                      스킵
                    </button>
                    <button className="px-3 sm:px-4 py-2 bg-[#4e5058] hover:bg-[#6d6f78] text-white text-xs sm:text-sm font-medium rounded transition-colors flex items-center gap-1 sm:gap-2 flex-1 sm:flex-none justify-center">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/></svg>
                      반복
                    </button>
                    <button className="px-3 sm:px-4 py-2 bg-[#da373c] hover:bg-[#a12828] text-white text-xs sm:text-sm font-medium rounded transition-colors flex items-center gap-1 sm:gap-2 flex-1 sm:flex-none justify-center">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 6h12v12H6z"/></svg>
                      정지
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Glow effects */}
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-3xl blur-2xl opacity-20 -z-10"></div>
        </motion.div>
      </div>
    </div>
  );
}

