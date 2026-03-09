import DashboardLayout from '@/components/DashboardLayout';
import { Activity, Server, Users, Music } from 'lucide-react';

const stats = [
  { name: '연결된 서버', value: '12', icon: Server, color: 'text-blue-400' },
  { name: '활성 유저', value: '1,234', icon: Users, color: 'text-green-400' },
  { name: '재생 중인 곡', value: '45', icon: Music, color: 'text-purple-400' },
  { name: '시스템 상태', value: '정상', icon: Activity, color: 'text-pink-400' },
];

export default function Dashboard() {
  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">대시보드</h1>
          <p className="text-gray-400 mt-2">Reborn Music 봇의 현재 상태를 확인하세요.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat) => (
            <div key={stat.name} className="glass-panel p-6 rounded-2xl border border-white/10 hover:border-white/20 transition-all">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">{stat.name}</p>
                  <p className="mt-2 text-3xl font-bold text-white">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Activity */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6">
            <h2 className="text-xl font-bold text-white mb-6">최근 활동</h2>
            <div className="space-y-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-white/10 flex items-center justify-center">
                    <Music className="w-4 h-4 text-purple-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">서버 {i}에서 노래 재생 시작</p>
                    <p className="text-xs text-gray-400">2분 전</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* License Status */}
          <div className="glass-panel rounded-2xl border border-white/10 p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2"></div>
            
            <h2 className="text-xl font-bold text-white mb-6">내 라이센스 상태</h2>
            
            <div className="bg-gradient-to-br from-purple-900/40 to-black/40 border border-purple-500/30 rounded-xl p-6 mb-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold text-white">프리미엄 라이센스</h3>
                  <p className="text-sm text-purple-300">활성화됨</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-bold border border-green-500/30">
                  ACTIVE
                </span>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">만료일</span>
                  <span className="text-white font-medium">2026-12-31</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">등록된 서버</span>
                  <span className="text-white font-medium">1 / 2</span>
                </div>
                
                <div className="w-full bg-white/10 rounded-full h-2 mt-2">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full" style={{ width: '50%' }}></div>
                </div>
              </div>
            </div>
            
            <button className="w-full py-3 rounded-xl glass-button text-white font-medium hover:bg-white/10 transition-colors">
              라이센스 연장하기
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
