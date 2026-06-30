import React, { useState } from 'react';
import { Transaction, Item, User } from '../types';
import { formatIDR, formatIndoDate } from '../utils';
import { Printer, Search, Filter, ShieldCheck, CheckCircle2, Download, RefreshCw, Calendar } from 'lucide-react';

interface LaporanHACCPProps {
  transactions: Transaction[];
  items: Item[];
  currentUser: User;
}

export default function LaporanHACCP({ transactions, items, currentUser }: LaporanHACCPProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'MASUK' | 'KELUAR'>('ALL');
  const [auditFilter, setAuditFilter] = useState<'ALL' | 'HACCP_ONLY'>('ALL');
  const [showConfig, setShowConfig] = useState(false);

  // Manual Customization States
  const [headerTitle, setHeaderTitle] = useState('GiziSync Manajemen Gudang');
  const [headerSubtitle, setHeaderSubtitle] = useState('UNIT PENYIMPANAN & LOGISTIK BAHAN PANGAN KLINIK GIZI');
  const [headerAddress, setHeaderAddress] = useState('Jl. Gizi Sehat Raya No. 12, DKI Jakarta | Telp: (021) 8887-1234');
  const [docNo, setDocNo] = useState('HACCP Dokumen No: GZ-WP-2026');
  const [printDate, setPrintDate] = useState('2026-06-26 11:04 WIB');
  const [reportTitle, setReportTitle] = useState('LAPORAN TRANSAKSI MUTU BARANG MASUK & KELUAR (FIFO/FEFO AUDIT)');
  const [periode, setPeriode] = useState('Mei - Juni 2026');
  
  const [signee1Role, setSignee1Role] = useState('Diajukan Oleh,');
  const [signee1Title, setSignee1Title] = useState('Kepala Gudang GiziSync');
  const [signee1Name, setSignee1Name] = useState('Budi Santoso, S.T.');
  const [signee1Info, setSignee1Info] = useState('NIP: 19850412 201012 1 002');

  const [signee2Role, setSignee2Role] = useState('Diverifikasi Oleh,');
  const [signee2Title, setSignee2Title] = useState('Ahli Gizi Senior');
  const [signee2Name, setSignee2Name] = useState('Fitri Rahmawati, S.Gz');
  const [signee2Info, setSignee2Info] = useState('STR No: 12.04.5.2.00192');

  const [signee3Role, setSignee3Role] = useState('Mengetahui,');
  const [signee3Title, setSignee3Title] = useState('Komite Audit HACCP Klinik');
  const [signee3Info, setSignee3Info] = useState('(Tanda Tangan & Stempel Resmi)');

  const [footerText, setFooterText] = useState('Dokumen gizi ini diterbitkan secara sah lewat program komputer terintegrasi "GiziSync" sebagai dokumen kontrol resmi sesuai regulasi higienitas industri pangan HACCP Indonesia.');

  const handleResetConfig = () => {
    setHeaderTitle('GiziSync Manajemen Gudang');
    setHeaderSubtitle('UNIT PENYIMPANAN & LOGISTIK BAHAN PANGAN KLINIK GIZI');
    setHeaderAddress('Jl. Gizi Sehat Raya No. 12, DKI Jakarta | Telp: (021) 8887-1234');
    setDocNo('HACCP Dokumen No: GZ-WP-2026');
    setPrintDate('2026-06-26 11:04 WIB');
    setReportTitle('LAPORAN TRANSAKSI MUTU BARANG MASUK & KELUAR (FIFO/FEFO AUDIT)');
    setPeriode('Mei - Juni 2026');
    
    setSignee1Role('Diajukan Oleh,');
    setSignee1Title('Kepala Gudang GiziSync');
    setSignee1Name('Budi Santoso, S.T.');
    setSignee1Info('NIP: 19850412 201012 1 002');

    setSignee2Role('Diverifikasi Oleh,');
    setSignee2Title('Ahli Gizi Senior');
    setSignee2Name('Fitri Rahmawati, S.Gz');
    setSignee2Info('STR No: 12.04.5.2.00192');

    setSignee3Role('Mengetahui,');
    setSignee3Title('Komite Audit HACCP Klinik');
    setSignee3Info('(Tanda Tangan & Stempel Resmi)');

    setFooterText('Dokumen gizi ini diterbitkan secara sah lewat program komputer terintegrasi "GiziSync" sebagai dokumen kontrol resmi sesuai regulasi higienitas industri pangan HACCP Indonesia.');
  };

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Filter transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = tx.itemName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          tx.lotNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tx.PIC.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (tx.notes && tx.notes.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = typeFilter === 'ALL' || tx.type === typeFilter;
    const matchesAudit = auditFilter === 'ALL' || tx.auditHACCP === true;

    return matchesSearch && matchesType && matchesAudit;
  });

  return (
    <div className="space-y-6" id="laporan-haccp">
      
      {/* Search and Filters Toolbar (Hidden during Print) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 print:hidden space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Pusat Transaksi & Laporan HACCP</h3>
            <p className="text-xs text-slate-500 mt-0.5">Filter dan cetak ringkasan transaksi resmi sebagai pembuktian audit berkala.</p>
          </div>
          
          <div className="flex w-full md:w-auto gap-2">
            <button
              onClick={() => setShowConfig(!showConfig)}
              className={`flex-1 md:flex-none font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border ${
                showConfig 
                  ? 'bg-teal-50 border-teal-200 text-teal-700' 
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <RefreshCw className="w-4 h-4" /> {showConfig ? 'Sembunyikan Kustomisasi' : 'Kustomisasi Teks Laporan'}
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 md:flex-none bg-slate-800 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <Printer className="w-4 h-4" /> Cetak Laporan A4 / Simpan PDF
            </button>
          </div>
        </div>

        {/* Customization form Panel */}
        {showConfig && (
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-4 animate-fade-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200">
              <h4 className="font-bold text-slate-800 uppercase tracking-wider">Form Pengaturan Kustomisasi Dokumen Cetak</h4>
              <button
                onClick={handleResetConfig}
                className="text-[10px] text-teal-600 hover:text-teal-700 font-bold hover:underline"
              >
                Reset ke Default
              </button>
            </div>

            <div className="bg-amber-50 border border-amber-200/60 rounded-xl p-3 text-amber-850 text-[11px] leading-relaxed flex items-center gap-3">
              <span className="text-lg shrink-0">✍️</span>
              <span>
                <strong>Semua Bisa Dicustom Manual Sesuai Keinginan:</strong> Anda memiliki kontrol penuh atas teks laporan. Seluruh informasi kop surat, judul laporan, catatan kaki, nama pejabat, penandatangan, hingga nomor identifikasi (NIP/STR) dapat diedit secara langsung di form bawah ini sebelum dicetak!
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Kop Surat Section */}
              <div className="space-y-3 bg-white p-3 rounded-lg border border-slate-100">
                <span className="font-bold text-slate-700 block uppercase text-[10px]">Kop Laporan (Header)</span>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Nama Instansi/Gudang:</label>
                  <input
                    type="text"
                    value={headerTitle}
                    onChange={(e) => setHeaderTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-teal-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Sub-unit / Departemen:</label>
                  <input
                    type="text"
                    value={headerSubtitle}
                    onChange={(e) => setHeaderSubtitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-teal-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Alamat & Kontak:</label>
                  <textarea
                    rows={2}
                    value={headerAddress}
                    onChange={(e) => setHeaderAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-teal-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Metadata Dokumen */}
              <div className="space-y-3 bg-white p-3 rounded-lg border border-slate-100">
                <span className="font-bold text-slate-700 block uppercase text-[10px]">Judul & Keterangan</span>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Nomor Dokumen HACCP:</label>
                  <input
                    type="text"
                    value={docNo}
                    onChange={(e) => setDocNo(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-teal-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Tanggal Cetak:</label>
                  <input
                    type="text"
                    value={printDate}
                    onChange={(e) => setPrintDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-teal-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Judul Laporan Utama:</label>
                  <input
                    type="text"
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-teal-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Periode Laporan:</label>
                  <input
                    type="text"
                    value={periode}
                    onChange={(e) => setPeriode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-teal-600 focus:bg-white"
                  />
                </div>
              </div>

              {/* Footer text */}
              <div className="space-y-3 bg-white p-3 rounded-lg border border-slate-100">
                <span className="font-bold text-slate-700 block uppercase text-[10px]">Catatan Kaki (Footer)</span>
                <div>
                  <label className="block text-slate-500 mb-1 text-[10px]">Teks Pernyataan Hukum / Kepatuhan:</label>
                  <textarea
                    rows={6}
                    value={footerText}
                    onChange={(e) => setFooterText(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:outline-teal-600 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Signatures Area */}
            <div className="bg-white p-3 rounded-lg border border-slate-100">
              <span className="font-bold text-slate-700 block uppercase text-[10px] mb-3">Tanda Tangan & Verifikator (Sign-off)</span>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Signee 1 */}
                <div className="space-y-2 p-2 bg-slate-50/50 rounded-lg border border-slate-100">
                  <div className="font-semibold text-slate-700 text-[10px]">Kolom 1 (Diajukan)</div>
                  <input
                    type="text"
                    placeholder="Contoh: Diajukan Oleh,"
                    value={signee1Role}
                    onChange={(e) => setSignee1Role(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                  <input
                    type="text"
                    placeholder="Contoh: Kepala Gudang GiziSync"
                    value={signee1Title}
                    onChange={(e) => setSignee1Title(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                  <input
                    type="text"
                    placeholder="Nama Lengkap & Gelar"
                    value={signee1Name}
                    onChange={(e) => setSignee1Name(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                  <input
                    type="text"
                    placeholder="NIP / No Pegawai"
                    value={signee1Info}
                    onChange={(e) => setSignee1Info(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                </div>

                {/* Signee 2 */}
                <div className="space-y-2 p-2 bg-slate-50/50 rounded-lg border border-slate-100">
                  <div className="font-semibold text-slate-700 text-[10px]">Kolom 2 (Diverifikasi)</div>
                  <input
                    type="text"
                    placeholder="Contoh: Diverifikasi Oleh,"
                    value={signee2Role}
                    onChange={(e) => setSignee2Role(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                  <input
                    type="text"
                    placeholder="Contoh: Ahli Gizi Senior"
                    value={signee2Title}
                    onChange={(e) => setSignee2Title(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                  <input
                    type="text"
                    placeholder="Nama Lengkap & Gelar"
                    value={signee2Name}
                    onChange={(e) => setSignee2Name(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                  <input
                    type="text"
                    placeholder="STR / No Pegawai"
                    value={signee2Info}
                    onChange={(e) => setSignee2Info(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                </div>

                {/* Signee 3 */}
                <div className="space-y-2 p-2 bg-slate-50/50 rounded-lg border border-slate-100">
                  <div className="font-semibold text-slate-700 text-[10px]">Kolom 3 (Mengetahui)</div>
                  <input
                    type="text"
                    placeholder="Contoh: Mengetahui,"
                    value={signee3Role}
                    onChange={(e) => setSignee3Role(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                  <input
                    type="text"
                    placeholder="Contoh: Komite Audit HACCP Klinik"
                    value={signee3Title}
                    onChange={(e) => setSignee3Title(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                  <input
                    type="text"
                    placeholder="Info Tambahan (Stempel/Tanda Tangan)"
                    value={signee3Info}
                    onChange={(e) => setSignee3Info(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1 focus:outline-teal-600"
                  />
                </div>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 italic">💡 Tulis teks apapun di form di atas untuk mengubah dokumen cetak di bawah secara dinamis sebelum Anda mengunduh/mencetak dokumen.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          {/* Search bar */}
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari Bahan, No Lot, PIC, atau Catatan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-1.5 pl-10 pr-3 text-xs focus:outline-teal-600 focus:bg-white transition-all"
            />
          </div>

          {/* Type Filter */}
          <div className="flex bg-slate-100 rounded-xl p-0.5 border border-slate-200">
            <button
              onClick={() => setTypeFilter('ALL')}
              className={`flex-1 text-[10px] py-1 rounded-lg font-bold transition-all ${
                typeFilter === 'ALL' ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setTypeFilter('MASUK')}
              className={`flex-1 text-[10px] py-1 rounded-lg font-bold transition-all ${
                typeFilter === 'MASUK' ? 'bg-white text-emerald-700 shadow-3xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Masuk
            </button>
            <button
              onClick={() => setTypeFilter('KELUAR')}
              className={`flex-1 text-[10px] py-1 rounded-lg font-bold transition-all ${
                typeFilter === 'KELUAR' ? 'bg-white text-amber-700 shadow-3xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Keluar
            </button>
          </div>

          {/* Compliance filter */}
          <div className="flex bg-slate-100 rounded-xl p-0.5 border border-slate-200">
            <button
              onClick={() => setAuditFilter('ALL')}
              className={`flex-1 text-[10px] py-1 rounded-lg font-bold transition-all ${
                auditFilter === 'ALL' ? 'bg-white text-slate-800 shadow-3xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Semua Transaksi
            </button>
            <button
              onClick={() => setAuditFilter('HACCP_ONLY')}
              className={`flex-1 text-[10px] py-1 rounded-lg font-bold transition-all ${
                auditFilter === 'HACCP_ONLY' ? 'bg-white text-teal-700 shadow-3xs font-extrabold' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Lolos HACCP
            </button>
          </div>

        </div>
      </div>

      {/* Printable formal A4 Document Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-8 max-w-4xl mx-auto print:p-0 print:border-none print:shadow-none animate-fade-in" id="printable-haccp-report">
        
        {/* Printable Official Header */}
        <div className="border-b-4 border-double border-slate-900 pb-5 mb-6">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h2 className="text-xl font-bold tracking-tight text-slate-900 uppercase">{headerTitle}</h2>
              <p className="text-xs font-semibold text-teal-700">{headerSubtitle}</p>
              <p className="text-[10px] text-slate-500">{headerAddress}</p>
            </div>
            <div className="text-right space-y-1">
              <span className="inline-block border border-slate-900 font-mono text-[9px] font-bold px-2.5 py-1 rounded-sm uppercase tracking-wide">
                {docNo}
              </span>
              <p className="text-[10px] text-slate-500">Dicetak pada: {printDate}</p>
            </div>
          </div>
          
          <div className="mt-4 bg-slate-50 p-2.5 rounded border border-slate-200 text-center text-xs font-bold text-slate-700 uppercase tracking-wide print:bg-white print:border">
            {reportTitle}
          </div>
        </div>

        {/* Info summary header */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs mb-6 border-b pb-4">
          <div>
            <div className="text-slate-400">Periode Laporan:</div>
            <div className="font-semibold text-slate-800">{periode}</div>
          </div>
          <div>
            <div className="text-slate-400">Total Log Tercatat:</div>
            <div className="font-semibold text-slate-800">{filteredTransactions.length} Transaksi Terverifikasi</div>
          </div>
          <div>
            <div className="text-slate-400">Verifier Penanggung Jawab:</div>
            <div className="font-semibold text-teal-800 flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" /> {currentUser.name}
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-slate-800 text-[10px] font-bold uppercase text-slate-900 bg-slate-50 print:bg-white">
                <th className="py-2 px-2">Tanggal / Jam</th>
                <th className="py-2 px-2">Tipe</th>
                <th className="py-2 px-2">Nama Bahan</th>
                <th className="py-2 px-2">No Lot</th>
                <th className="py-2 px-2 text-right">Qty</th>
                <th className="py-2 px-2">PIC & Penerima</th>
                <th className="py-2 px-2 text-center">HACCP</th>
                <th className="py-2 px-2">Paraf Bukti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 italic">
                    Tidak ada transaksi yang cocok dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/40 text-slate-700 font-medium">
                    <td className="py-2 px-2 font-mono text-[10px] text-slate-500 whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="py-2 px-2">
                      <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold border ${
                        tx.type === 'MASUK' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="py-2 px-2 font-semibold text-slate-900">{tx.itemName}</td>
                    <td className="py-2 px-2 font-mono text-[10px] text-slate-500">{tx.lotNumber}</td>
                    <td className="py-2 px-2 text-right font-bold whitespace-nowrap">
                      {tx.type === 'MASUK' ? '+' : '-'}{tx.quantity} {tx.unit}
                    </td>
                    <td className="py-2 px-2 text-[10px]">
                      <div><strong>Recorded:</strong> {tx.PIC}</div>
                      {tx.requester && <div><strong>Requester:</strong> {tx.requester}</div>}
                    </td>
                    <td className="py-2 px-2 text-center">
                      {tx.auditHACCP ? (
                        <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 rounded-full inline-block">
                          Lolos
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 rounded-full inline-block">
                          Ditolak
                        </span>
                      )}
                    </td>
                    <td className="py-1 px-2">
                      {tx.signature ? (
                        <img 
                          src={tx.signature} 
                          alt="Tanda Tangan PIC" 
                          className="h-7 w-auto max-w-[80px] object-contain border bg-slate-50/40 rounded scale-90 origin-left"
                        />
                      ) : (
                        <span className="text-[9px] text-slate-400 italic">Otomatis / Paraf digital</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Printable Official Sign-off Areas */}
        <div className="mt-12 pt-6 border-t-2 border-slate-200 grid grid-cols-3 gap-6 text-center text-xs">
          
          {/* Kepala Gudang */}
          <div className="space-y-12">
            <div>
              <p className="text-slate-500">{signee1Role}</p>
              <p className="font-bold text-slate-800">{signee1Title}</p>
            </div>
            <div>
              <p className="font-bold underline text-slate-900">{signee1Name}</p>
              <p className="text-[10px] text-slate-500">{signee1Info}</p>
            </div>
          </div>

          {/* Ahli Gizi */}
          <div className="space-y-12">
            <div>
              <p className="text-slate-500">{signee2Role}</p>
              <p className="font-bold text-slate-800">{signee2Title}</p>
            </div>
            <div>
              <p className="font-bold underline text-slate-900">{signee2Name}</p>
              <p className="text-[10px] text-slate-500">{signee2Info}</p>
            </div>
          </div>

          {/* HACCP Auditor */}
          <div className="space-y-12">
            <div>
              <p className="text-slate-500">{signee3Role}</p>
              <p className="font-bold text-slate-800">{signee3Title}</p>
            </div>
            <div className="border-b border-dashed border-slate-400 mx-auto w-3/4 pb-1">
              <p className="text-[10px] text-slate-400 italic">{signee3Info}</p>
            </div>
          </div>

        </div>

        {/* HACCP Compliance legal footers */}
        <div className="mt-10 border-t border-slate-200 pt-3 text-center text-[10px] text-slate-400 italic">
          {footerText}
        </div>

      </div>
    </div>
  );
}
