import React, { useState } from 'react';
import { User, Role } from '../types';
import { ShieldCheck, Mail, Building, UserPlus, LogIn, Lock, ArrowRight, UserCircle2 } from 'lucide-react';
import GiziSyncLogo, { LogoSettings } from './GiziSyncLogo';

interface AuthScreenProps {
  onLoginSuccess: (user: User) => void;
  usersList: User[];
  onRegisterUser: (newUser: User) => void;
  logoSettings?: LogoSettings;
}

export default function AuthScreen({ onLoginSuccess, usersList, onRegisterUser, logoSettings }: AuthScreenProps) {
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  
  // Register state
  const [registerName, setRegisterName] = useState<string>('');
  const [registerInstansi, setRegisterInstansi] = useState<string>('');
  const [registerEmail, setRegisterEmail] = useState<string>('');
  const [registerRole, setRegisterRole] = useState<Role>('Ahli Gizi');

  const [error, setError] = useState<string>('');
  const [infoMessage, setInfoMessage] = useState<string>('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!email.trim()) {
      setError('Silakan masukkan email aktif Anda.');
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();

    // Check if main admin email
    if (trimmedEmail === 'syukriyusuf82@gmail.com') {
      // Find or create Main Admin
      let adminUser = usersList.find(u => u.email.toLowerCase() === 'syukriyusuf82@gmail.com');
      if (!adminUser) {
        adminUser = {
          id: 'admin-utama',
          name: 'Syukri Yusuf, S.Gz (Admin Utama)',
          role: 'Ahli Gizi',
          email: 'syukriyusuf82@gmail.com',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
          instansi: 'GiziSync Pusat',
          status: 'APPROVED',
          expiryDate: '2030-12-31',
          lastLogin: new Date().toLocaleString('id-ID')
        };
        onRegisterUser(adminUser);
      } else {
        // update login timestamp
        adminUser.lastLogin = new Date().toLocaleString('id-ID');
        adminUser.status = 'APPROVED'; // ensure approved
      }
      onLoginSuccess(adminUser);
      return;
    }

    // Check if standard mock or registered user exists
    const existingUser = usersList.find(u => u.email.toLowerCase() === trimmedEmail);
    if (existingUser) {
      if (existingUser.isContractTerminated) {
        setError('Kontrak akun Tenant Anda telah dinonaktifkan/berakhir. Silakan hubungi Admin Utama (syukriyusuf82@gmail.com) untuk pengaktifan kembali.');
        return;
      }
      existingUser.lastLogin = new Date().toLocaleString('id-ID');
      onLoginSuccess(existingUser);
    } else {
      setError('Email belum terdaftar. Silakan lakukan pendaftaran akun baru di bawah.');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!registerName.trim() || !registerInstansi.trim() || !registerEmail.trim()) {
      setError('Semua kolom pendaftaran wajib diisi.');
      return;
    }

    const trimmedEmail = registerEmail.trim().toLowerCase();

    // Prevent duplicate registrations
    const existingUser = usersList.find(u => u.email.toLowerCase() === trimmedEmail);
    if (existingUser) {
      setError('Email ini sudah terdaftar dalam sistem.');
      return;
    }

    // Create new pending user
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: registerName.trim(),
      role: registerRole,
      email: trimmedEmail,
      avatar: `https://images.unsplash.com/photo-${Math.floor(1500000000000 + Math.random() * 100000000000)}?w=100&auto=format&fit=crop&q=80`,
      instansi: registerInstansi.trim(),
      status: trimmedEmail === 'syukriyusuf82@gmail.com' ? 'APPROVED' : 'PENDING',
      expiryDate: '',
      lastLogin: new Date().toLocaleString('id-ID')
    };

    onRegisterUser(newUser);

    if (trimmedEmail === 'syukriyusuf82@gmail.com') {
      onLoginSuccess(newUser);
    } else {
      setInfoMessage('Pendaftaran berhasil! Akun Anda sekarang berstatus "Menunggu Persetujuan". Silakan hubungi Admin Utama (syukriyusuf82@gmail.com) untuk mengizinkan akses masuk.');
      setIsRegisterMode(false);
      setEmail(trimmedEmail);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden" id="auth-screen">
      
      {/* Background Decorative Accents */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-900/40 via-slate-950 to-slate-950 pointer-events-none z-0" />
      <div className="absolute top-1/4 left-10 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center px-4">
        <div className="inline-flex mb-4 animate-bounce">
          <GiziSyncLogo settings={logoSettings} />
        </div>
        <h2 className="text-4xl font-black tracking-tight leading-none flex items-center justify-center select-none">
          <span className="text-[#00A859]">Gizi</span>
          <span className="text-[#00A0E9]">Sync</span>
          <span className="ml-1.5 bg-emerald-500/10 text-emerald-400 text-xs font-black px-1.5 py-0.5 rounded-md border border-emerald-500/20 uppercase tracking-widest">
            PRO
          </span>
        </h2>
        <div className="mt-2.5 text-[10px] font-black uppercase tracking-widest font-sans flex items-center justify-center gap-1 select-none leading-none">
          <span className="text-[#00A859]">NUTRITION</span>
          <span className="text-slate-500 font-light">,</span>
          <span className="text-[#00A0E9]">SYNCHRONIZED.</span>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="bg-slate-950/80 backdrop-blur-md py-8 px-6 sm:px-10 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
          
          {/* Tabs for Login vs Register */}
          <div className="flex border-b border-slate-800 pb-1.5">
            <button
              onClick={() => {
                setIsRegisterMode(false);
                setError('');
                setInfoMessage('');
              }}
              className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all ${
                !isRegisterMode
                  ? 'border-teal-500 text-teal-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <LogIn className="w-4 h-4" />
                Masuk Akun
              </div>
            </button>
            <button
              onClick={() => {
                setIsRegisterMode(true);
                setError('');
                setInfoMessage('');
              }}
              className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all ${
                isRegisterMode
                  ? 'border-teal-500 text-teal-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <UserPlus className="w-4 h-4" />
                Daftar Baru
              </div>
            </button>
          </div>

          {/* Success / Info Alerts */}
          {infoMessage && (
            <div className="bg-teal-950/50 border border-teal-500/30 rounded-xl p-4 text-xs text-teal-300 leading-relaxed">
              {infoMessage}
            </div>
          )}

          {/* Error Alerts */}
          {error && (
            <div className="bg-rose-950/50 border border-rose-500/30 rounded-xl p-4 text-xs text-rose-300 leading-relaxed">
              ⚠️ {error}
            </div>
          )}

          {/* Core Forms */}
          {!isRegisterMode ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Alamat Email Aktif
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contoh: budi@gmail.com atau syukriyusuf82@gmail.com"
                    className="block w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-extrabold text-slate-950 bg-teal-400 hover:bg-teal-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all cursor-pointer shadow-lg shadow-teal-500/10"
                >
                  Masuk ke Dashboard <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-center pt-2">
                <span className="text-[10px] text-slate-600 uppercase font-mono block">
                  DEMO EMAIL HAK AKSES:
                </span>
                <span className="text-[11px] text-slate-400 font-mono block mt-1">
                  budi.gudang@gizisinc.com (Kepala Gudang)
                </span>
                <span className="text-[11px] text-slate-500 font-mono block">
                  atau gunakan <strong className="text-teal-400">syukriyusuf82@gmail.com</strong> sebagai ADMIN UTAMA
                </span>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Nama Lengkap & Gelar
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <UserCircle2 className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={registerName}
                    onChange={(e) => setRegisterName(e.target.value)}
                    placeholder="budi santoso, S.T. / Fitri, S.Gz"
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Instansi / Organisasi / Puskesmas
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Building className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="text"
                    required
                    value={registerInstansi}
                    onChange={(e) => setRegisterInstansi(e.target.value)}
                    placeholder="Puskesmas Selalu Sehat / RSUD Gizi"
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Email Aktif
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="email"
                    required
                    value={registerEmail}
                    onChange={(e) => setRegisterEmail(e.target.value)}
                    placeholder="email@domain.com"
                    className="block w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Jabatan / Peran Pengguna
                </label>
                <select
                  value={registerRole}
                  onChange={(e) => setRegisterRole(e.target.value as Role)}
                  className="block w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all cursor-pointer"
                >
                  <option value="Kepala Gudang">Kepala Gudang</option>
                  <option value="Ahli Gizi">Ahli Gizi</option>
                  <option value="Akuntan">Akuntan (Read-Only)</option>
                  <option value="Juru Masak">Juru Masak</option>
                  <option value="ASLAP">ASLAP (Asisten Laboratorium)</option>
                  <option value="Tim Persiapan">Tim Persiapan</option>
                  <option value="Tim Pemorsian">Tim Pemorsian</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl text-sm font-extrabold text-white bg-teal-600 hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-all cursor-pointer"
                >
                  Ajukan Pendaftaran <ShieldCheck className="w-4.5 h-4.5" />
                </button>
              </div>
            </form>
          )}

          <div className="border-t border-slate-850 pt-4 flex items-center justify-center gap-2 text-[10px] text-slate-600">
            <Lock className="w-3.5 h-3.5" />
            <span>Sistem Keamanan HACCP Enkripsi Terproteksi</span>
          </div>

        </div>
      </div>
    </div>
  );
}
