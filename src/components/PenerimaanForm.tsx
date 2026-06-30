import React, { useState } from 'react';
import { Item, Batch, User, QCInspection } from '../types';
import { ShieldAlert, Plus, CheckCircle2, Thermometer, Box, Sparkles, HelpCircle } from 'lucide-react';

interface PenerimaanFormProps {
  items: Item[];
  currentUser: User;
  onAddBatch: (newBatch: Batch) => void;
  onAddMasterItem: (newItem: Item) => void;
  activeProgram: 'SPPGA' | 'SPPGB';
  rolePermissions?: Record<string, { canInputMasuk: boolean, canInputKeluar: boolean, canAuditHACCP: boolean }>;
}

export default function PenerimaanForm({ items, currentUser, onAddBatch, onAddMasterItem, activeProgram, rolePermissions }: PenerimaanFormProps) {
  const hasInputPermission = rolePermissions 
    ? rolePermissions[currentUser.role]?.canInputMasuk 
    : (currentUser.role === 'Kepala Gudang' || currentUser.role === 'Ahli Gizi');

  // Toggle state to add custom new master item
  const [showAddMaster, setShowAddMaster] = useState(false);
  
  // Master Item Form State
  const [newItemName, setNewItemName] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('Karbohidrat');
  const [newItemMinStock, setNewItemMinStock] = useState(50);
  const [newItemUnit, setNewItemUnit] = useState('kg');

  // Batch Form State
  const [selectedItemId, setSelectedItemId] = useState(items[0]?.id || '');
  const [lotNumber, setLotNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [receiveDate, setReceiveDate] = useState('2026-06-26'); // Matches system date
  const [quantity, setQuantity] = useState(100);
  const [price, setPrice] = useState(15000);
  
  // QC States
  const [qcStatus, setQcStatus] = useState<'Lolos' | 'Ditolak' | 'Karantina'>('Lolos');
  const [tempCelsius, setTempCelsius] = useState<string>('24');
  const [packageIntact, setPackageIntact] = useState(true);
  const [hygieneClean, setHygieneClean] = useState(true);
  const [notes, setNotes] = useState('');

  // Notification success
  const [successMsg, setSuccessMsg] = useState('');

  // Auto-generate lot number when user clicks or item changes
  const handleGenerateLot = () => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    const item = items.find(i => i.id === selectedItemId);
    const code = item ? item.name.substring(0, 3).toUpperCase() : 'RAW';
    const cleanCode = code.replace(/\s/g, 'X');
    setLotNumber(`LOT-${cleanCode}-${randomNum}`);
  };

  // Submit Master Item
  const handleMasterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    const newItemId = `item-${Date.now()}`;
    const newMaster: Item = {
      id: newItemId,
      name: newItemName,
      category: newItemCategory,
      minStock: Number(newItemMinStock),
      unit: newItemUnit
    };

    onAddMasterItem(newMaster);
    setSelectedItemId(newItemId);
    setNewItemName('');
    setShowAddMaster(false);
  };

  // Submit Batch
  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item = items.find(i => i.id === selectedItemId);
    if (!item) return;

    const newBatch: Batch = {
      id: `batch-${Date.now()}`,
      itemId: selectedItemId,
      itemName: item.name,
      category: item.category,
      lotNumber: lotNumber || `LOT-GEN-${Math.floor(100 + Math.random() * 900)}`,
      expiryDate: expiryDate || '2026-12-31',
      receiveDate: receiveDate || '2026-06-26',
      quantity: Number(quantity),
      initialQuantity: Number(quantity),
      unit: item.unit,
      price: Number(price),
      qc: {
        status: qcStatus,
        tempCelsius: tempCelsius ? Number(tempCelsius) : undefined,
        packageIntact,
        hygieneClean,
        notes: notes || 'Pemeriksaan Mutu Lolos Audit'
      },
      receiver: currentUser.name,
      program: activeProgram
    };

    onAddBatch(newBatch);
    setSuccessMsg(`Penerimaan Lot ${newBatch.lotNumber} (${newBatch.itemName}) Berhasil Tercatat!`);
    
    // reset form
    setLotNumber('');
    setExpiryDate('');
    setNotes('');
    
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="penerimaan-form">
      {!hasInputPermission && (
        <div className="lg:col-span-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold block">Sesi Lihat Saja (Read-Only)</span>
            <span>Sebagai pengguna dengan peran <strong className="text-slate-900 font-extrabold">{currentUser.role}</strong>, Anda dapat melihat inventaris dan draf formulir barang masuk, namun otorisasi pengisian data ditolak oleh pengaturan aktif Admin Divisi Anda.</span>
          </div>
        </div>
      )}
      {/* Success Banner */}
      {successMsg && (
        <div className="lg:col-span-3 bg-teal-50 border border-teal-200 text-teal-800 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-teal-600 shrink-0" />
          <span className="text-xs font-semibold">{successMsg}</span>
        </div>
      )}

      {/* Main Receipt Form */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Formulir Penerimaan & Mutu Bahan</h3>
            <p className="text-xs text-slate-500 mt-0.5">Catat nomor lot, tanggal kedaluwarsa, dan pemeriksaan standar mutu awal.</p>
          </div>
          <div className="self-start sm:self-auto bg-slate-900 text-teal-400 font-mono text-[10px] px-3 py-1.5 rounded-lg border border-slate-800 flex items-center gap-1.5 font-bold uppercase tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
            Workspace: {activeProgram === 'SPPGA' ? 'SPPGA (SPGAA)' : 'SPPGB (SPGGB)'}
          </div>
        </div>

        <form onSubmit={handleBatchSubmit} className="space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Choose item */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Pilih Bahan Baku</label>
                <button
                  type="button"
                  onClick={() => setShowAddMaster(!showAddMaster)}
                  className="text-[10px] text-teal-600 hover:text-teal-700 font-bold flex items-center gap-0.5"
                >
                  <Plus className="w-3 h-3" /> Bahan Baru (Master)
                </button>
              </div>
              <select
                value={selectedItemId}
                onChange={(e) => {
                  setSelectedItemId(e.target.value);
                  setLotNumber(''); // Reset lot to allow re-generation
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-medium focus:outline-teal-600 focus:bg-white transition-all"
                required
              >
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} ({item.unit})
                  </option>
                ))}
              </select>
            </div>

            {/* Lot Number */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">Nomor Lot / Batch</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Contoh: LOT-B beras-12"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono text-slate-800 focus:outline-teal-600 focus:bg-white transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={handleGenerateLot}
                  className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-[10px] px-3.5 rounded-xl transition-all"
                >
                  Generate
                </button>
              </div>
            </div>

            {/* Quantity */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">Kuantitas Masuk</label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono text-slate-800 focus:outline-teal-600 focus:bg-white transition-all"
                required
              />
            </div>

            {/* Unit Price */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">Harga Satuan (Rp)</label>
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono text-slate-800 focus:outline-teal-600 focus:bg-white transition-all"
                required
              />
            </div>

            {/* Expiry Date */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">Tanggal Kedaluwarsa</label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-teal-600 focus:bg-white transition-all"
                required
              />
            </div>

            {/* Receive Date */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide block">Tanggal Penerimaan</label>
              <input
                type="date"
                value={receiveDate}
                onChange={(e) => setReceiveDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-teal-600 focus:bg-white transition-all"
                required
              />
            </div>

          </div>

          {/* HACCP QC Checks Area */}
          <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-200/50 space-y-4">
            <h4 className="text-[11px] font-bold text-slate-700 tracking-wider uppercase border-b pb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-teal-600" />
              Pemeriksaan Standar HACCP Awal (Critical Control Point)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Cold storage / dry storage temp */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-slate-400" /> SUHU (°C)
                </label>
                <input
                  type="number"
                  placeholder="Suhu dlm Celsius"
                  value={tempCelsius}
                  onChange={(e) => setTempCelsius(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 font-mono"
                  required
                />
                <span className="text-[9px] text-slate-400">Freeze &le;-2°C | Chilled 4-8°C | Kering 20-25°C</span>
              </div>

              {/* Package intact */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                  <Box className="w-3.5 h-3.5 text-slate-400" /> KEUTUHAN KEMASAN
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPackageIntact(true)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      packageIntact ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    Utuh
                  </button>
                  <button
                    type="button"
                    onClick={() => setPackageIntact(false)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      !packageIntact ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    Cacat / Pecah
                  </button>
                </div>
              </div>

              {/* Hygiene Cleanliness */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 block">HIGIENE & KEBERSIHAN</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCleanliness(true)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      hygieneClean ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    Bersih
                  </button>
                  <button
                    type="button"
                    onClick={() => setCleanliness(false)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      !hygieneClean ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    Kotor / Hama
                  </button>
                </div>
              </div>

            </div>

            {/* QC Status Determination */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Keputusan Kelayakan Mutu</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setQcStatus('Lolos')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${
                      qcStatus === 'Lolos' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-white text-slate-500 border-slate-200'
                    }`}
                  >
                    Lolos QC
                  </button>
                  <button
                    type="button"
                    onClick={() => setQcStatus('Karantina')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${
                      qcStatus === 'Karantina' ? 'bg-amber-50 text-amber-700 border-amber-300' : 'bg-white text-slate-500 border-slate-200'
                    }`}
                  >
                    Karantina
                  </button>
                  <button
                    type="button"
                    onClick={() => setQcStatus('Ditolak')}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${
                      qcStatus === 'Ditolak' ? 'bg-rose-50 text-rose-700 border-rose-300' : 'bg-white text-slate-500 border-slate-200'
                    }`}
                  >
                    Tolak / Buang
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase block">Catatan Pemeriksaan Tambahan</label>
                <input
                  type="text"
                  placeholder="Suhu freezer aman, label expired terbaca..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs"
                />
              </div>
            </div>

          </div>

          <button
            type="submit"
            disabled={!hasInputPermission}
            className={`w-full font-bold py-2.5 rounded-xl transition-all shadow-xs text-xs ${
              hasInputPermission
                ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-200'
            }`}
          >
            {hasInputPermission ? 'Simpan & Catat Penerimaan Log' : 'Simpan & Catat Penerimaan Log (Akses Terbatas)'}
          </button>

        </form>
      </div>

      {/* Sidebar: Add Master Item & QC Guidelines */}
      <div className="space-y-6">
        
        {/* Master Item Form Modal-alike */}
        {showAddMaster && (
          <div className="bg-slate-50 border border-teal-200 rounded-2xl p-5 space-y-4 shadow-sm animate-in fade-in zoom-in duration-200">
            <h4 className="font-bold text-xs text-teal-950 uppercase tracking-wider flex items-center justify-between">
              <span>+ Tambah Jenis Bahan Baru</span>
              <button 
                onClick={() => setShowAddMaster(false)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                Tutup
              </button>
            </h4>

            <form onSubmit={handleMasterSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500">Nama Bahan Makanan</label>
                <input
                  type="text"
                  placeholder="Contoh: Daging Ayam Fillet"
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 block">Kategori</label>
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs"
                >
                  <option value="Karbohidrat">Karbohidrat</option>
                  <option value="Protein Hewani">Protein Hewani</option>
                  <option value="Protein Nabati">Protein Nabati</option>
                  <option value="Sayuran & Buah">Sayuran & Buah</option>
                  <option value="Bahan Kering">Bahan Kering</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 block">Min Stok</label>
                  <input
                    type="number"
                    value={newItemMinStock}
                    onChange={(e) => setNewItemMinStock(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs font-mono"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 block">Satuan Ukur</label>
                  <input
                    type="text"
                    value={newItemUnit}
                    onChange={(e) => setNewItemUnit(e.target.value)}
                    placeholder="kg, liter, pax"
                    className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!hasInputPermission}
                className={`w-full font-bold py-1.5 rounded-lg text-xs ${
                  hasInputPermission
                    ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-200'
                }`}
              >
                {hasInputPermission ? 'Tambah Ke Master Database' : 'Tambah Ke Master Database (Akses Terbatas)'}
              </button>
            </form>
          </div>
        )}

        {/* Audit Guidelines Sidebar Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-3">
          <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            Panduan Mutu HACCP GiziSync
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Setiap penerimaan bahan pangan wajib lolos uji visual dan suhu penyimpanan untuk menghindari kontaminasi bakteri patogen:
          </p>

          <ul className="space-y-2 text-xs text-slate-600">
            <li className="flex gap-2">
              <span className="font-bold text-teal-600 shrink-0">1.</span>
              <span><strong>Cold Chain Segar:</strong> Daging merah/ayam mentah wajib disimpan &lt;-2°C (Frozen) atau &le;4°C (Chilled) selama transportasi.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-teal-600 shrink-0">2.</span>
              <span><strong>Penyegelan Lot:</strong> Kemasan tidak boleh kembung, berkarat (kaleng), atau sobek. Jika cacat, status wajib diubah menjadi <strong>Ditolak</strong>.</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-teal-600 shrink-0">3.</span>
              <span><strong>Pelacakan Lot:</strong> No Lot yang diinput akan dikaitkan selamanya dengan log transaksi penerimaan dan penanggung jawab yang memeriksa.</span>
            </li>
          </ul>
        </div>

      </div>
    </div>
  );

  function setCleanliness(isClean: boolean) {
    setHygieneClean(isClean);
    if (!isClean) {
      setNotes(prev => prev ? prev + ', Terdeteksi Kotor/Hama' : 'Terdeteksi Kotor/Hama');
      setQcStatus('Ditolak');
    }
  }
}
