'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { Server, Settings, Plus, Music, RefreshCw, LogIn, X, CheckCircle2, AlertCircle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/components/AuthProvider';
import { useState, useEffect } from 'react';
import { db } from '@/firebase';
import { collection, query, where, getDocs, setDoc, doc, updateDoc } from 'firebase/firestore';

interface DiscordGuild {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
  features: string[];
}

interface ServerData extends DiscordGuild {
  hasBot: boolean;
  hasLicense: boolean;
}

export default function ServersPage() {
  const { user, accessToken, firebaseUid, login } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [servers, setServers] = useState<ServerData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Custom Modal & Toast State
  const [licenseModal, setLicenseModal] = useState<{ isOpen: boolean; serverId: string | null }>({ isOpen: false, serverId: null });
  const [licenseKey, setLicenseKey] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchServers = async () => {
    if (!accessToken) return;
    setIsRefreshing(true);
    try {
      const response = await fetch('https://discord.com/api/users/@me/guilds', {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch servers');
      }
      
      const guilds: DiscordGuild[] = await response.json();
      
      // Filter servers where user has MANAGE_GUILD (0x20) or ADMINISTRATOR (0x8)
      const manageableGuilds = guilds.filter(guild => {
        const perms = BigInt(guild.permissions);
        return (perms & BigInt(0x20)) === BigInt(0x20) || (perms & BigInt(0x8)) === BigInt(0x8);
      });

      // Check licenses in Firestore
      const serverIds = manageableGuilds.map(g => g.id);
      const licensedServerIds = new Set<string>();
      
      if (serverIds.length > 0) {
        // Firestore 'in' queries are limited to 10 items, so we might need to chunk this in a real app
        // For prototype, we'll just fetch all server_licenses and filter locally
        const licensesSnapshot = await getDocs(collection(db, 'server_licenses'));
        licensesSnapshot.forEach(doc => {
          licensedServerIds.add(doc.data().serverId);
        });
      }

      const serverData: ServerData[] = manageableGuilds.map(guild => ({
        ...guild,
        hasBot: false, // We can't easily check if bot is in server without bot token, assume false for prototype unless licensed
        hasLicense: licensedServerIds.has(guild.id)
      }));

      setServers(serverData);
    } catch (error) {
      console.error('Error fetching servers:', error);
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      fetchServers();
    } else {
      setIsLoading(false);
    }
  }, [accessToken]);

  const handleRefresh = () => {
    fetchServers();
  };

  const handleRegisterLicense = (serverId: string) => {
    setLicenseKey('');
    setLicenseModal({ isOpen: true, serverId });
  };

  const submitLicense = async () => {
    if (!licenseKey.trim() || !licenseModal.serverId) return;
    setIsSubmitting(true);

    try {
      // 1. Check if license exists and is valid
      const licenseDoc = await getDocs(query(collection(db, 'licenses'), where('key', '==', licenseKey)));
      if (licenseDoc.empty) {
        showToast('유효하지 않은 라이센스 키입니다.', 'error');
        setIsSubmitting(false);
        return;
      }

      const licenseData = licenseDoc.docs[0].data();
      if (licenseData.status === '만료') {
        showToast('만료된 라이센스입니다.', 'error');
        setIsSubmitting(false);
        return;
      }

      if (licenseData.uses >= licenseData.maxUses) {
        showToast('라이센스 사용 횟수를 초과했습니다.', 'error');
        setIsSubmitting(false);
        return;
      }

      // 2. Register license to server
      await setDoc(doc(db, 'server_licenses', licenseModal.serverId), {
        serverId: licenseModal.serverId,
        licenseKey: licenseKey,
        registeredBy: firebaseUid || 'unknown',
        registeredAt: new Date().toISOString()
      });

      // 3. Increment license uses
      await updateDoc(doc(db, 'licenses', licenseDoc.docs[0].id), {
        uses: licenseData.uses + 1,
        status: '활성'
      });

      showToast('라이센스가 성공적으로 등록되었습니다!', 'success');
      setLicenseModal({ isOpen: false, serverId: null });
      fetchServers(); // Refresh the list
    } catch (error) {
      console.error('Error registering license:', error);
      showToast('라이센스 등록 중 오류가 발생했습니다.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };
  const getIconUrl = (guild: DiscordGuild) => {
    if (guild.icon) {
      return `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png`;
    }
    return null;
  };

  return (
    <DashboardLayout>
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border ${
              toast.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            } backdrop-blur-xl`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* License Modal */}
      <AnimatePresence>
        {licenseModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setLicenseModal({ isOpen: false, serverId: null })}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-md bg-[#111214] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-purple-500" />
                  라이센스 등록
                </h3>
                <button 
                  onClick={() => setLicenseModal({ isOpen: false, serverId: null })}
                  className="text-gray-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <p className="text-gray-400 text-sm mb-6">
                  발급받은 프리미엄 라이센스 키를 입력해주세요. 라이센스를 등록하면 봇의 모든 프리미엄 기능을 이 서버에서 사용할 수 있습니다.
                </p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      라이센스 키
                    </label>
                    <input
                      type="password"
                      value={licenseKey}
                      onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                      placeholder="XXXX-XXXX-XXXX-XXXX"
                      className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-xl text-white font-mono placeholder:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                      autoFocus
                    />
                  </div>
                  <button
                    onClick={submitLicense}
                    disabled={isSubmitting || !licenseKey.trim()}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-all disabled:opacity-50 disabled:hover:shadow-none flex justify-center items-center gap-2"
                  >
                    {isSubmitting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Music className="w-5 h-5" />}
                    {isSubmitting ? '등록 중...' : '라이센스 활성화'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Server className="w-8 h-8 text-purple-500" />
              서버 관리
            </h1>
            <p className="text-gray-400 mt-2">내가 관리하는 디스코드 서버 목록입니다.</p>
          </div>
          
          {user && (
            <div className="flex gap-3">
              <button 
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-medium flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                서버 목록 새로고침
              </button>
            </div>
          )}
        </div>

        {!user ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl border border-white/10 p-12 flex flex-col items-center justify-center text-center"
          >
            <div className="w-20 h-20 rounded-full bg-[#5865F2]/20 flex items-center justify-center mb-6">
              <Server className="w-10 h-10 text-[#5865F2]" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">디스코드 연동이 필요합니다</h2>
            <p className="text-gray-400 max-w-md mb-8">
              서버 목록을 불러오고 봇을 관리하려면 디스코드 계정으로 로그인해야 합니다.
            </p>
            <button 
              onClick={login}
              className="px-8 py-4 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white font-bold text-lg transition-all flex items-center gap-3 shadow-[0_0_30px_rgba(88,101,242,0.3)] hover:shadow-[0_0_50px_rgba(88,101,242,0.5)]"
            >
              <LogIn className="w-5 h-5" />
              Discord로 로그인하여 연동하기
            </button>
          </motion.div>
        ) : isLoading ? (
          <div className="flex justify-center items-center h-64">
            <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
          </div>
        ) : servers.length === 0 ? (
          <div className="glass-panel rounded-2xl border border-white/10 p-12 text-center">
            <p className="text-gray-400">관리 권한이 있는 서버가 없습니다.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servers.map((server, index) => (
              <motion.div
                key={server.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass-panel rounded-2xl border border-white/10 p-6 flex flex-col"
              >
                <div className="flex items-start justify-between mb-6">
                  {server.icon ? (
                    <img src={getIconUrl(server)!} alt={server.name} className="w-16 h-16 rounded-2xl shadow-lg border border-white/10" />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gray-800 to-black border border-white/10 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
                      {server.name.charAt(0)}
                    </div>
                  )}
                  {server.hasLicense && (
                    <span className="px-2 py-1 rounded-md bg-purple-500/20 text-purple-400 text-xs font-bold border border-purple-500/30">
                      PREMIUM
                    </span>
                  )}
                </div>
                
                <h3 className="text-xl font-bold text-white mb-1 truncate" title={server.name}>{server.name}</h3>
                <p className="text-sm text-gray-400 mb-6">
                  {server.hasLicense ? '봇이 프리미엄으로 활성화되었습니다.' : '봇을 초대하거나 라이센스를 등록하세요.'}
                </p>
                
                <div className="mt-auto flex gap-3">
                  {!server.hasLicense ? (
                    <>
                      <a 
                        href={`https://discord.com/api/oauth2/authorize?client_id=${process.env.NEXT_PUBLIC_DISCORD_CLIENT_ID || '1347802967677341768'}&permissions=8&scope=bot%20applications.commands&guild_id=${server.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 py-2.5 rounded-xl bg-[#5865F2] hover:bg-[#4752C4] text-white text-sm font-bold hover:shadow-[0_0_20px_rgba(88,101,242,0.4)] transition-all flex items-center justify-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        초대하기
                      </a>
                      <button 
                        onClick={() => handleRegisterLicense(server.id)}
                        className="flex-1 py-2.5 rounded-xl glass-button text-purple-300 text-sm font-bold transition-colors flex items-center justify-center gap-2 border border-purple-500/30 hover:bg-purple-500/10"
                      >
                        <Music className="w-4 h-4" />
                        라이센스 등록
                      </button>
                    </>
                  ) : (
                    <button 
                      className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-bold hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                    >
                      <Settings className="w-4 h-4" />
                      서버 봇 설정 관리
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
