import React from 'react';
import { User, Role } from '../types';
import { Shield, Key, Eye, UserCheck, RefreshCw, Camera } from 'lucide-react';

interface RoleSelectorProps {
  currentUser: User;
  onUserChange: (user: User) => void;
  usersList: User[];
  onEditPhoto?: (user: User) => void;
}

export default function RoleSelector({ currentUser, onUserChange, usersList, onEditPhoto }: RoleSelectorProps) {
  // Description of capabilities for each role to educate the user/auditor
  const getRoleBadgeColor = (role: Role) => {
    switch (role) {
      case 'Kepala Gudang':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Ahli Gizi':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Akuntan':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Juru Masak':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'ASLAP':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Tim Persiapan':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Tim Pemorsian':
        return 'bg-violet-50 text-violet-700 border-violet-200';
    }
  };

  const getRoleResponsibilities = (role: Role) => {
    switch (role) {
      case 'Kepala Gudang':
        return [
          'Otorisasi penuh seluruh pergerakan barang (Masuk & Keluar)',
          'Verifikasi hasil pemeriksaan mutu & HACCP Audit',
          'Pencetakan dokumen transaksi A4 untuk kepatuhan hukum',
          'Akses penuh melihat harga & evaluasi total aset keuangan'
        ];
      case 'Ahli Gizi':
        return [
          'Pencatatan pemeriksaan mutu awal bahan baku (Suhu, Higiene)',
          'Verifikasi lot kedaluwarsa (Warning Alarm FEFO)',
          'Melakukan pengeluaran formula nutrisi khusus & suplemen'
        ];
      case 'Akuntan':
        return [
          'Audit nilai transaksi pembelian & unit price barang masuk',
          'Melihat total nilai finansial aset inventaris gudang',
          'Hak akses baca laporan (read-only) untuk kepatuhan pembukuan'
        ];
      case 'Juru Masak':
        return [
          'Membuat permintaan bahan baku makanan untuk dapur gizi harian',
          'Tanda tangan digital pada serah terima barang keluar (E-Signature)',
          'Melihat antrean bahan baku yang harus digunakan terlebih dahulu'
        ];
      case 'ASLAP':
        return [
          'Membantu Ahli Gizi dalam rekapitulasi data konsumsi makanan pasien',
          'Menyusun draf laporan harian ketersediaan stok bahan makanan',
          'Melakukan pengecekan fisik berkala kesesuaian kartu stok gudang'
        ];
      case 'Tim Persiapan':
        return [
          'Melakukan sortasi, pencucian, dan pemotongan bahan makanan sesuai standar resep',
          'Menerapkan hygiene sanitasi persiapan untuk mencegah kontaminasi silang',
          'Menyiapkan bumbu-bumbu dasar dan bahan mentah sesuai kebutuhan menu harian'
        ];
      case 'Tim Pemorsian':
        return [
          'Melakukan pembagian porsi makanan pasien sesuai kelas perawatan & diet khusus',
          'Verifikasi ketepatan label identitas diet pasien sebelum distribusi makanan',
          'Menjaga suhu makanan matang tetap optimal selama proses pemorsian (plating)'
        ];
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6" id="role-selector">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-teal-600" />
            Manajemen Hak Akses & Peran Pengguna
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            GiziSync menerapkan pembagian tanggung jawab (Segregation of Duties) sesuai protokol HACCP.
          </p>
        </div>

        {/* Current Active User Info */}
        <div className="flex items-center gap-3 bg-slate-50 py-2 px-4 rounded-xl border border-slate-200/60 self-stretch md:self-auto shadow-2xs">
          <div 
            className="relative group/avatar cursor-pointer" 
            onClick={() => onEditPhoto?.(currentUser)}
            title="Klik untuk mengubah foto profil (Upload / Kamera)"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-11 h-11 rounded-full border border-teal-500/30 object-cover group-hover/avatar:opacity-75 transition-opacity"
            />
            <div className="absolute inset-0 bg-slate-950/40 rounded-full flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
              <Camera className="w-4 h-4 text-white" />
            </div>
          </div>
          <div>
            <div className="text-xs font-bold text-slate-800 leading-tight flex items-center gap-2">
              <span>{currentUser.name}</span>
              <button 
                onClick={() => onEditPhoto?.(currentUser)}
                className="text-teal-600 hover:text-teal-700 hover:underline text-[10px] font-bold flex items-center gap-0.5 cursor-pointer"
                title="Ganti Foto Profil Anda"
              >
                <Camera className="w-3 h-3 inline" /> (Ubah)
              </button>
            </div>
            <div className="text-[11px] text-slate-500">{currentUser.email}</div>
            <span className={`inline-flex items-center px-2 py-0.5 mt-1 rounded-full text-[10px] font-bold border ${getRoleBadgeColor(currentUser.role)}`}>
              {currentUser.role}
            </span>
          </div>
        </div>
      </div>

      {/* Switch Buttons Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-5">
        {usersList.map((user) => {
          const isActive = user.role === currentUser.role;
          return (
            <div
              key={user.id}
              className={`p-3 rounded-xl text-left border-2 transition-all relative overflow-hidden group flex flex-col justify-between ${
                isActive
                  ? 'border-teal-600 bg-teal-50/40 shadow-xs'
                  : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/40'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold border whitespace-nowrap leading-none ${getRoleBadgeColor(user.role)}`}>
                    {user.role}
                  </span>
                  {isActive && (
                    <div className="p-0.5 bg-teal-600 rounded-full text-white shrink-0">
                      <UserCheck className="w-2.5 h-2.5" />
                    </div>
                  )}
                </div>

                {/* Avatar and Name */}
                <div className="flex items-center gap-2 mb-2">
                  <div 
                    className="relative shrink-0 group/gridavatar cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditPhoto?.(user);
                    }}
                    title="Klik untuk ganti foto peran ini"
                  >
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-7 h-7 rounded-full object-cover border border-slate-200 group-hover/gridavatar:border-teal-500 transition-colors"
                    />
                    <div className="absolute inset-0 bg-slate-950/40 rounded-full flex items-center justify-center opacity-0 group-hover/gridavatar:opacity-100 transition-opacity">
                      <Camera className="w-2.5 h-2.5 text-white" />
                    </div>
                  </div>
                  
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-[11px] text-slate-800 truncate leading-tight">
                      {user.name.split(',')[0]}
                    </div>
                    <div className="text-[9px] text-slate-400 truncate leading-none mt-0.5">
                      {user.email.split('@')[0]}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onUserChange(user)}
                className={`w-full mt-1.5 py-1 text-center text-[10px] font-bold rounded-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-teal-600 text-white hover:bg-teal-700'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {isActive ? 'Aktif Sekarang' : 'Aktifkan'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Role Capabillities Card */}
      <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200/50">
        <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-2.5">
          <Key className="w-4 h-4 text-slate-500" />
          Izin Akses & Tanggung Jawab Aktif ({currentUser.role}):
        </div>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {getRoleResponsibilities(currentUser.role).map((resp, idx) => (
            <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-1.5 shrink-0" />
              <span>{resp}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
