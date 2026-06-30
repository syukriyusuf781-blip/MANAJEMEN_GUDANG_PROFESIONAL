import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  RefreshCw, 
  CloudUpload, 
  CloudDownload, 
  Plus, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  ToggleLeft, 
  ToggleRight, 
  ArrowLeftRight,
  Database,
  Info,
  LogOut,
  HelpCircle,
  FileText
} from 'lucide-react';
import { 
  googleSignIn, 
  listSpreadsheets, 
  createSpreadsheet, 
  exportToSpreadsheet, 
  importFromSpreadsheet,
  logoutSheets
} from '../lib/sheetsService';
import { Item, Batch, Transaction } from '../types';

interface GoogleSheetsSyncProps {
  items: Item[];
  batches: Batch[];
  transactions: Transaction[];
  onImportData: (data: { items: Item[]; batches: Batch[]; transactions: Transaction[] }) => void;
  // Let App.tsx know if there is an active spreadsheet
  activeSpreadsheetId: string;
  setActiveSpreadsheetId: (id: string) => void;
  autoSync: boolean;
  setAutoSync: (val: boolean) => void;
}

export default function GoogleSheetsSync({
  items,
  batches,
  transactions,
  onImportData,
  activeSpreadsheetId,
  setActiveSpreadsheetId,
  autoSync,
  setAutoSync,
}: GoogleSheetsSyncProps) {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [spreadsheets, setSpreadsheets] = useState<Array<{ id: string; name: string; url: string }>>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<'create' | 'export' | 'import' | 'list' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [syncHistory, setSyncHistory] = useState<Array<{ time: string; type: 'export' | 'import'; status: 'success' | 'failed' }>>([]);

  const activeSpreadsheet = spreadsheets.find(s => s.id === activeSpreadsheetId);

  // Authenticate & load list
  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setSuccess(`Berhasil terhubung dengan akun Google: ${result.user.email}`);
        // Fetch spreadsheets immediately
        await loadSpreadsheets(result.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gagal masuk menggunakan Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      await logoutSheets();
      setUser(null);
      setToken(null);
      setSpreadsheets([]);
      setActiveSpreadsheetId('');
      setAutoSync(false);
      setSuccess('Sesi Google Sheets berhasil diputus.');
    } catch (err: any) {
      setError(err.message || 'Gagal memutuskan sesi.');
    } finally {
      setLoading(false);
    }
  };

  const loadSpreadsheets = async (accessToken: string) => {
    setActionLoading('list');
    setError(null);
    try {
      const list = await listSpreadsheets(accessToken);
      setSpreadsheets(list);
    } catch (err: any) {
      setError(err.message || 'Gagal memuat daftar spreadsheet dari Google Drive.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCreateNewSpreadsheet = async () => {
    if (!token) return;
    setActionLoading('create');
    setError(null);
    setSuccess(null);
    try {
      const newSheet = await createSpreadsheet(token, `GiziSync Database Gudang - ${new Date().toLocaleDateString('id-ID')}`);
      setSpreadsheets(prev => [newSheet, ...prev]);
      setActiveSpreadsheetId(newSheet.id);
      setSuccess(`Berhasil membuat spreadsheet baru: "${newSheet.name}".`);
    } catch (err: any) {
      setError(err.message || 'Gagal membuat spreadsheet baru.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleExport = async () => {
    if (!token || !activeSpreadsheetId) return;
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin mengekspor data saat ini ke Google Sheets? Ini akan menimpa data yang ada di sheet Items, Batches, dan Transactions.'
    );
    if (!confirmed) return;

    setActionLoading('export');
    setError(null);
    setSuccess(null);
    try {
      await exportToSpreadsheet(token, activeSpreadsheetId, items, batches, transactions);
      setSuccess('Ekspor berhasil! Seluruh inventaris, pemeriksaan QC, dan transaksi audit HACCP telah disinkronkan ke Google Sheets.');
      setSyncHistory(prev => [{ time: new Date().toLocaleTimeString('id-ID'), type: 'export', status: 'success' }, ...prev]);
    } catch (err: any) {
      setError(err.message || 'Gagal mengekspor data.');
      setSyncHistory(prev => [{ time: new Date().toLocaleTimeString('id-ID'), type: 'export', status: 'failed' }, ...prev]);
    } finally {
      setActionLoading(null);
    }
  };

  const handleImport = async () => {
    if (!token || !activeSpreadsheetId) return;
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin mengimpor data dari Google Sheets? Ini akan menimpa seluruh data lokal (Items, Batches, Transactions) yang sedang Anda lihat di aplikasi.'
    );
    if (!confirmed) return;

    setActionLoading('import');
    setError(null);
    setSuccess(null);
    try {
      const data = await importFromSpreadsheet(token, activeSpreadsheetId);
      onImportData(data);
      setSuccess(`Impor berhasil! Memuat ${data.items.length} master bahan, ${data.batches.length} batch gudang, dan ${data.transactions.length} log transaksi.`);
      setSyncHistory(prev => [{ time: new Date().toLocaleTimeString('id-ID'), type: 'import', status: 'success' }, ...prev]);
    } catch (err: any) {
      setError(err.message || 'Gagal mengimpor data dari spreadsheet.');
      setSyncHistory(prev => [{ time: new Date().toLocaleTimeString('id-ID'), type: 'import', status: 'failed' }, ...prev]);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden" id="google-sheets-sync-panel">
      {/* Panel Header */}
      <div className="bg-gradient-to-r from-teal-700 to-emerald-800 p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md">
            <FileSpreadsheet className="w-6.5 h-6.5 text-emerald-300" />
          </div>
          <div>
            <h3 className="font-black text-lg tracking-tight">Sinkronisasi Google Sheets</h3>
            <p className="text-xs text-emerald-100/90 mt-0.5 font-medium">
              Hubungkan GiziSync secara real-time ke spreadsheet Google Drive Anda
            </p>
          </div>
        </div>

        {/* Integration Status Badge */}
        <div className="bg-emerald-900/40 backdrop-blur-sm py-1.5 px-4 rounded-full text-xs font-bold border border-emerald-500/20 flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${user ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`} />
          <span>{user ? 'Terhubung Google' : 'Lokal Offline'}</span>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-6 space-y-6">
        
        {/* Connection State Panel */}
        {!user ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center max-w-xl mx-auto space-y-4">
            <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center mx-auto text-teal-600 border border-teal-100">
              <CloudUpload className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-black text-slate-900 text-sm">Hubungkan Akun Google Anda</h4>
              <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                Hubungkan GiziSync ke Google Drive Anda untuk mengekspor atau mengimpor data master barang, pemeriksaan suhu kualitas HACCP, dan tanda tangan digital ke Google Sheets secara dinamis.
              </p>
            </div>

            <button
              onClick={handleConnect}
              disabled={loading}
              className="gsi-material-button mx-auto cursor-pointer shadow-3xs hover:shadow-2xs transition-all"
            >
              <div className="gsi-material-button-state"></div>
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                </div>
                <span className="gsi-material-button-contents font-black font-sans">Hubungkan Akun Google</span>
              </div>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left: Active Connection & Selector */}
            <div className="lg:col-span-2 space-y-4">
              
              {/* Account Information Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <img src={user.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'} className="w-10 h-10 rounded-full border border-slate-200 object-cover" alt="" referrerPolicy="no-referrer" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">{user.displayName || 'Google User'}</h4>
                    <p className="text-[10px] text-slate-500 font-mono">{user.email}</p>
                  </div>
                </div>

                <button
                  onClick={handleDisconnect}
                  className="px-3 py-1.5 border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-[10px] font-black flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Putuskan
                </button>
              </div>

              {/* Error and Success states */}
              {error && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs text-rose-700 flex items-start gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-800 flex items-start gap-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600" />
                  <span>{success}</span>
                </div>
              )}

              {/* Spreadsheet Selector Area */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Pilih Google Spreadsheet Aktif:
                  </label>
                  <button
                    onClick={() => loadSpreadsheets(token!)}
                    disabled={actionLoading === 'list'}
                    className="text-teal-600 hover:text-teal-500 text-xs font-bold flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${actionLoading === 'list' ? 'animate-spin' : ''}`} />
                    Refresh List
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[180px] overflow-y-auto pr-1">
                  {spreadsheets.map((sheet) => {
                    const isSelected = sheet.id === activeSpreadsheetId;
                    return (
                      <div
                        key={sheet.id}
                        onClick={() => {
                          setActiveSpreadsheetId(sheet.id);
                          setSuccess(`Menghubungkan ke spreadsheet: "${sheet.name}"`);
                        }}
                        className={`border rounded-xl p-3.5 cursor-pointer flex justify-between items-start transition-all hover:bg-slate-50/50 ${
                          isSelected
                            ? 'border-teal-500 bg-teal-50/20'
                            : 'border-slate-200'
                        }`}
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-slate-800 text-xs line-clamp-1">{sheet.name}</p>
                          <p className="text-[9px] text-slate-400 font-mono">ID: {sheet.id.substring(0, 15)}...</p>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <a
                            href={sheet.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="p-1 hover:bg-slate-100 rounded-md text-slate-400 hover:text-slate-600"
                            title="Buka Spreadsheet di Google Sheets"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          {isSelected && (
                            <div className="bg-teal-500 rounded-full p-0.5 text-white">
                              <CheckCircle2 className="w-3.5 h-3.5 fill-teal-500 text-white" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {spreadsheets.length === 0 && actionLoading !== 'list' && (
                    <div className="col-span-2 text-center py-6 text-slate-400 border border-dashed border-slate-200 rounded-xl text-xs">
                      Belum ditemukan Google Spreadsheet di Google Drive Anda.
                    </div>
                  )}
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleCreateNewSpreadsheet}
                    disabled={actionLoading === 'create'}
                    className="w-full md:w-auto px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-4 h-4" />
                    {actionLoading === 'create' ? 'Sedang Membuat...' : 'Buat Database Spreadsheet Baru'}
                  </button>
                </div>
              </div>

              {/* Action Buttons: Export & Import */}
              {activeSpreadsheetId && (
                <div className="bg-teal-50/30 border border-teal-100 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-black text-xs text-teal-950 uppercase tracking-wider">
                        Integrasi Aktif: <span className="text-teal-700 underline font-extrabold">{activeSpreadsheet?.name || 'GiziSync Database'}</span>
                      </h4>
                      <p className="text-[10px] text-teal-800/80 mt-1">
                        Gunakan tombol di bawah untuk mengontrol data. Ekspor menimpa spreadsheet Anda, sedangkan impor menimpa state lokal Anda.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {/* Export */}
                    <button
                      onClick={handleExport}
                      disabled={!!actionLoading}
                      className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-3xs"
                    >
                      <CloudUpload className="w-4.5 h-4.5" />
                      {actionLoading === 'export' ? 'Mengekspor...' : 'Ekspor Data ke Sheets'}
                    </button>

                    {/* Import */}
                    <button
                      onClick={handleImport}
                      disabled={!!actionLoading}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 shadow-3xs"
                    >
                      <CloudDownload className="w-4.5 h-4.5" />
                      {actionLoading === 'import' ? 'Mengimpor...' : 'Impor Data dari Sheets'}
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Right Side: Options, Logs, Guide */}
            <div className="border border-slate-200/80 rounded-2xl p-4 space-y-4 bg-slate-50/50">
              <h4 className="font-black text-slate-800 text-[11px] uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                <ArrowLeftRight className="w-4 h-4 text-teal-600" />
                Pengaturan Sinkronisasi
              </h4>

              {/* Auto Sync Toggle */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700">Auto-Sinkronisasi</span>
                  <button
                    onClick={() => {
                      if (!activeSpreadsheetId) {
                        alert('Silakan pilih atau buat spreadsheet terlebih dahulu sebelum mengaktifkan Auto-Sync.');
                        return;
                      }
                      setAutoSync(!autoSync);
                    }}
                    className="text-teal-600 focus:outline-none transition-transform active:scale-95"
                    title={autoSync ? "Matikan Auto-Sync" : "Nyalakan Auto-Sync"}
                  >
                    {autoSync ? (
                      <ToggleRight className="w-9 h-9 text-teal-600 stroke-1.5" />
                    ) : (
                      <ToggleLeft className="w-9 h-9 text-slate-400 stroke-1.5" />
                    )}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Jika diaktifkan, setiap transaksi barang masuk baru atau dispense barang keluar akan otomatis disinkronkan ke Google Sheets di background.
                </p>
              </div>

              {/* Sync History Logs */}
              <div className="space-y-2 pt-2 border-t border-slate-200/60">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">
                  Riwayat Aktivitas Sesi:
                </label>
                <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1 text-[11px]">
                  {syncHistory.map((log, index) => (
                    <div key={index} className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-200/50">
                      <span className="font-medium text-slate-500 font-mono">{log.time}</span>
                      <span className="font-bold text-slate-700 uppercase">
                        {log.type === 'export' ? '📤 Ekspor' : '📥 Impor'}
                      </span>
                      <span className={`font-bold uppercase text-[9px] px-1.5 py-0.5 rounded ${
                        log.status === 'success' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/40' 
                          : 'bg-rose-50 text-rose-700 border border-rose-200/40'
                      }`}>
                        {log.status === 'success' ? 'Sukses' : 'Gagal'}
                      </span>
                    </div>
                  ))}

                  {syncHistory.length === 0 && (
                    <div className="text-center py-4 text-slate-400 italic">
                      Belum ada riwayat sinkronisasi.
                    </div>
                  )}
                </div>
              </div>

              {/* Guide / Structure Info */}
              <div className="bg-white border border-slate-200 p-3 rounded-xl space-y-1.5 text-[10px] text-slate-500">
                <div className="flex items-center gap-1 font-bold text-slate-700">
                  <Info className="w-3.5 h-3.5 text-teal-600" />
                  <span>Struktur Kolom Sheets</span>
                </div>
                <p className="leading-relaxed">
                  Spreadsheet yang terhubung akan otomatis dibuat/diatur dengan 3 tab:
                </p>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li><strong>Items</strong>: ID, Nama, Kategori, Min Stok, Satuan</li>
                  <li><strong>Batches</strong>: Detail lot penerimaan barang, QC fisik & suhu, stok aktif</li>
                  <li><strong>Transactions</strong>: Log masuk/keluar, PIC, pemohon, & Tanda Tangan</li>
                </ul>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
