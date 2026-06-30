import React, { useState } from 'react';
import { User, Role, RolePermission } from '../types';
import { ShieldAlert, Users, History, CheckCircle, XCircle, Search, RefreshCw, AlertCircle, Ban, Calendar, Clock, Trash2, RotateCcw, UserPlus, Camera } from 'lucide-react';

interface AdminPanelProps {
  usersList: User[];
  onUpdateUserStatus: (userId: string, newStatus: 'APPROVED' | 'PENDING' | 'BLOCKED') => void;
  onUpdateUserExpiry: (userId: string, expiryDate: string) => void;
  currentUser: User;
  onTerminateContract: (userId: string) => void;
  onReactivateContract: (userId: string) => void;
  onAddUser: (user: User) => void;
  rolePermissions: Record<Role, RolePermission>;
  onUpdatePermissions: (newPermissions: Record<Role, RolePermission>) => void;
  onEditPhoto?: (user: User) => void;
}

export default function AdminPanel({ 
  usersList, 
  onUpdateUserStatus, 
  onUpdateUserExpiry, 
  currentUser,
  onTerminateContract,
  onReactivateContract,
  onAddUser,
  rolePermissions,
  onUpdatePermissions,
  onEditPhoto
}: AdminPanelProps) {
  const isMainAdmin = currentUser.email.toLowerCase() === 'syukriyusuf82@gmail.com';
  const isDivisiAdmin = currentUser.role === 'Kepala Gudang' || currentUser.role === 'Ahli Gizi';

  const getDivisionRoles = (role: Role): Role[] => {
    if (role === 'Kepala Gudang') {
      return ['Kepala Gudang', 'Tim Persiapan', 'Tim Pemorsian'];
    }
    if (role === 'Ahli Gizi') {
      return ['Ahli Gizi', 'Juru Masak', 'ASLAP'];
    }
    return [];
  };

  const divisionRoles = getDivisionRoles(currentUser.role);

  const [activeSubTab, setActiveSubTab] = useState<'users' | 'history' | 'contracts' | 'permissions'>('users');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Form states for adding new member
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<Role>(() => {
    return isDivisiAdmin && divisionRoles.length > 0 ? divisionRoles[0] : 'Kepala Gudang';
  });
  const [newUserInstansi, setNewUserInstansi] = useState('');
  const [newUserExpiry, setNewUserExpiry] = useState('2028-12-31');
  const [addError, setAddError] = useState('');
  const [addSuccess, setAddSuccess] = useState('');

  // Initial mock login history matching screenshot's timeline
  const [loginHistory, setLoginHistory] = useState([
    { id: 'lh-1', name: 'Nining Marlina, S.Gz', email: 'nm68402@gmail.com', time: '6/27/2026, 12:55:39 PM', status: 'PENDING', device: 'Chrome - Windows 11' },
    { id: 'lh-2', name: 'Chitra Putri Dianti', email: 'chitraputridianti26@gmail.com', time: '6/27/2026, 12:37:15 PM', status: 'PENDING', device: 'Safari - iOS 17' },
    { id: 'lh-3', name: 'Chitra Dianti', email: 'chitradianti19@gmail.com', time: '6/27/2026, 12:37:01 PM', status: 'PENDING', device: 'Chrome - Android' },
    { id: 'lh-4', name: 'Silviana Rahayu, A.Md.Gz', email: 'silviana71228@gmail.com', time: '6/27/2026, 12:13:33 PM', status: 'PENDING', device: 'Firefox - Windows' },
    { id: 'lh-5', name: 'Ika Listiana', email: 'ikalistiana008@gmail.com', time: '6/27/2026, 11:29:58 AM', status: 'PENDING', device: 'Chrome - MacOS' },
    { id: 'lh-6', name: 'Budi Santoso, S.T.', email: 'budi.gudang@gizisinc.com', time: '6/27/2026, 11:25:28 AM', status: 'SUCCESS', device: 'Chrome - Windows 11' },
    { id: 'lh-7', name: 'Arlina Zai Priska', email: 'arlinazaipriska@gmail.com', time: '6/27/2026, 11:24:16 AM', status: 'PENDING', device: 'Safari - MacOS' }
  ]);

  const handleToggleStatus = (user: User) => {
    const nextStatus = user.status === 'APPROVED' ? 'BLOCKED' : 'APPROVED';
    onUpdateUserStatus(user.id, nextStatus);

    // Also prepend to login history as audit log
    const auditLog = {
      id: `lh-${Date.now()}`,
      name: user.name,
      email: user.email,
      time: new Date().toLocaleString('id-ID'),
      status: nextStatus === 'APPROVED' ? 'DISETUJUI OLEH ADMIN' : 'DIBLOKIR OLEH ADMIN',
      device: `Oleh: ${currentUser.email}`
    };
    setLoginHistory(prev => [auditLog, ...prev]);
  };

  const handleExpiryChange = (userId: string, dateStr: string) => {
    onUpdateUserExpiry(userId, dateStr);
  };

  const handleAddUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    setAddSuccess('');

    const emailTrimmed = newUserEmail.trim().toLowerCase();
    if (!emailTrimmed) {
      setAddError('Email wajib diisi.');
      return;
    }

    // Check if duplicate email
    const duplicate = usersList.find(u => u.email.toLowerCase() === emailTrimmed);
    if (duplicate) {
      setAddError(`Email ${newUserEmail} sudah terdaftar dalam sistem (status: ${duplicate.status}).`);
      return;
    }

    if (!newUserName.trim()) {
      setAddError('Nama Lengkap wajib diisi.');
      return;
    }

    const addedUser: User = {
      id: `user-added-${Date.now()}`,
      name: newUserName.trim(),
      role: newUserRole,
      email: emailTrimmed,
      avatar: `https://images.unsplash.com/photo-${Math.floor(1500000000000 + Math.random() * 100000000000)}?w=100&auto=format&fit=crop&q=80`,
      instansi: newUserInstansi.trim() || currentUser.instansi || 'GiziSync Pusat',
      status: 'APPROVED', // Added directly by admin -> automatically approved
      expiryDate: newUserExpiry || '2028-12-31',
      lastLogin: ''
    };

    onAddUser(addedUser);

    // Add to login/audit history
    const auditLog = {
      id: `lh-${Date.now()}`,
      name: addedUser.name,
      email: addedUser.email,
      time: new Date().toLocaleString('id-ID'),
      status: `ANGGOTA BARU DITAMBAHKAN (${addedUser.role})`,
      device: `Oleh Admin: ${currentUser.name}`
    };
    setLoginHistory(prev => [auditLog, ...prev]);

    setAddSuccess(`Anggota baru ${addedUser.name} berhasil ditambahkan dan disetujui!`);
    
    // Reset form fields
    setNewUserName('');
    setNewUserEmail('');
    setNewUserInstansi('');
    // Hide form after a small delay
    setTimeout(() => {
      setShowAddForm(false);
      setAddSuccess('');
    }, 2000);
  };

  const activeUsers = usersList.filter(u => {
    if (u.isContractTerminated) return false;
    if (isMainAdmin) return true;
    if (isDivisiAdmin) {
      return divisionRoles.includes(u.role);
    }
    return false;
  });

  const terminatedUsers = usersList.filter(u => u.isContractTerminated);

  const filteredActiveUsers = activeUsers.filter(user => {
    const search = searchTerm.toLowerCase();
    return (
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      (user.instansi && user.instansi.toLowerCase().includes(search)) ||
      user.role.toLowerCase().includes(search)
    );
  });

  const filteredTerminatedUsers = terminatedUsers.filter(user => {
    const search = searchTerm.toLowerCase();
    return (
      user.name.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      (user.instansi && user.instansi.toLowerCase().includes(search)) ||
      user.role.toLowerCase().includes(search)
    );
  });

  const getRoleBadgeColor = (role: Role) => {
    switch (role) {
      case 'Kepala Gudang':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'Ahli Gizi':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Akuntan':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Juru Masak':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'ASLAP':
        return 'bg-sky-100 text-sky-800 border-sky-200';
      case 'Tim Persiapan':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'Tim Pemorsian':
        return 'bg-violet-100 text-violet-800 border-violet-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6" id="admin-panel-component">
      
      {/* Header and Brand */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-purple-600" />
            {isMainAdmin ? 'PANEL UTAMA ADMINISTRATOR' : `PANEL DIVISI: ${currentUser.role === 'Kepala Gudang' ? 'LOGISTIK & GUDANG' : 'GIZI & DAPUR'}`}
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            {isMainAdmin ? (
              <>Sistem otorisasi keamanan pangan GiziSync. Hanya email <span className="font-bold text-slate-800 underline">syukriyusuf82@gmail.com</span> yang memiliki kendali penuh atas persetujuan akun masuk.</>
            ) : (
              <>Sistem otonomi otorisasi divisi GiziSync. Anda memiliki wewenang untuk menyetujui, menolak, atau menambahkan anggota baru untuk divisi Anda.</>
            )}
          </p>
        </div>
        
        {/* Active Badge Info */}
        <div className="bg-purple-50 text-purple-800 border border-purple-200 rounded-xl px-4 py-2 text-xs flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-600 animate-pulse" />
          <span>Sesi {isMainAdmin ? 'Admin Utama' : 'Admin Divisi'}: <strong>{currentUser.email}</strong></span>
        </div>
      </div>

      {/* Navigation Sub-Tabs & Form/Search Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
        {isMainAdmin ? (
          <div className="flex gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200/60 text-xs overflow-x-auto">
            <button
              onClick={() => setActiveSubTab('users')}
              className={`py-2 px-4 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                activeSubTab === 'users'
                  ? 'bg-white text-slate-900 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4 text-purple-600" />
              Manajemen Pengguna
            </button>
            <button
              onClick={() => setActiveSubTab('contracts')}
              className={`py-2 px-4 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                activeSubTab === 'contracts'
                  ? 'bg-white text-slate-900 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <History className="w-4 h-4 text-rose-500" />
              Riwayat Pernah Kontrak
            </button>
            <button
              onClick={() => setActiveSubTab('history')}
              className={`py-2 px-4 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                activeSubTab === 'history'
                  ? 'bg-white text-slate-900 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <RefreshCw className="w-4 h-4 text-emerald-600" />
              Riwayat Login
            </button>
            <button
              onClick={() => setActiveSubTab('permissions')}
              className={`py-2 px-4 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap ${
                activeSubTab === 'permissions'
                  ? 'bg-white text-slate-900 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              Izin & Hak Akses
            </button>
          </div>
        ) : (
          <div className="flex gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200/60 text-xs">
            <button
              onClick={() => setActiveSubTab('users')}
              className={`py-2 px-4 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'users'
                  ? 'bg-white text-slate-900 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="w-4 h-4 text-purple-600" />
              <span>Daftar Anggota</span>
            </button>
            <button
              onClick={() => setActiveSubTab('permissions')}
              className={`py-2 px-4 rounded-lg font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeSubTab === 'permissions'
                  ? 'bg-white text-slate-900 shadow-3xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              <span>Izin & Hak Akses</span>
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {/* Search Filter */}
          {(activeSubTab === 'users' || activeSubTab === 'contracts' || !isMainAdmin) && (
            <div className="relative w-full sm:w-60">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Cari email, instansi, peran..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/10 focus:border-teal-500 transition-all"
              />
            </div>
          )}

          <button
            onClick={() => {
              setShowAddForm(!showAddForm);
              setAddError('');
              setAddSuccess('');
            }}
            className="px-4 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-3xs"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah Anggota</span>
          </button>
        </div>
      </div>

      {/* Add Member Collapsible Form */}
      {showAddForm && (
        <form onSubmit={handleAddUserSubmit} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-4 animate-in fade-in slide-in-from-top-4 duration-200" id="add-member-form">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200/50">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <UserPlus className="w-4.5 h-4.5 text-teal-600" />
              Form Tambah Anggota {isDivisiAdmin ? 'Divisi Baru' : 'Baru (Sistem Pusat)'}
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-slate-600 text-xs font-bold"
            >
              Tutup [✕]
            </button>
          </div>

          {addError && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-700">
              ⚠️ {addError}
            </div>
          )}

          {addSuccess && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-700">
              ✓ {addSuccess}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Email */}
            <div className="space-y-1 font-sans">
              <label className="block text-[10px] font-black text-slate-500 uppercase">Alamat Email</label>
              <input
                type="email"
                required
                placeholder="contoh: dodi@gmail.com"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            {/* Nama Lengkap */}
            <div className="space-y-1 font-sans">
              <label className="block text-[10px] font-black text-slate-500 uppercase">Nama Lengkap & Gelar</label>
              <input
                type="text"
                required
                placeholder="contoh: Dodi Setiawan, S.Gz"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>

            {/* Peran / Jabatan */}
            <div className="space-y-1 font-sans">
              <label className="block text-[10px] font-black text-slate-500 uppercase">Peran / Jabatan</label>
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as Role)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
              >
                {isDivisiAdmin ? (
                  divisionRoles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))
                ) : (
                  <>
                    <option value="Kepala Gudang">Kepala Gudang</option>
                    <option value="Ahli Gizi">Ahli Gizi</option>
                    <option value="Akuntan">Akuntan (Read-Only)</option>
                    <option value="Juru Masak">Juru Masak</option>
                    <option value="ASLAP">ASLAP</option>
                    <option value="Tim Persiapan">Tim Persiapan</option>
                    <option value="Tim Pemorsian">Tim Pemorsian</option>
                  </>
                )}
              </select>
            </div>

            {/* Instansi */}
            <div className="space-y-1 font-sans">
              <label className="block text-[10px] font-black text-slate-500 uppercase">Instansi</label>
              <input
                type="text"
                placeholder={currentUser.instansi || 'GiziSync Pusat'}
                value={newUserInstansi}
                onChange={(e) => setNewUserInstansi(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-200/50">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-1.5 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-lg text-xs font-bold transition-all cursor-pointer"
            >
              Batalkan
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-black transition-all cursor-pointer shadow-3xs"
            >
              Simpan & Setujui Akun
            </button>
          </div>
        </form>
      )}

      {/* Info Warning banner */}
      {isMainAdmin ? (
        <div className="bg-amber-50 border border-amber-200/50 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-800 leading-relaxed space-y-1">
            <p className="font-extrabold uppercase tracking-wide text-[10px]">PEMBERITAHUAN UTAMA KONTROL AKSES:</p>
            <p>
              Setiap pendaftaran baru dari instansi lain secara otomatis berstatus <strong>Menunggu Persetujuan</strong>. Pengguna tersebut tidak akan bisa melihat inventaris atau membuka menu apapun sebelum Anda mengeklik status tombol merah di bawah menjadi hijau. Anda dapat menonaktifkan/memblokir akses pengguna kapan saja secara real-time.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-purple-50 border border-purple-200/50 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
          <div className="text-xs text-purple-800 leading-relaxed space-y-1">
            <p className="font-extrabold uppercase tracking-wide text-[10px] text-purple-950">KONTROL AKSES DIVISI AKTIF:</p>
            <p>
              Sebagai <strong>Admin Divisi ({currentUser.role})</strong>, Anda berwenang menyetujui, menolak, atau menambahkan anggota baru khusus untuk <strong>{currentUser.role === 'Kepala Gudang' ? 'Divisi Logistik & Gudang' : 'Divisi Gizi & Dapur'}</strong>. Anggota divisi baru yang Anda tambahkan atau setujui akan langsung dapat masuk ke menu aplikasi sesuai hak akses divisi mereka.
            </p>
          </div>
        </div>
      )}

      {/* Sub-tab content */}
      {activeSubTab === 'users' ? (
        <div className="overflow-x-auto border border-slate-200/60 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] tracking-wider border-b border-slate-200/60">
                <th className="py-3 px-4 font-extrabold">Email / Tenant ID</th>
                <th className="py-3 px-4 font-extrabold">Nama Pengguna</th>
                <th className="py-3 px-4 font-extrabold">Peran</th>
                <th className="py-3 px-4 font-extrabold">Status Persetujuan</th>
                <th className="py-3 px-4 font-extrabold">Berakhir Pada</th>
                <th className="py-3 px-4 font-extrabold">Login Terakhir</th>
                <th className="py-3 px-4 font-extrabold text-center">Aksi Kontrak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredActiveUsers.map((user) => {
                const isApproved = user.status === 'APPROVED';
                const isMainAdmin = user.email.toLowerCase() === 'syukriyusuf82@gmail.com';
                return (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Email / Tenant ID */}
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-slate-900">{user.email}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{user.instansi || 'GiziSync Pusat'}</div>
                    </td>

                    {/* Nama Lengkap */}
                    <td className="py-3 px-4 font-bold text-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div 
                          className="relative group/tabavatar cursor-pointer shrink-0"
                          onClick={() => onEditPhoto?.(user)}
                          title="Klik untuk ubah foto profil anggota ini"
                        >
                          <img src={user.avatar} className="w-8 h-8 rounded-full object-cover border border-slate-200 group-hover/tabavatar:opacity-75 transition-opacity" alt="" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-slate-950/40 rounded-full flex items-center justify-center opacity-0 group-hover/tabavatar:opacity-100 transition-opacity">
                            <Camera className="w-3 h-3 text-white" />
                          </div>
                        </div>
                        <span>{user.name}</span>
                      </div>
                    </td>

                    {/* Peran / Jabatan */}
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${getRoleBadgeColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>

                    {/* Status Persetujuan */}
                    <td className="py-3 px-4">
                      {isMainAdmin ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-200 bg-purple-50 text-purple-700 font-bold">
                          <CheckCircle className="w-3.5 h-3.5" /> ADMIN UTAMA (ACC)
                        </span>
                      ) : (
                        <button
                          onClick={() => handleToggleStatus(user)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                            isApproved
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70'
                              : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100/70'
                          }`}
                          title={isApproved ? "Klik untuk Blokir Akses" : "Klik untuk Izinkan Akses"}
                        >
                          {isApproved ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Disetujui / Aktif</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-rose-500" />
                              <span>Menunggu / Diblokir</span>
                            </>
                          )}
                        </button>
                      )}
                    </td>

                    {/* Berakhir Pada */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="mm/dd/yyyy"
                          disabled={isMainAdmin}
                          value={user.expiryDate || ''}
                          onChange={(e) => handleExpiryChange(user.id, e.target.value)}
                          className="w-24 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded px-1.5 py-1 text-[11px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        />
                      </div>
                    </td>

                    {/* Login Terakhir */}
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                      {user.lastLogin || 'Belum Pernah'}
                    </td>

                    {/* Aksi Putus Kontrak */}
                    <td className="py-3 px-4 text-center">
                      {isMainAdmin ? (
                        <span className="text-slate-400 italic text-[11px]">Sistem Pusat</span>
                      ) : user.id === currentUser.id ? (
                        <span className="text-purple-600 font-bold italic text-[11px]">Sesi Anda</span>
                      ) : (
                        <button
                          onClick={() => {
                            if (confirm(`Apakah Anda yakin ingin memutuskan kontrak tenant ${user.name} (${user.email})? Pengguna ini akan dinonaktifkan secara total dan dipindahkan ke Riwayat Pernah Kontrak.`)) {
                              onTerminateContract(user.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-black text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-all cursor-pointer"
                          title="Hentikan Kontrak Tenant"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                          <span>Putus Kontrak</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredActiveUsers.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400 font-medium">
                    Tidak ditemukan pengguna aktif yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : activeSubTab === 'contracts' ? (
        /* Terminated Contracts List */
        <div className="overflow-x-auto border border-slate-200/60 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] tracking-wider border-b border-slate-200/60">
                <th className="py-3 px-4 font-extrabold">Email / Tenant ID</th>
                <th className="py-3 px-4 font-extrabold">Nama Pengguna</th>
                <th className="py-3 px-4 font-extrabold">Peran Terakhir</th>
                <th className="py-3 px-4 font-extrabold">Tanggal Putus Kontrak</th>
                <th className="py-3 px-4 font-extrabold">Status Kontrak</th>
                <th className="py-3 px-4 text-center font-extrabold">Aksi Pemulihan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTerminatedUsers.map((user) => {
                const isMainAdmin = currentUser.email.toLowerCase() === 'syukriyusuf82@gmail.com';
                return (
                  <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Email / Tenant ID */}
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-slate-900">{user.email}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{user.instansi || 'GiziSync Pusat'}</div>
                    </td>

                    {/* Nama Lengkap */}
                    <td className="py-3 px-4 font-bold text-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div 
                          className="relative group/tabavatar cursor-pointer shrink-0"
                          onClick={() => onEditPhoto?.(user)}
                          title="Klik untuk ubah foto profil anggota ini"
                        >
                          <img src={user.avatar} className="w-8 h-8 rounded-full object-cover border border-slate-200 group-hover/tabavatar:opacity-75 transition-opacity" alt="" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-slate-950/40 rounded-full flex items-center justify-center opacity-0 group-hover/tabavatar:opacity-100 transition-opacity">
                            <Camera className="w-3 h-3 text-white" />
                          </div>
                        </div>
                        <span>{user.name}</span>
                      </div>
                    </td>

                    {/* Peran / Jabatan */}
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold border ${getRoleBadgeColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>

                    {/* Tanggal Diputus */}
                    <td className="py-3 px-4 text-rose-600 font-mono text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{user.contractTerminatedAt || 'Baru Saja'}</span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold bg-rose-50 text-rose-800 border border-rose-200 uppercase">
                        Kontrak Selesai / Putus
                      </span>
                    </td>

                    {/* Re-activate trigger (Main Admin only) */}
                    <td className="py-3 px-4 text-center">
                      {isMainAdmin ? (
                        <button
                          onClick={() => {
                            if (confirm(`Apakah Anda yakin ingin memulihkan kontrak tenant ${user.name} (${user.email})? Akun ini akan kembali aktif di list Manajemen Pengguna.`)) {
                              onReactivateContract(user.id);
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-black text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 transition-all cursor-pointer"
                          title="Aktifkan Kembali Kontrak Tenant"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-teal-600" />
                          <span>Aktifkan Kembali</span>
                        </button>
                      ) : (
                        <button
                          disabled
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold text-slate-400 bg-slate-50 border border-slate-200 cursor-not-allowed"
                          title="Hanya Admin Utama yang berhak memulihkan akun"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Terbatas Admin Utama</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}

              {filteredTerminatedUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400 font-medium">
                    Tidak ditemukan riwayat kontrak diputus yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : activeSubTab === 'history' ? (
        /* Login History Logs */
        <div className="overflow-x-auto border border-slate-200/60 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] tracking-wider border-b border-slate-200/60">
                <th className="py-3 px-4 font-extrabold">Nama Pengguna</th>
                <th className="py-3 px-4 font-extrabold">Email</th>
                <th className="py-3 px-4 font-extrabold">Waktu Login</th>
                <th className="py-3 px-4 font-extrabold">Sistem / Perangkat</th>
                <th className="py-3 px-4 font-extrabold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loginHistory.map((historyItem) => (
                <tr key={historyItem.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-800">{historyItem.name}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-700">{historyItem.email}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {historyItem.time}
                  </td>
                  <td className="py-3 px-4 text-slate-500">{historyItem.device}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                      historyItem.status === 'SUCCESS' || historyItem.status.includes('DISETUJUI')
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : historyItem.status.includes('DIBLOKIR')
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {historyItem.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Permissions Matrix */
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-6" id="permission-matrix">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-slate-950 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-amber-500" />
                Pengaturan Otorisasi & Hak Akses Divisi
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Sebagai {isMainAdmin ? 'Admin Utama' : `Admin Divisi (${currentUser.role})`}, Anda dapat mengaktifkan atau menonaktifkan hak akses menulis (write/input) pada modul-modul fungsional untuk setiap peran di bawah naungan divisi Anda.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200/60 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] tracking-wider border-b border-slate-200/60">
                  <th className="py-3 px-4 font-extrabold">Nama Peran / Divisi</th>
                  <th className="py-3 px-4 font-extrabold text-center">Modul Barang Masuk (Input/Edit)</th>
                  <th className="py-3 px-4 font-extrabold text-center">Modul Barang Keluar (Dispense/Release)</th>
                  <th className="py-3 px-4 font-extrabold text-center">Audit HACCP & Laporan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(Object.keys(rolePermissions) as Role[]).map((roleName) => {
                  const isManagedByCurrent = isMainAdmin || divisionRoles.includes(roleName);
                  const perms = rolePermissions[roleName];
                  
                  const getRoleDivision = (r: Role) => {
                    if (['Kepala Gudang', 'Tim Persiapan', 'Tim Pemorsian'].includes(r)) return 'Logistik & Gudang';
                    if (['Ahli Gizi', 'Juru Masak', 'ASLAP'].includes(r)) return 'Gizi & Dapur';
                    return 'Sistem Pusat / Keuangan';
                  };

                  const handleTogglePerm = (key: keyof typeof perms) => {
                    if (!isManagedByCurrent) return;
                    const updated = {
                      ...rolePermissions,
                      [roleName]: {
                        ...perms,
                        [key]: !perms[key]
                      }
                    };
                    onUpdatePermissions(updated);
                  };

                  return (
                    <tr key={roleName} className={`hover:bg-slate-50/50 transition-colors ${!isManagedByCurrent ? 'opacity-40 bg-slate-50/30' : ''}`}>
                      <td className="py-4 px-4 font-bold text-slate-800">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="text-slate-900 font-extrabold text-xs">{roleName}</span>
                            {!isManagedByCurrent && (
                              <span className="bg-slate-100 text-slate-500 text-[9px] font-bold px-1.5 py-0.5 rounded border">
                                Terbaca Saja
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 font-medium mt-0.5 uppercase tracking-wide">
                            {getRoleDivision(roleName)}
                          </span>
                        </div>
                      </td>

                      {/* canInputMasuk */}
                      <td className="py-4 px-4 text-center">
                        <label className="inline-flex items-center justify-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={perms.canInputMasuk}
                            disabled={!isManagedByCurrent}
                            onChange={() => handleTogglePerm('canInputMasuk')}
                            className="w-4.5 h-4.5 text-teal-600 border-slate-300 rounded focus:ring-teal-500 cursor-pointer disabled:cursor-not-allowed"
                          />
                        </label>
                      </td>

                      {/* canInputKeluar */}
                      <td className="py-4 px-4 text-center">
                        <label className="inline-flex items-center justify-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={perms.canInputKeluar}
                            disabled={!isManagedByCurrent}
                            onChange={() => handleTogglePerm('canInputKeluar')}
                            className="w-4.5 h-4.5 text-teal-600 border-slate-300 rounded focus:ring-teal-500 cursor-pointer disabled:cursor-not-allowed"
                          />
                        </label>
                      </td>

                      {/* canAuditHACCP */}
                      <td className="py-4 px-4 text-center">
                        <label className="inline-flex items-center justify-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={perms.canAuditHACCP}
                            disabled={!isManagedByCurrent}
                            onChange={() => handleTogglePerm('canAuditHACCP')}
                            className="w-4.5 h-4.5 text-teal-600 border-slate-300 rounded focus:ring-teal-500 cursor-pointer disabled:cursor-not-allowed"
                          />
                        </label>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div className="bg-amber-50/50 border border-amber-200/50 p-4 rounded-xl text-xs text-slate-600 leading-relaxed flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 block mb-0.5">Catatan Keamanan Pangan & Tata Kelola:</span>
              Pemberian hak akses menulis (write/input) pada modul audit kualitas fisik secara berlebihan tidak disarankan dalam standar industri pangan HACCP. Pastikan hanya personel berwenang yang diberikan hak akses menulis guna menjaga keabsahan data saat proses peninjauan regulator.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
