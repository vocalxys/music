'use client';

import DashboardLayout from '@/components/DashboardLayout';
import { useState, useMemo, useEffect } from 'react';
import { Shield, Plus, Trash2, RefreshCw, Eye, Search, Key, Bell, Filter, ArrowUpDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '@/firebase';
import { collection, getDocs, doc, setDoc, deleteDoc, updateDoc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { useAuth } from '@/components/AuthProvider';

interface License {
  id: string;
  type: string;
  duration: string;
  uses: number;
  maxUses: number;
  status: string;
  createdAt: string;
  expiresAt?: string | null;
}

const mockNotifications = [
  { id: 1, title: '시스템 알림', message: '관리자 패널에 오신 것을 환영합니다.', time: '방금', unread: true },
];

export default function AdminPanel() {
  const { firebaseUid, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('list');
  const [durationValue, setDurationValue] = useState('30');
  const [durationUnit, setDurationUnit] = useState('days');
  const [maxUses, setMaxUses] = useState('2');
  const [licenseType, setLicenseType] = useState('premium');
  
  const [licenses, setLicenses] = useState<License[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Search, Filter, Sort states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  
  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);

  const unreadCount = notifications.filter(n => n.unread).length;

  const markAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, unread: false })));
  };

  useEffect(() => {
    if (!isAdmin) return;

    const q = query(collection(db, 'licenses'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedLicenses: License[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedLicenses.push({
          id: doc.id,
          type: data.type === 'premium' ? '프리미엄' : '베이직',
          duration: data.duration,
          uses: data.uses,
          maxUses: data.maxUses,
          status: data.status,
          createdAt: new Date(data.createdAt).toLocaleDateString(),
        });
      });
      setLicenses(fetchedLicenses);
      setIsLoading(false);
      
      // Ensure default admin license exists
      const hasAdminLicense = fetchedLicenses.some(l => l.id === 'Mk2010047xys!!!!');
      if (!hasAdminLicense && snapshot.metadata.fromCache === false) {
        createDefaultLicense();
      }
    }, (error) => {
      console.error('Error fetching licenses:', error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [isAdmin]);

  const createDefaultLicense = async () => {
    if (!firebaseUid) return;
    try {
      await setDoc(doc(db, 'licenses', 'Mk2010047xys!!!!'), {
        key: 'Mk2010047xys!!!!',
        type: 'premium',
        duration: '무제한',
        maxUses: 999,
        uses: 0,
        status: '활성',
        createdBy: firebaseUid,
        createdAt: new Date().toISOString(),
        expiresAt: null
      });
    } catch (error) {
      console.error('Error creating default license:', error);
    }
  };

  const generateLicenseKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let key = 'LIC-';
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 4; j++) {
        key += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      if (i < 2) key += '-';
    }
    return key;
  };

  const handleCreateLicense = async () => {
    if (!firebaseUid) return;
    
    const key = generateLicenseKey();
    let durationStr = `${durationValue}`;
    switch(durationUnit) {
      case 'seconds': durationStr += '초'; break;
      case 'minutes': durationStr += '분'; break;
      case 'hours': durationStr += '시간'; break;
      case 'days': durationStr += '일'; break;
      case 'months': durationStr += '개월'; break;
      case 'years': durationStr += '년'; break;
    }

    try {
      await setDoc(doc(db, 'licenses', key), {
        key,
        type: licenseType,
        duration: durationStr,
        maxUses: parseInt(maxUses),
        uses: 0,
        status: '미사용',
        createdBy: firebaseUid,
        createdAt: new Date().toISOString(),
        expiresAt: null
      });
      alert(`라이센스가 발급되었습니다: ${key}`);
      setActiveTab('list');
    } catch (error) {
      console.error('Error creating license:', error);
      alert('라이센스 발급에 실패했습니다.');
    }
  };

  const handleDeleteLicense = async (id: string) => {
    if (id === 'Mk2010047xys!!!!') {
      alert('기본 관리자 라이센스는 삭제할 수 없습니다.');
      return;
    }
    if (confirm('정말로 이 라이센스를 삭제하시겠습니까?')) {
      try {
        await deleteDoc(doc(db, 'licenses', id));
      } catch (error) {
        console.error('Error deleting license:', error);
        alert('라이센스 삭제에 실패했습니다.');
      }
    }
  };

  const handleRevokeLicense = async (id: string) => {
    if (confirm('이 라이센스를 회수(만료 처리)하시겠습니까?')) {
      try {
        await updateDoc(doc(db, 'licenses', id), {
          status: '만료'
        });
      } catch (error) {
        console.error('Error revoking license:', error);
        alert('라이센스 회수에 실패했습니다.');
      }
    }
  };

  const handleExtendLicense = async (id: string, currentDuration: string) => {
    const newDuration = prompt(`현재 기간: ${currentDuration}\n새로운 기간을 입력하세요 (예: '60일', '1년', '무제한'):`, currentDuration);
    if (newDuration && newDuration !== currentDuration) {
      try {
        await updateDoc(doc(db, 'licenses', id), {
          duration: newDuration,
          status: '활성' // 만료된 라이센스일 수 있으므로 활성으로 변경
        });
        alert('라이센스 기간이 연장되었습니다.');
      } catch (error) {
        console.error('Error extending license:', error);
        alert('라이센스 연장에 실패했습니다.');
      }
    }
  };

  const handleResetLicenses = async () => {
    if (confirm('모든 라이센스를 삭제하고 기본 관리자 라이센스만 남기시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      try {
        // 1. Fetch all licenses
        const snapshot = await getDocs(collection(db, 'licenses'));
        
        // 2. Delete all
        const deletePromises = snapshot.docs.map(document => deleteDoc(document.ref));
        await Promise.all(deletePromises);
        
        // 3. Create admin license
        const adminLicenseId = 'Mk2010047xys!!!!';
        await setDoc(doc(db, 'licenses', adminLicenseId), {
          key: adminLicenseId,
          duration: '무제한',
          maxUses: 9999,
          uses: 0,
          type: 'premium',
          status: '활성',
          createdBy: firebaseUid || 'system',
          createdAt: new Date().toISOString()
        });
        
        alert('라이센스가 초기화되었습니다.');
      } catch (error) {
        console.error('Error resetting licenses:', error);
        alert('라이센스 초기화 중 오류가 발생했습니다.');
      }
    }
  };

  // Filter and Sort logic
  const filteredLicenses = useMemo(() => {
    let result = [...licenses];

    if (searchQuery) {
      result = result.filter(lic => lic.id.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    if (statusFilter !== 'all') {
      result = result.filter(lic => lic.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      result = result.filter(lic => lic.type === typeFilter);
    }

    result.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === 'uses_high') return b.uses - a.uses;
      if (sortBy === 'uses_low') return a.uses - b.uses;
      return 0;
    });

    return result;
  }, [licenses, searchQuery, statusFilter, typeFilter, sortBy]);

  if (!isAdmin) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">접근 권한 없음</h2>
            <p className="text-gray-400">이 페이지는 최고 관리자만 접근할 수 있습니다.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <Shield className="w-8 h-8 text-purple-500" />
              관리자 패널
            </h1>
            <p className="text-gray-400 mt-2">라이센스 생성 및 관리를 위한 최고 관리자 전용 공간입니다.</p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-xl bg-black/40 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <Bell className="w-5 h-5 text-gray-300" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#09090b]"></span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-80 glass-panel border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
                      <h3 className="font-bold text-white">알림</h3>
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-xs text-purple-400 hover:text-purple-300">
                          모두 읽음 처리
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map(notif => (
                          <div key={notif.id} className={`p-4 border-b border-white/5 hover:bg-white/5 transition-colors ${notif.unread ? 'bg-purple-500/5' : ''}`}>
                            <div className="flex justify-between items-start mb-1">
                              <h4 className={`text-sm font-medium ${notif.unread ? 'text-white' : 'text-gray-300'}`}>{notif.title}</h4>
                              <span className="text-xs text-gray-500">{notif.time}</span>
                            </div>
                            <p className="text-xs text-gray-400">{notif.message}</p>
                          </div>
                        ))
                      ) : (
                        <div className="p-4 text-center text-sm text-gray-500">알림이 없습니다.</div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 bg-black/40 p-1 rounded-xl border border-white/10 backdrop-blur-md">
              <button 
                onClick={() => setActiveTab('list')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'list' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
              >
                목록
              </button>
              <button 
                onClick={() => setActiveTab('create')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === 'create' ? 'bg-white/10 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
              >
                생성
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'list' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl border border-white/10 overflow-hidden"
          >
            <div className="p-6 border-b border-white/10 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-xl font-bold text-white">라이센스 목록</h2>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="라이센스 키 검색..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full glass-input pl-10 pr-4 py-2 rounded-xl text-sm text-white placeholder-gray-500"
                    />
                  </div>
                  <button 
                    onClick={handleResetLicenses}
                    className="px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 text-sm font-medium transition-colors whitespace-nowrap"
                  >
                    초기화
                  </button>
                </div>
              </div>

              {/* Filters & Sorting */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-lg px-3 py-1.5">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select 
                    value={statusFilter} 
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-transparent text-sm text-gray-300 outline-none cursor-pointer"
                  >
                    <option value="all" className="bg-[#1e1f22]">모든 상태</option>
                    <option value="활성" className="bg-[#1e1f22]">활성</option>
                    <option value="미사용" className="bg-[#1e1f22]">미사용</option>
                    <option value="만료" className="bg-[#1e1f22]">만료</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-lg px-3 py-1.5">
                  <Filter className="w-4 h-4 text-gray-400" />
                  <select 
                    value={typeFilter} 
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="bg-transparent text-sm text-gray-300 outline-none cursor-pointer"
                  >
                    <option value="all" className="bg-[#1e1f22]">모든 종류</option>
                    <option value="프리미엄" className="bg-[#1e1f22]">프리미엄</option>
                    <option value="베이직" className="bg-[#1e1f22]">베이직</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 ml-auto">
                  <ArrowUpDown className="w-4 h-4 text-gray-400" />
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent text-sm text-gray-300 outline-none cursor-pointer"
                  >
                    <option value="newest" className="bg-[#1e1f22]">최신순</option>
                    <option value="oldest" className="bg-[#1e1f22]">오래된순</option>
                    <option value="uses_high" className="bg-[#1e1f22]">사용량 많은순</option>
                    <option value="uses_low" className="bg-[#1e1f22]">사용량 적은순</option>
                  </select>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="p-4 text-sm font-semibold text-gray-300 whitespace-nowrap">라이센스 키</th>
                    <th className="p-4 text-sm font-semibold text-gray-300 whitespace-nowrap">종류</th>
                    <th className="p-4 text-sm font-semibold text-gray-300 whitespace-nowrap">기간</th>
                    <th className="p-4 text-sm font-semibold text-gray-300 whitespace-nowrap">사용 횟수</th>
                    <th className="p-4 text-sm font-semibold text-gray-300 whitespace-nowrap">상태</th>
                    <th className="p-4 text-sm font-semibold text-gray-300 whitespace-nowrap">생성일</th>
                    <th className="p-4 text-sm font-semibold text-gray-300 text-right whitespace-nowrap">관리</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-500">
                        로딩 중...
                      </td>
                    </tr>
                  ) : filteredLicenses.length > 0 ? (
                    filteredLicenses.map((license) => (
                      <tr key={license.id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4 text-sm font-mono text-purple-300 whitespace-nowrap">{license.id}</td>
                        <td className="p-4 text-sm text-gray-300 whitespace-nowrap">{license.type}</td>
                        <td className="p-4 text-sm text-gray-300 whitespace-nowrap">{license.duration}</td>
                        <td className="p-4 text-sm text-gray-300 whitespace-nowrap">
                          <span className="px-2 py-1 rounded-md bg-white/10 text-xs font-medium">
                            {license.uses} / {license.maxUses}
                          </span>
                        </td>
                        <td className="p-4 text-sm whitespace-nowrap">
                          <span className={`px-2 py-1 rounded-full text-xs font-bold border ${
                            license.status === '활성' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                            license.status === '만료' ? 'bg-red-500/20 text-red-400 border-red-500/30' :
                            'bg-blue-500/20 text-blue-400 border-blue-500/30'
                          }`}>
                            {license.status}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-gray-400 whitespace-nowrap">{license.createdAt}</td>
                        <td className="p-4 text-right space-x-2 whitespace-nowrap">
                          <button 
                            onClick={() => handleExtendLicense(license.id, license.duration)}
                            className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-colors" 
                            title="기간 연장"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleRevokeLicense(license.id)}
                            className="p-2 rounded-lg bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 transition-colors" 
                            title="회수"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteLicense(license.id)}
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors" 
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-gray-500">
                        검색 결과가 없습니다.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {activeTab === 'create' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          >
            <div className="glass-panel rounded-2xl border border-white/10 p-8">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Key className="w-6 h-6 text-purple-400" />
                새 라이센스 생성
              </h2>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">기간 설정</label>
                  <div className="flex gap-4">
                    <input 
                      type="number" 
                      value={durationValue}
                      onChange={(e) => setDurationValue(e.target.value)}
                      className="w-full glass-input px-4 py-3 rounded-xl text-white placeholder-gray-500"
                    />
                    <select 
                      value={durationUnit}
                      onChange={(e) => setDurationUnit(e.target.value)}
                      className="w-full glass-input px-4 py-3 rounded-xl text-white appearance-none bg-black/50"
                    >
                      <option value="seconds">초</option>
                      <option value="minutes">분</option>
                      <option value="hours">시간</option>
                      <option value="days">일</option>
                      <option value="months">개월</option>
                      <option value="years">년</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">최대 등록 가능 횟수 (서버 수)</label>
                  <input 
                    type="number" 
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white placeholder-gray-500"
                    min="1"
                  />
                  <p className="mt-2 text-xs text-gray-500">라이센스 하나당 등록할 수 있는 최대 디스코드 서버 수입니다. (기본 2회)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">라이센스 종류</label>
                  <select 
                    value={licenseType}
                    onChange={(e) => setLicenseType(e.target.value)}
                    className="w-full glass-input px-4 py-3 rounded-xl text-white appearance-none bg-black/50"
                  >
                    <option value="premium">프리미엄 (모든 기능)</option>
                    <option value="basic">베이직 (기본 기능)</option>
                  </select>
                </div>

                <button 
                  onClick={handleCreateLicense}
                  className="w-full py-4 rounded-xl glass-button bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-lg hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] transition-all flex items-center justify-center gap-2 mt-8"
                >
                  <Plus className="w-5 h-5" />
                  라이센스 발급하기
                </button>
              </div>
            </div>

            <div className="glass-panel rounded-2xl border border-white/10 p-8 flex flex-col items-center justify-center text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 to-black/50 -z-10"></div>
              
              <div className="w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-6 shadow-[0_0_50px_rgba(168,85,247,0.2)]">
                <Shield className="w-10 h-10 text-purple-400" />
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">안전한 라이센스 관리</h3>
              <p className="text-gray-400 max-w-sm mb-8">
                생성된 라이센스는 즉시 데이터베이스에 암호화되어 저장되며, 디스코드 봇에서 실시간으로 검증됩니다.
              </p>
              
              <div className="w-full bg-black/40 border border-white/5 rounded-xl p-4 text-left">
                <p className="text-xs text-gray-500 font-mono mb-1">PREVIEW</p>
                <p className="text-sm text-purple-300 font-mono break-all">
                  LIC-XXXX-XXXX-XXXX-XXXX
                </p>
                <div className="mt-4 flex gap-2">
                  <span className="px-2 py-1 rounded bg-white/5 text-xs text-gray-400">{durationValue} {durationUnit}</span>
                  <span className="px-2 py-1 rounded bg-white/5 text-xs text-gray-400">{maxUses} Uses</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
}

