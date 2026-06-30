import React, { useState, useEffect } from 'react';
import { User, Item, Batch, Transaction, Role, RolePermission } from './types';
import { mockUsers, mockItems, mockBatches, mockTransactions } from './mockData';
import { calculateTotalStock } from './utils';

// Import Custom Components
import RoleSelector from './components/RoleSelector';
import DashboardOverview from './components/DashboardOverview';
import PenerimaanForm from './components/PenerimaanForm';
import PengeluaranForm from './components/PengeluaranForm';
import LaporanHACCP from './components/LaporanHACCP';
import AuthScreen from './components/AuthScreen';
import AdminPanel from './components/AdminPanel';
import ProfilePhotoModal from './components/ProfilePhotoModal';
import GiziSyncLogo, { LogoSettings, DEFAULT_LOGO_SETTINGS } from './components/GiziSyncLogo';
import LogoSettingsModal from './components/LogoSettingsModal';
import GoogleSheetsSync from './components/GoogleSheetsSync';
import { getAccessToken, exportToSpreadsheet, initAuth } from './lib/sheetsService';

// Icons
import { 
  Shield, 
  Layers, 
  FileCheck2, 
  ArrowDownLeft, 
  ArrowUpRight, 
  LogOut, 
  RefreshCw, 
  CloudRain, 
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Database,
  Lock,
  UserCheck2,
  ShieldAlert,
  Users,
  Clock,
  Settings,
  FileSpreadsheet
} from 'lucide-react';

export default function App() {
  // Global Users State persisted in localStorage
  const [usersList, setUsersList] = useState<User[]>(() => {
    const saved = localStorage.getItem('gizisync_users_list');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return mockUsers;
  });

  // Global Session State
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('gizisync_current_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null; // Starts as logged out to show AuthScreen first!
  });

  // State to track temporary blocked or pending users trying to access
  const [tempBlockedUser, setTempBlockedUser] = useState<User | null>(null);

  const [rolePermissions, setRolePermissions] = useState<Record<Role, RolePermission>>(() => {
    const saved = localStorage.getItem('gizisync_role_permissions');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      'Kepala Gudang': { canInputMasuk: true, canInputKeluar: true, canAuditHACCP: true },
      'Ahli Gizi': { canInputMasuk: true, canInputKeluar: true, canAuditHACCP: true },
      'Akuntan': { canInputMasuk: false, canInputKeluar: false, canAuditHACCP: false },
      'Juru Masak': { canInputMasuk: false, canInputKeluar: true, canAuditHACCP: false },
      'ASLAP': { canInputMasuk: true, canInputKeluar: false, canAuditHACCP: true },
      'Tim Persiapan': { canInputMasuk: true, canInputKeluar: false, canAuditHACCP: false },
      'Tim Pemorsian': { canInputMasuk: false, canInputKeluar: true, canAuditHACCP: false },
    };
  });

  useEffect(() => {
    localStorage.setItem('gizisync_role_permissions', JSON.stringify(rolePermissions));
  }, [rolePermissions]);

  const [items, setItems] = useState<Item[]>(mockItems);
  const [batches, setBatches] = useState<Batch[]>(mockBatches);
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'penerimaan' | 'pengeluaran' | 'laporan' | 'admin' | 'sheets'>('dashboard');
  const [activeProgram, setActiveProgram] = useState<'SPPGA' | 'SPPGB'>('SPPGA');

  // Google Sheets integration states
  const [activeSpreadsheetId, setActiveSpreadsheetId] = useState<string>(() => {
    return localStorage.getItem('gizisync_active_spreadsheet_id') || '';
  });
  const [autoSync, setAutoSync] = useState<boolean>(() => {
    return localStorage.getItem('gizisync_auto_sync') === 'true';
  });

  // Sync Google Sheets settings to localStorage
  useEffect(() => {
    localStorage.setItem('gizisync_active_spreadsheet_id', activeSpreadsheetId);
  }, [activeSpreadsheetId]);

  useEffect(() => {
    localStorage.setItem('gizisync_auto_sync', autoSync ? 'true' : 'false');
  }, [autoSync]);

  // Auth initialization for Sheets
  useEffect(() => {
    const unsubscribe = initAuth();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Automated background synchronization when collections change
  useEffect(() => {
    if (autoSync && activeSpreadsheetId) {
      const token = getAccessToken();
      if (token) {
        const timeoutId = setTimeout(() => {
          exportToSpreadsheet(token, activeSpreadsheetId, items, batches, transactions)
            .then(() => console.log('Google Sheets Auto-sync successful.'))
            .catch((err) => console.error('Google Sheets Auto-sync failed:', err));
        }, 1200); // 1.2s debounce to prevent API rate limits during rapid actions
        return () => clearTimeout(timeoutId);
      }
    }
  }, [items, batches, transactions, autoSync, activeSpreadsheetId]);

  const [photoEditingUser, setPhotoEditingUser] = useState<User | null>(null);

  const [logoSettings, setLogoSettings] = useState<LogoSettings>(() => {
    const saved = localStorage.getItem('gizisync_logo_settings');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_LOGO_SETTINGS;
  });

  const [showLogoSettingsModal, setShowLogoSettingsModal] = useState(false);

  const handleSaveLogoSettings = (newSettings: LogoSettings) => {
    setLogoSettings(newSettings);
    localStorage.setItem('gizisync_logo_settings', JSON.stringify(newSettings));
  };

  const handleSaveProfilePhoto = (userId: string, newAvatarUrl: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, avatar: newAvatarUrl };
      }
      return u;
    }));

    if (currentUser && currentUser.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, avatar: newAvatarUrl } : null);
    }
  };

  // Sync usersList with localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('gizisync_users_list', JSON.stringify(usersList));
  }, [usersList]);

  // Sync currentUser with localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('gizisync_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('gizisync_current_user');
    }
  }, [currentUser]);

  // Callback to switch user from RoleSelector
  const handleUserChange = (user: User) => {
    // Only switch if approved or is main admin
    if (user.status === 'APPROVED' || user.email === 'syukriyusuf82@gmail.com') {
      setCurrentUser(user);
      setTempBlockedUser(null);
    } else {
      setTempBlockedUser(user);
      setCurrentUser(null);
    }
  };

  // Auth screen handlers
  const handleLoginSuccess = (user: User) => {
    if (user.status === 'APPROVED' || user.email.toLowerCase() === 'syukriyusuf82@gmail.com') {
      setCurrentUser(user);
      setTempBlockedUser(null);
      
      // If the admin logged in, open admin panel tab
      if (user.email.toLowerCase() === 'syukriyusuf82@gmail.com') {
        setActiveTab('admin');
      } else {
        setActiveTab('dashboard');
      }
    } else {
      setTempBlockedUser(user);
    }
  };

  const handleRegisterUser = (newUser: User) => {
    setUsersList(prev => {
      // Avoid duplicate by email
      const filtered = prev.filter(u => u.email.toLowerCase() !== newUser.email.toLowerCase());
      return [...filtered, newUser];
    });
  };

  const handleUpdateUserStatus = (userId: string, newStatus: 'APPROVED' | 'PENDING' | 'BLOCKED') => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, status: newStatus };
      }
      return u;
    }));

    // If the updated user is current active session, sync it
    if (currentUser && currentUser.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  const handleUpdateUserExpiry = (userId: string, expiryDate: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        return { ...u, expiryDate };
      }
      return u;
    }));

    if (currentUser && currentUser.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, expiryDate } : null);
    }
  };

  const handleTerminateContract = (userId: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        return { 
          ...u, 
          isContractTerminated: true, 
          contractTerminatedAt: new Date().toLocaleString('id-ID')
        };
      }
      return u;
    }));

    // If current logged-in user got their contract terminated, log them out
    if (currentUser && currentUser.id === userId) {
      setCurrentUser(null);
    }
  };

  const handleReactivateContract = (userId: string) => {
    setUsersList(prev => prev.map(u => {
      if (u.id === userId) {
        return { 
          ...u, 
          isContractTerminated: false,
          contractTerminatedAt: undefined
        };
      }
      return u;
    }));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setTempBlockedUser(null);
    setActiveTab('dashboard');
  };

  // Callback to add a new incoming goods batch
  const handleAddBatch = (newBatch: Batch) => {
    const batchWithProgram = { ...newBatch, program: activeProgram };
    setBatches(prev => [batchWithProgram, ...prev]);

    // Automatically append to transactions log
    const newTx: Transaction = {
      id: `tx-in-${Date.now()}`,
      type: 'MASUK',
      itemId: newBatch.itemId,
      itemName: newBatch.itemName,
      lotNumber: newBatch.lotNumber,
      quantity: newBatch.initialQuantity,
      unit: newBatch.unit,
      date: `${newBatch.receiveDate} 11:04`,
      PIC: currentUser.name,
      notes: newBatch.qc.notes || 'Penerimaan baru',
      auditHACCP: newBatch.qc.status === 'Lolos',
      program: activeProgram
    };

    setTransactions(prev => [newTx, ...prev]);
  };

  // Callback to add a new Master Item
  const handleAddMasterItem = (newItem: Item) => {
    setItems(prev => [...prev, newItem]);
  };

  // Callback to dispense inventory (handles FIFO or FEFO)
  const handleDispense = (
    itemId: string,
    quantityToDispense: number,
    requesterName: string,
    picName: string,
    signatureUrl: string,
    notes: string,
    useFIFO: boolean
  ) => {
    // 1. Sort active batches of this item based on selected strategy, filtered by active program
    const itemBatches = [...batches]
      .filter(b => b.itemId === itemId && b.quantity > 0 && b.program === activeProgram)
      .sort((a, b) => {
        if (useFIFO) {
          // FIFO: Oldest receive date first
          return new Date(a.receiveDate).getTime() - new Date(b.receiveDate).getTime();
        } else {
          // FEFO: Earliest expiry date first
          return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
        }
      });

    let remaining = quantityToDispense;
    const updatedBatchesMap = new Map<string, number>(); // batchId -> newQuantity
    const newTransactions: Transaction[] = [];

    for (const batch of itemBatches) {
      if (remaining <= 0) break;

      const take = Math.min(batch.quantity, remaining);
      const newQty = batch.quantity - take;
      updatedBatchesMap.set(batch.id, newQty);

      // Create transaction for this specific lot release
      const tx: Transaction = {
        id: `tx-out-${Date.now()}-${batch.id}`,
        type: 'KELUAR',
        itemId: itemId,
        itemName: batch.itemName,
        lotNumber: batch.lotNumber,
        quantity: take,
        unit: batch.unit,
        date: '2026-06-26 11:04',
        PIC: picName,
        requester: requesterName,
        signature: signatureUrl,
        notes: notes || `Pengeluaran ${useFIFO ? 'FIFO' : 'FEFO'}`,
        auditHACCP: true,
        program: activeProgram
      };

      newTransactions.push(tx);
      remaining -= take;
    }

    // 2. Apply updates to state
    setBatches(prev => 
      prev.map(b => {
        if (updatedBatchesMap.has(b.id)) {
          return { ...b, quantity: updatedBatchesMap.get(b.id)! };
        }
        return b;
      })
    );

    setTransactions(prev => [...newTransactions, ...prev]);
  };

  // Reset demo databases to default mock values
  const handleResetDatabase = () => {
    if (window.confirm('Apakah Anda yakin ingin menyetel ulang data demo gudang kembali ke awal?')) {
      setItems(mockItems);
      setBatches(mockBatches);
      setTransactions(mockTransactions);
      setActiveTab('dashboard');
    }
  };

  // Dynamic stats and filtered data for Program Isolation
  const totalStokA = batches
    .filter(b => b.program === 'SPPGA' && b.quantity > 0)
    .reduce((sum, b) => sum + b.quantity, 0);
  const totalStokB = batches
    .filter(b => b.program === 'SPPGB' && b.quantity > 0)
    .reduce((sum, b) => sum + b.quantity, 0);

  const txCountA = transactions.filter(t => t.program === 'SPPGA').length;
  const txCountB = transactions.filter(t => t.program === 'SPPGB').length;

  const filteredBatches = batches.filter(b => b.program === activeProgram);
  const filteredTransactions = transactions.filter(t => t.program === activeProgram);

  // User metrics for GiziSync Partition Control Dashboard
  const totalPenggunaAktif = usersList.filter(u => !u.isContractTerminated && (u.status === 'APPROVED' || u.email.toLowerCase() === 'syukriyusuf82@gmail.com')).length;
  const totalTidakDaftarTunggu = usersList.filter(u => !u.isContractTerminated && u.status !== 'PENDING').length;
  const totalMasaKontrakSelesai = usersList.filter(u => {
    if (u.isContractTerminated) return false;
    if (!u.expiryDate) return false;
    try {
      const expiry = new Date(u.expiryDate);
      if (isNaN(expiry.getTime())) return false;
      const today = new Date();
      today.setHours(0,0,0,0);
      expiry.setHours(0,0,0,0);
      return expiry < today;
    } catch (e) {
      return false;
    }
  }).length;

  const isLoggedMainAdmin = currentUser?.email.toLowerCase() === 'syukriyusuf82@gmail.com';
  const isLoggedDivisiAdmin = currentUser?.role === 'Kepala Gudang' || currentUser?.role === 'Ahli Gizi';
  const getDivisionRolesForUser = (role: string): string[] => {
    if (role === 'Kepala Gudang') {
      return ['Kepala Gudang', 'Tim Persiapan', 'Tim Pemorsian'];
    }
    if (role === 'Ahli Gizi') {
      return ['Ahli Gizi', 'Juru Masak', 'ASLAP'];
    }
    return [];
  };
  const divisionRolesList = currentUser ? getDivisionRolesForUser(currentUser.role) : [];
  const divisionUsersList = usersList.filter(u => divisionRolesList.includes(u.role));
  const totalDivisiAnggota = divisionUsersList.filter(u => !u.isContractTerminated).length;
  const totalDivisiDisetujui = divisionUsersList.filter(u => !u.isContractTerminated && u.status === 'APPROVED').length;
  const totalDivisiTertunda = divisionUsersList.filter(u => !u.isContractTerminated && u.status === 'PENDING').length;

  if (!currentUser) {
    if (tempBlockedUser) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden" id="blocked-screen">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-rose-950/20 via-slate-950 to-slate-950 pointer-events-none z-0" />
          
          <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4">
            <div className="inline-flex p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20 text-rose-500 mb-4 animate-pulse">
              <Lock className="w-8 h-8 animate-bounce" />
            </div>
            <h2 className="text-2xl font-black text-white tracking-tight leading-none">
              Akses Ditangguhkan / Menunggu Persetujuan
            </h2>
            <p className="mt-2 text-xs text-rose-400 uppercase tracking-widest font-mono">
              GiziSync Security Protocol
            </p>
          </div>

          <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
            <div className="bg-slate-900/95 border border-rose-500/20 py-8 px-6 sm:px-10 rounded-3xl shadow-2xl space-y-6 text-center">
              
              <div className="bg-rose-950/40 rounded-xl p-4 text-xs text-rose-300 leading-relaxed border border-rose-500/20">
                🔒 <strong>AKUN BELUM DIAKTIFKAN:</strong> Akun dengan email <strong>{tempBlockedUser.email}</strong> terdaftar, tetapi belum disetujui atau akses ditangguhkan oleh Admin Utama.
              </div>

              {/* Account details */}
              <div className="text-left bg-slate-950 rounded-xl p-4 border border-slate-800 space-y-2 text-xs">
                <div className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Detail Akun Anda:</div>
                <div className="flex justify-between border-b border-slate-900 pb-1.5 text-slate-300">
                  <span className="text-slate-500">Nama:</span>
                  <span className="font-bold">{tempBlockedUser.name}</span>
                </div>
                <div className="flex justify-between border-b border-slate-900 pb-1.5 text-slate-300">
                  <span className="text-slate-500">Email:</span>
                  <span className="font-bold font-mono">{tempBlockedUser.email}</span>
                </div>
                <div className="flex justify-between border-b border-slate-900 pb-1.5 text-slate-300">
                  <span className="text-slate-500">Instansi:</span>
                  <span className="font-bold">{tempBlockedUser.instansi || 'Belum diisi'}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span className="text-slate-500">Jabatan:</span>
                  <span className="font-bold">{tempBlockedUser.role}</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Silakan hubungi <strong>ADMIN UTAMA</strong> melalui email <strong className="text-teal-400 underline">syukriyusuf82@gmail.com</strong> untuk memberikan izin akses masuk ke dalam sistem.
              </p>

              <button
                onClick={handleLogout}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-black text-slate-900 bg-rose-400 hover:bg-rose-300 transition-all cursor-pointer"
              >
                Kembali ke Form Login
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <AuthScreen 
        usersList={usersList} 
        onLoginSuccess={handleLoginSuccess} 
        onRegisterUser={handleRegisterUser} 
        logoSettings={logoSettings}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col font-sans" id="gizisinc-app">
      
      {/* Top Banner Status Bar (Hidden during Print) */}
      <div className="bg-slate-900 text-slate-400 text-[11px] py-2 px-6 flex justify-between items-center print:hidden border-b border-slate-800 font-mono">
        <div className="flex items-center gap-4">
          <span className="text-emerald-400 font-bold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            STANDAR AUDIT ISO-22000 & HACCP SEHAT
          </span>
          <span className="hidden md:inline">|</span>
          <span className="hidden md:inline">Penyimpanan Terkontrol SPPG</span>
        </div>
        <div className="flex items-center gap-3">
          <span>UTC: 2026-06-26 11:04 WIB</span>
          <button 
            onClick={handleResetDatabase}
            className="hover:text-white flex items-center gap-1 transition-colors bg-slate-800 hover:bg-slate-700 py-0.5 px-2 rounded font-sans font-bold"
            title="Setel ulang database ke data awal"
          >
            <RefreshCw className="w-3 h-3" /> Reset Demo
          </button>
        </div>
      </div>

      {/* Main Corporate Header (Hidden during Print) */}
      <header className="bg-white border-b border-slate-200/80 shadow-xs py-4 px-6 print:hidden sticky top-0 z-40 backdrop-blur-md bg-white/95">
        <div className="max-w-7xl mx-auto space-y-4">
          
          {/* Top Row: Logo & Active User Status */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            {/* Logo Brand matching Gambar 1 */}
            <div className="flex items-center gap-4">
              {/* Circular Doctor/Nutritionist Profile Photo on Left */}
              <div 
                className="relative group/doctor cursor-pointer"
                onClick={() => currentUser && setPhotoEditingUser(currentUser)}
                title="Klik untuk mengubah & crop foto profil ahli gizi"
              >
                <div className="w-[83px] h-[83px] md:w-[94px] md:h-[94px] rounded-full border-[3px] border-indigo-100 p-0.5 shadow-md overflow-hidden bg-slate-50 flex items-center justify-center transition-all group-hover/doctor:border-indigo-300 ring-2 ring-indigo-50/50">
                  <img 
                    src={currentUser?.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop'} 
                    alt={currentUser?.name || "Syukri Odhe"}
                    className="w-full h-full rounded-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="absolute bottom-0 right-0 bg-slate-900 text-white p-1 rounded-full border border-white opacity-0 group-hover/doctor:opacity-100 scale-75 group-hover/doctor:scale-100 transition-all shadow-md">
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </div>
              </div>

              {/* Brand Header Labels */}
              <div className="flex flex-col">
                {/* Line 1: GiziSync|Nutrition Synchronized */}
                <div className="flex items-end select-none leading-none">
                  {/* GiziSync Text */}
                  <div className="text-xl md:text-3xl font-black tracking-tight flex items-baseline leading-none">
                    <span className="text-[#00703C]">Gizi</span>
                    <span className="text-[#0091D3]">Sync</span>
                  </div>
                  
                  {/* Vertical divider - completely tight with no margins */}
                  <span className="text-xl md:text-3xl font-light text-slate-300 mx-0 self-baseline leading-none">|</span>

                  {/* Nutrition Synchronized */}
                  <div className="flex items-center text-[10px] md:text-xs font-black leading-none pb-0.5 md:pb-1">
                    <span className="text-[#00703C]">Nutrition</span>
                    <span className="text-[#0091D3] ml-1">Synchronized</span>
                  </div>
                </div>

                {/* Line 2: Manajemen Gudang Profesional (Slightly smaller, single line) */}
                <h1 className="text-sm md:text-lg font-black text-slate-900 tracking-tight leading-none mt-2 select-none whitespace-nowrap">
                  Manajemen Gudang Profesional
                </h1>

                {/* Line 3: STANDAR AUDIT ISO-22000 & HACCP SEHAT */}
                <div className="text-[9px] md:text-[11px] font-black tracking-widest text-slate-500 uppercase font-sans mt-1.5 leading-none select-none">
                  STANDAR AUDIT ISO-22000 & HACCP SEHAT
                </div>
              </div>
            </div>

            {/* DB Status & Active User Info (Matches Screenshot) */}
            <div className="flex items-center gap-3.5 self-stretch md:self-auto justify-end">
              
              {/* DB Gizi Badge */}
              <div className="bg-blue-50 text-blue-700 border border-blue-200 rounded-lg px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 shadow-3xs">
                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span>DB Gizi: <strong className="text-blue-800">Sistematis Aktif</strong></span>
              </div>

              {/* Vertical Divider */}
              <div className="hidden sm:block h-6 border-l border-slate-200" />

              {/* Active User Badge block */}
              <div className="flex flex-col items-end">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono mb-0.5">
                  PENGGUNA AKTIF
                </span>
                
                <button
                  onClick={handleLogout}
                  className="group px-3 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-200 hover:border-rose-300 text-rose-600 hover:text-rose-700 rounded-lg text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-3xs"
                  title="Klik untuk Keluar Akun"
                >
                  <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                  <span className="font-mono">{currentUser?.email.split('@')[0]}</span>
                  <LogOut className="w-3.5 h-3.5 ml-1 text-rose-400 group-hover:text-rose-600" />
                </button>
              </div>

            </div>
          </div>

          {/* Bottom Row: Navigation Tabs */}
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 pt-2 border-t border-slate-100">
            <nav className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60 text-xs overflow-x-auto">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`py-1.5 px-4 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-white text-teal-800 shadow-3xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
                }`}
              >
                <Layers className="w-4 h-4" />
                Stok & FEFO Queue
              </button>
              <button
                onClick={() => setActiveTab('penerimaan')}
                className={`py-1.5 px-4 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'penerimaan'
                    ? 'bg-white text-teal-800 shadow-3xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                Barang Masuk
              </button>
              <button
                onClick={() => setActiveTab('pengeluaran')}
                className={`py-1.5 px-4 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'pengeluaran'
                    ? 'bg-white text-teal-800 shadow-3xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
                }`}
              >
                <ArrowUpRight className="w-4 h-4 text-amber-600" />
                Barang Keluar
              </button>
              <button
                onClick={() => setActiveTab('laporan')}
                className={`py-1.5 px-4 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'laporan'
                    ? 'bg-white text-teal-800 shadow-3xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
                }`}
              >
                <FileCheck2 className="w-4 h-4" />
                HACCP Audit
              </button>
              <button
                onClick={() => setActiveTab('sheets')}
                className={`py-1.5 px-4 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'sheets'
                    ? 'bg-white text-teal-800 shadow-3xs'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                Google Sheets
              </button>
              {(currentUser?.email.toLowerCase() === 'syukriyusuf82@gmail.com' || currentUser?.role === 'Kepala Gudang' || currentUser?.role === 'Ahli Gizi') && (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`py-1.5 px-4 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin'
                      ? 'bg-purple-600 text-white shadow-3xs'
                      : 'text-purple-700 hover:bg-purple-50'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  {currentUser?.email.toLowerCase() === 'syukriyusuf82@gmail.com' ? 'Panel Admin' : 'Panel Divisi'}
                </button>
              )}
            </nav>
          </div>

        </div>
      </header>

      {/* Main Container Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Layar Monitor & Role Selector inside Panel Admin / Panel Divisi */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            <div className="print:hidden bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-5" id="monitor-screen-header">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="p-3 bg-purple-100 rounded-xl text-purple-700 border border-purple-200/50 flex items-center justify-center">
                    <ShieldAlert className="w-5.5 h-5.5" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-slate-900 tracking-tight leading-none">
                      {isLoggedMainAdmin ? (
                        'Layar Monitor (Syukri Odhe|Ahli Gizi adalah Admin Penuh GiziSync)'
                      ) : (
                        `Layar Monitor Divisi (${currentUser?.role === 'Kepala Gudang' ? 'Logistik & Gudang' : 'Gizi & Dapur'})`
                      )}
                    </h2>
                    <p className="text-[11px] text-slate-500 mt-1.5 font-medium uppercase tracking-wider font-mono">
                      {isLoggedMainAdmin ? (
                        'Sistem Kontrol Utama • Administrator Utama Workspace Aktif'
                      ) : (
                        `Sistem Kontrol Otonom • Delegasi Admin: ${currentUser?.name}`
                      )}
                    </p>
                  </div>
                </div>
                <div className="bg-purple-50 border border-purple-200/60 px-3.5 py-1.5 rounded-xl text-[11px] font-bold text-purple-700 flex items-center gap-2 self-stretch sm:self-auto justify-center">
                  <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse" />
                  <span>Enkripsi Monitor Aktif</span>
                </div>
              </div>

              {/* Embed Metrics block into Layar Monitor */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                <div className="bg-emerald-50/40 border border-emerald-100 rounded-xl p-3.5 flex items-center gap-3.5">
                  <div className="p-2 bg-emerald-500 rounded-xl text-white">
                    <UserCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-emerald-800 font-extrabold uppercase tracking-widest font-mono">
                      {isLoggedMainAdmin ? 'Total Pengguna Aktif' : 'Total Anggota Divisi'}
                    </p>
                    <p className="text-sm font-black text-slate-950 leading-none mt-1">
                      {isLoggedMainAdmin ? `${totalPenggunaAktif} Pengguna` : `${totalDivisiAnggota} Anggota`}
                    </p>
                  </div>
                </div>

                <div className="bg-sky-50/40 border border-sky-100 rounded-xl p-3.5 flex items-center gap-3.5">
                  <div className="p-2 bg-sky-500 rounded-xl text-white">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-sky-800 font-extrabold uppercase tracking-widest font-mono">
                      {isLoggedMainAdmin ? 'Bukan Daftar Tunggu' : 'Anggota Disetujui'}
                    </p>
                    <p className="text-sm font-black text-slate-950 leading-none mt-1">
                      {isLoggedMainAdmin ? `${totalTidakDaftarTunggu} Pengguna` : `${totalDivisiDisetujui} Anggota`}
                    </p>
                  </div>
                </div>

                <div className="bg-rose-50/40 border border-rose-100 rounded-xl p-3.5 flex items-center gap-3.5">
                  <div className="p-2 bg-rose-500 rounded-xl text-white">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] text-rose-800 font-extrabold uppercase tracking-widest font-mono">
                      {isLoggedMainAdmin ? 'Masa Kontrak Selesai' : 'Anggota Tertunda'}
                    </p>
                    <p className="text-sm font-black text-slate-950 leading-none mt-1">
                      {isLoggedMainAdmin ? `${totalMasaKontrakSelesai} Pengguna` : `${totalDivisiTertunda} Anggota`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Role Selector */}
            <div className="print:hidden">
              <RoleSelector 
                currentUser={currentUser} 
                onUserChange={handleUserChange} 
                usersList={usersList.filter(u => !u.isContractTerminated && (u.status === 'APPROVED' || u.email.toLowerCase() === 'syukriyusuf82@gmail.com'))} 
                onEditPhoto={(user) => setPhotoEditingUser(user)}
              />
            </div>
          </div>
        )}



        {/* Selected View Router */}
        <div className="transition-all duration-300">
          {activeTab === 'dashboard' && (
            <DashboardOverview 
              items={items} 
              batches={filteredBatches} 
              currentUser={currentUser}
              onSelectAction={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'penerimaan' && (
            <PenerimaanForm 
              items={items} 
              currentUser={currentUser} 
              onAddBatch={handleAddBatch}
              onAddMasterItem={handleAddMasterItem}
              activeProgram={activeProgram}
              rolePermissions={rolePermissions}
            />
          )}

          {activeTab === 'pengeluaran' && (
            <PengeluaranForm 
              items={items} 
              batches={filteredBatches} 
              currentUser={currentUser} 
              onDispense={handleDispense}
              activeProgram={activeProgram}
              rolePermissions={rolePermissions}
            />
          )}

          {activeTab === 'laporan' && (
            <LaporanHACCP 
              transactions={filteredTransactions} 
              items={items} 
              currentUser={currentUser} 
            />
          )}

          {activeTab === 'sheets' && (
            <GoogleSheetsSync
              items={items}
              batches={batches}
              transactions={transactions}
              onImportData={(data) => {
                setItems(data.items);
                setBatches(data.batches);
                setTransactions(data.transactions);
              }}
              activeSpreadsheetId={activeSpreadsheetId}
              setActiveSpreadsheetId={setActiveSpreadsheetId}
              autoSync={autoSync}
              setAutoSync={setAutoSync}
            />
          )}

          {activeTab === 'admin' && currentUser && (
            <AdminPanel 
              usersList={usersList}
              onUpdateUserStatus={handleUpdateUserStatus}
              onUpdateUserExpiry={handleUpdateUserExpiry}
              currentUser={currentUser}
              onTerminateContract={handleTerminateContract}
              onReactivateContract={handleReactivateContract}
              onAddUser={handleRegisterUser}
              rolePermissions={rolePermissions}
              onUpdatePermissions={(newPerms) => setRolePermissions(newPerms)}
              onEditPhoto={(user) => setPhotoEditingUser(user)}
            />
          )}
        </div>

      </main>

      {photoEditingUser && (
        <ProfilePhotoModal
          user={photoEditingUser}
          onClose={() => setPhotoEditingUser(null)}
          onSave={handleSaveProfilePhoto}
        />
      )}

      {showLogoSettingsModal && (
        <LogoSettingsModal
          settings={logoSettings}
          onClose={() => setShowLogoSettingsModal(false)}
          onSave={handleSaveLogoSettings}
        />
      )}

      {/* Corporate Footers matching Gambar 2 */}
      <footer className="bg-slate-50 border-t border-slate-200 py-8 px-6 mt-12 print:hidden text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 md:gap-4">
          
          {/* Left Column: GiziSync Logo (Interactive, with proportion ratio scaling, Clean of right text) */}
          <div className="flex items-center shrink-0">
            <div 
              className="bg-white p-1 rounded-xl shadow-xs border border-slate-100/80 cursor-pointer relative group/footer-logo transition-all hover:scale-105 active:scale-95"
              onClick={() => setShowLogoSettingsModal(true)}
              title="Klik untuk upload logo kustom dari laptop/PC dan mengatur posisi cropping"
            >
              <GiziSyncLogo 
                settings={{ 
                  ...logoSettings, 
                  width: (logoSettings.width ?? logoSettings.size ?? 126) * 1.2, 
                  height: (logoSettings.height ?? logoSettings.size ?? 126) * 1.2 
                }} 
              />
              {/* Subtle hover upload overlay */}
              <div className="absolute inset-0 bg-slate-900/20 rounded-xl flex items-center justify-center opacity-0 group-hover/footer-logo:opacity-100 transition-opacity">
                <svg className="w-4 h-4 text-white drop-shadow-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
              </div>
            </div>
          </div>

          {/* Center Column: Manajemen Gudang Profesional & Standar Audit (Enlarged 1X for better legibility) */}
          <div className="text-center flex flex-col items-center">
            <h4 className="text-xs md:text-sm font-black text-slate-800 tracking-tight leading-none select-none uppercase">
              Manajemen Gudang Profesional
            </h4>
            <p className="text-[9px] md:text-[11px] text-slate-500 font-extrabold mt-1.5 tracking-widest select-none leading-none uppercase">
              STANDAR AUDIT ISO - 22000 & HACCP SEHAT
            </p>
          </div>

          {/* Right Column: Contact & Professional Info (RATA KIRI, Tight Leading, No Vertical Spacing) */}
          <div className="text-left leading-none shrink-0 flex flex-col items-start gap-0.5">
            <div className="font-black text-[#00703C] text-[11px] md:text-xs select-none leading-none">
              Gizi<span className="text-[#0091D3]">Sync</span>
            </div>
            <div className="text-slate-800 text-[10px] md:text-[11px] font-black leading-none">Syukri Odhe | Ahli Gizi</div>
            <div className="text-slate-500 text-[9px] font-mono leading-none">(WA_0822-7109-5251)</div>
          </div>

        </div>
      </footer>

    </div>
  );
}
