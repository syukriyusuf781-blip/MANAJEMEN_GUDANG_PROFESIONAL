import React, { useState } from 'react';
import { Item, Batch, User, Transaction } from '../types';
import { calculateTotalStock, isLowStock, getDaysToExpiry, formatIDR, getFEFOQueue, getFIFOQueue } from '../utils';
import { Layers, AlertTriangle, Calendar, ShieldCheck, DollarSign, ArrowRight, CornerDownRight, Eye, EyeOff, ClipboardList, RefreshCw } from 'lucide-react';

interface DashboardOverviewProps {
  items: Item[];
  batches: Batch[];
  currentUser: User;
  onSelectAction: (tab: 'penerimaan' | 'pengeluaran' | 'laporan') => void;
}

export default function DashboardOverview({ items, batches, currentUser, onSelectAction }: DashboardOverviewProps) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [showFinance, setShowFinance] = useState<boolean>(
    currentUser.role === 'Kepala Gudang' || currentUser.role === 'Akuntan'
  );

  // Sync state visibility on role change
  React.useEffect(() => {
    setShowFinance(currentUser.role === 'Kepala Gudang' || currentUser.role === 'Akuntan');
  }, [currentUser]);

  // Aggregate stats
  const totalItemsCount = items.length;
  const activeBatchesCount = batches.filter(b => b.quantity > 0).length;

  const lowStockItems = items.filter(item => isLowStock(item, batches));
  const lowStockCount = lowStockItems.length;

  // FEFO warning: expiring in <= 14 days
  const expiringBatches = batches.filter(b => b.quantity > 0 && getDaysToExpiry(b.expiryDate) <= 14);
  const expiringSoonCount = expiringBatches.length;

  // Total financial value of stock
  const totalFinancialValue = batches
    .filter(b => b.quantity > 0)
    .reduce((sum, b) => sum + (b.quantity * b.price), 0);

  // Expiry date highlight class
  const getExpiryHighlight = (days: number) => {
    if (days <= 0) return 'bg-red-50 text-red-700 border-red-200 animate-pulse';
    if (days <= 7) return 'bg-orange-50 text-orange-700 border-orange-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const selectedItem = items.find(i => i.id === selectedItemId);
  const itemFEFOQueue = selectedItemId ? getFEFOQueue(selectedItemId, batches) : [];
  const itemFIFOQueue = selectedItemId ? getFIFOQueue(selectedItemId, batches) : [];

  return (
    <div className="space-y-6" id="dashboard-overview">
      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Items */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Bahan Baku</span>
            <div className="text-2xl font-bold text-slate-800">{totalItemsCount} Jenis</div>
            <p className="text-[10px] text-slate-500">{activeBatchesCount} Batch Aktif</p>
          </div>
          <div className="p-3 bg-teal-50 rounded-xl text-teal-600">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        {/* Low Stock Warn */}
        <div className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex items-center justify-between transition-all ${lowStockCount > 0 ? 'border-orange-200 bg-orange-50/10' : ''}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Stok Menipis</span>
            <div className={`text-2xl font-bold ${lowStockCount > 0 ? 'text-orange-600' : 'text-slate-800'}`}>
              {lowStockCount} Peringatan
            </div>
            <p className="text-[10px] text-slate-500">Di bawah batas minimum</p>
          </div>
          <div className={`p-3 rounded-xl ${lowStockCount > 0 ? 'bg-orange-100 text-orange-600' : 'bg-slate-50 text-slate-400'}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Expiry Alarm (FEFO Highlight) */}
        <div className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex items-center justify-between transition-all ${expiringSoonCount > 0 ? 'border-red-200 bg-red-50/10' : ''}`}>
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Hampir Kedaluwarsa</span>
            <div className={`text-2xl font-bold ${expiringSoonCount > 0 ? 'text-red-600' : 'text-slate-800'}`}>
              {expiringSoonCount} Batch
            </div>
            <p className="text-[10px] text-slate-500">FEFO Alarm (&le; 14 hari)</p>
          </div>
          <div className={`p-3 rounded-xl ${expiringSoonCount > 0 ? 'bg-red-100 text-red-600' : 'bg-slate-50 text-slate-400'}`}>
            <Calendar className="w-5 h-5" />
          </div>
        </div>

        {/* Total Valuation (Role-Enforced Privacy) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex items-center justify-between relative overflow-hidden">
          <div className="space-y-1">
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">Nilai Aset Gudang</span>
              <button 
                onClick={() => setShowFinance(!showFinance)}
                className="text-slate-400 hover:text-slate-600"
                title="Tampilkan/Sembunyikan Nilai Finansial"
              >
                {showFinance ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
            
            {showFinance ? (
              <div className="text-xl font-bold text-slate-800 tracking-tight">
                {formatIDR(totalFinancialValue)}
              </div>
            ) : (
              <div className="text-xl font-bold text-slate-300 tracking-widest">
                ••••••••••
              </div>
            )}
            
            <p className="text-[10px] text-slate-500">
              {currentUser.role === 'Kepala Gudang' || currentUser.role === 'Akuntan' 
                ? 'Terbuka untuk peran finansial' 
                : 'Sensor otomatis (Hak akses dibatasi)'}
            </p>
          </div>
          <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Expiration and Quality Alert Panel */}
      {expiringSoonCount > 0 && (
        <div className="bg-gradient-to-r from-rose-50 to-orange-50/70 border border-red-200/60 rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-100 rounded-lg text-red-600 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-3 flex-1">
              <div>
                <h4 className="font-bold text-xs text-red-950 uppercase tracking-wider">HACCP FEFO Critical Alert!</h4>
                <p className="text-xs text-red-800/90 mt-1">
                  Ditemukan beberapa batch bahan makanan yang mendekati tanggal kedaluwarsa. Berdasarkan aturan mutu pangan HACCP, batch-batch ini <strong>wajib dikeluarkan terlebih dahulu</strong> untuk menjamin keamanan pangan!
                </p>
              </div>

              {/* Batches Table list */}
              <div className="overflow-x-auto rounded-xl border border-red-200 bg-white shadow-xs">
                <table className="w-full text-left text-xs">
                  <thead className="bg-red-50 text-red-900 font-bold border-b border-red-200">
                    <tr>
                      <th className="py-2 px-3">Bahan</th>
                      <th className="py-2 px-3">No Lot</th>
                      <th className="py-2 px-3">Tgl Kadaluwarsa</th>
                      <th className="py-2 px-3">Sisa Stok</th>
                      <th className="py-2 px-3">Hari Tersisa</th>
                      <th className="py-2 px-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-red-100/50">
                    {expiringBatches.map((batch) => {
                      const days = getDaysToExpiry(batch.expiryDate);
                      return (
                        <tr key={batch.id} className="hover:bg-red-50/40 text-slate-700">
                          <td className="py-2 px-3 font-semibold">{batch.itemName}</td>
                          <td className="py-2 px-3 font-mono text-[10px]">{batch.lotNumber}</td>
                          <td className="py-2 px-3 text-slate-500">{batch.expiryDate}</td>
                          <td className="py-2 px-3 text-red-600 font-bold">{batch.quantity} {batch.unit}</td>
                          <td className="py-2 px-3">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${getExpiryHighlight(days)}`}>
                              {days <= 0 ? 'KEDALUWARSA!' : `${days} Hari`}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right">
                            {currentUser.role !== 'Akuntan' ? (
                              <button
                                onClick={() => onSelectAction('pengeluaran')}
                                className="text-[10px] bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-2.5 rounded-lg transition-colors inline-flex items-center gap-1"
                              >
                                Dispense <ArrowRight className="w-3 h-3" />
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400">Read-Only</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid: Active Stock & FEFO Flow Visualizer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Stock Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Inventaris Gudang Real-Time</h3>
              <p className="text-xs text-slate-500 mt-0.5">Daftar stok bahan baku aktif dan status minimum kecukupan gizi.</p>
            </div>
            {currentUser.role !== 'Akuntan' && (
              <button 
                onClick={() => onSelectAction('penerimaan')}
                className="text-xs bg-teal-600 hover:bg-teal-700 text-white font-semibold px-3 py-1.5 rounded-xl transition-all"
              >
                + Bahan Masuk
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 text-[11px] font-bold uppercase tracking-wider bg-slate-50/50">
                  <th className="py-3 px-4">Nama Bahan</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4 text-center">Batas Min</th>
                  <th className="py-3 px-4 text-right">Stok Gudang</th>
                  <th className="py-3 px-4 text-center">Status Mutu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {items.map((item) => {
                  const stock = calculateTotalStock(item.id, batches);
                  const isLow = isLowStock(item, batches);
                  const isSelected = selectedItemId === item.id;

                  return (
                    <tr 
                      key={item.id} 
                      onClick={() => setSelectedItemId(item.id)}
                      className={`hover:bg-slate-50/80 cursor-pointer transition-colors ${isSelected ? 'bg-teal-50/30' : ''}`}
                    >
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        <div className="flex items-center gap-1.5">
                          {item.name}
                          {isLow && (
                            <span className="w-1.5 h-1.5 rounded-full bg-orange-600 animate-ping" title="Sangat Rendah!" />
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium">
                          {item.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center text-slate-500 font-mono">
                        {item.minStock} {item.unit}
                      </td>
                      <td className="py-3 px-4 text-right font-bold font-mono">
                        <span className={isLow ? 'text-orange-600 bg-orange-50 px-2 py-0.5 rounded border border-orange-200' : 'text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-100'}>
                          {stock} {item.unit}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {isLow ? (
                          <span className="text-[10px] font-bold text-orange-600 bg-orange-100/50 py-0.5 px-2 rounded-full">
                            Butuh Reorder
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-teal-600 bg-teal-100/50 py-0.5 px-2 rounded-full">
                            Stok Aman
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Column: Visual FEFO / FIFO Batch Queue */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-teal-600" />
              Antrean Pengeluaran (FEFO)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik bahan baku di sebelah kiri untuk menganalisis lot penjaminan mutu.
            </p>
          </div>

          {selectedItemId && selectedItem ? (
            <div className="space-y-4">
              {/* Header selected item */}
              <div className="bg-teal-50/40 p-3.5 rounded-xl border border-teal-100">
                <span className="text-[9px] font-bold text-teal-700 tracking-wider uppercase bg-teal-100 px-1.5 py-0.5 rounded">
                  {selectedItem.category}
                </span>
                <h4 className="font-bold text-xs text-slate-800 mt-1.5">{selectedItem.name}</h4>
                <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1">
                  <span>Sisa Stok Gudang:</span>
                  <span className="font-bold text-slate-800">
                    {calculateTotalStock(selectedItem.id, batches)} {selectedItem.unit}
                  </span>
                </div>
              </div>

              {/* Visual FEFO Queue list */}
              <div className="space-y-3">
                <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                  Sesuai Urutan Pengeluaran (FEFO/FIFO):
                </div>

                {itemFEFOQueue.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs italic">
                    Tidak ada batch aktif di gudang untuk bahan ini.
                  </div>
                ) : (
                  <div className="space-y-2.5 relative pl-4 before:absolute before:left-1 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    {itemFEFOQueue.map((batch, index) => {
                      const days = getDaysToExpiry(batch.expiryDate);
                      const isFirst = index === 0;

                      return (
                        <div 
                          key={batch.id} 
                          className={`p-3 rounded-xl border relative transition-all ${
                            isFirst 
                              ? 'border-emerald-500 bg-emerald-50/30 ring-2 ring-emerald-500/10' 
                              : 'border-slate-200 bg-slate-50/40'
                          }`}
                        >
                          {/* Left dot connector */}
                          <div className={`absolute -left-5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border ${
                            isFirst ? 'bg-emerald-600 border-white ring-2 ring-emerald-500/20' : 'bg-slate-300 border-white'
                          }`} />

                          {/* Queue Badge tag */}
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-mono text-[10px] text-slate-800">
                              {batch.lotNumber}
                            </span>
                            {isFirst ? (
                              <span className="bg-emerald-600 text-white font-bold text-[8px] tracking-wide uppercase px-1.5 py-0.5 rounded">
                                Ambil Pertama (FEFO)
                              </span>
                            ) : (
                              <span className="bg-slate-200 text-slate-600 font-bold text-[8px] tracking-wide uppercase px-1.5 py-0.5 rounded">
                                Antrean #{index + 1}
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-2 gap-y-1 gap-x-2 text-[10px] mt-1.5 pt-1.5 border-t border-dashed border-slate-200/60 text-slate-500">
                            <div>Exp Date: <span className="font-medium text-slate-700">{batch.expiryDate}</span></div>
                            <div className="text-right">Suhu: <span className="font-medium text-slate-700">{batch.qc.tempCelsius}°C</span></div>
                            <div>Stok Batch: <span className="font-semibold text-teal-700">{batch.quantity} {batch.unit}</span></div>
                            <div className="text-right">
                              <span className={`inline-block px-1 rounded-sm text-[9px] font-medium ${
                                days <= 14 ? 'text-red-700 bg-red-100/50' : 'text-slate-600 bg-slate-100'
                              }`}>
                                {days} hari lagi
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-400">
              <div className="p-3 bg-slate-50 rounded-full text-slate-300 mb-3">
                <Layers className="w-8 h-8" />
              </div>
              <p className="text-xs">Klik pada nama bahan baku di tabel sebelah kiri untuk menganalisis lot dan antrean pengeluarannya.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
