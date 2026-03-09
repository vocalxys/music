'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { Settings, User, Bell, Shield, Key } from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '@/components/AuthProvider';

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Settings className="w-8 h-8 text-purple-500" />
            설정
          </h1>
          <p className="text-gray-400 mt-2">계정 및 대시보드 환경설정을 관리하세요.</p>
        </div>

        <div className="space-y-8">
          {/* Profile Settings */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl border border-white/10 overflow-hidden"
          >
            <div className="p-6 border-b border-white/10 flex items-center gap-3">
              <User className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white">프로필 설정</h2>
            </div>
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-6">
                {user?.avatar ? (
                  <img src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`} alt="Avatar" className="w-20 h-20 rounded-full shadow-lg" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                    {user ? user.username.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
                <div>
                  <button className="px-4 py-2 rounded-xl glass-button text-sm font-medium text-white mb-2" disabled>
                    디스코드에서 변경
                  </button>
                  <p className="text-xs text-gray-400">아바타는 디스코드 프로필을 따릅니다.</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">디스코드 닉네임</label>
                  <input 
                    type="text" 
                    value={user ? user.username : '로그인 필요'}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white placeholder-gray-500"
                    disabled
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">이메일 주소</label>
                  <input 
                    type="email" 
                    value={user?.email || '이메일 정보 없음'}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white placeholder-gray-500"
                    disabled
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* License Settings */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel rounded-2xl border border-white/10 overflow-hidden"
          >
            <div className="p-6 border-b border-white/10 flex items-center gap-3">
              <Key className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white">라이센스 관리</h2>
            </div>
            <div className="p-6">
              <div className="bg-black/40 border border-white/5 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">새 라이센스 등록</h3>
                  <p className="text-sm text-gray-400">구매하거나 발급받은 라이센스 키를 입력하여 프리미엄 기능을 활성화하세요.</p>
                </div>
                <div className="flex w-full md:w-auto gap-2">
                  <button 
                    onClick={() => window.location.href = '/dashboard/servers'}
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold whitespace-nowrap hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all"
                  >
                    서버 관리 페이지로 이동하여 등록하기
                  </button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Notification Settings */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-panel rounded-2xl border border-white/10 overflow-hidden"
          >
            <div className="p-6 border-b border-white/10 flex items-center gap-3">
              <Bell className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-bold text-white">알림 설정</h2>
            </div>
            <div className="p-6 space-y-4">
              {[
                { title: '라이센스 만료 알림', desc: '라이센스 만료 3일 전에 알림을 받습니다.' },
                { title: '서버 상태 알림', desc: '봇이 오프라인이 되거나 오류가 발생하면 알림을 받습니다.' },
                { title: '업데이트 소식', desc: '새로운 기능이나 패치 노트를 받습니다.' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                  <div>
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="text-xs text-gray-400 mt-1">{item.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
                  </label>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
