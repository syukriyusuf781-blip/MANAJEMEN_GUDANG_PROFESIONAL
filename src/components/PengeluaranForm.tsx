import React, { useState, useRef, useEffect } from 'react';
import { Item, Batch, User, Transaction } from '../types';
import { calculateTotalStock, getFEFOQueue, getFIFOQueue, formatIndoDate } from '../utils';
import { ShieldAlert, CheckCircle2, ChevronRight, PenTool, Eraser, Calendar, Layers, ClipboardCheck } from 'lucide-react';

interface PengeluaranFormProps {
  items: Item[];
  batches: Batch[];
  currentUser: User;
  onDispense: (
    itemId: string,
    quantity: number,
    requesterName: string,
    picName: string,
    signatureUrl: string,
    notes: string,
    useFIFO: boolean
  ) => void;
  activeProgram: 'SPPGA' | 'SPPGB';
  rolePermissions?: Record<string, { canInputMasuk: boolean, canInputKeluar: boolean, canAuditHACCP: boolean }>;
}

export default function PengeluaranForm({ items, batches, currentUser, onDispense, activeProgram, rolePermissions }: PengeluaranFormProps) {
  const hasOutputPermission = rolePermissions
    ? rolePermissions[currentUser.role]?.canInputKeluar
    : currentUser.role !== 'Akuntan';

  const [selectedItemId, setSelectedItemId] = useState(items[0]?.id || '');
  const [dispenseQty, setDispenseQty] = useState<number>(10);
  const [useFIFO, setUseFIFO] = useState<boolean>(false); // default FEFO (closest expiry first)
  const [requesterName, setRequesterName] = useState('Chef Junaedi');
  const [notes, setNotes] = useState('');
  
  // Signature Drawing State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSigned, setHasSigned] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Selected Item details
  const selectedItem = items.find(i => i.id === selectedItemId);
  const totalAvailableStock = selectedItem ? calculateTotalStock(selectedItem.id, batches) : 0;
  
  // Re-fetch prioritized queue based on strategy (FIFO or FEFO)
  const activeQueue = selectedItemId 
    ? (useFIFO ? getFIFOQueue(selectedItemId, batches) : getFEFOQueue(selectedItemId, batches))
    : [];

  // Calculate simulated lot dispatch preview
  const getDispatchPreview = () => {
    let remaining = dispenseQty;
    const preview: { lotNumber: string; quantityToTake: number; currentQty: number; expiry: string }[] = [];
    
    if (remaining <= 0 || activeQueue.length === 0) return preview;

    for (const b of activeQueue) {
      if (remaining <= 0) break;
      const take = Math.min(b.quantity, remaining);
      preview.push({
        lotNumber: b.lotNumber,
        quantityToTake: take,
        currentQty: b.quantity,
        expiry: b.expiryDate
      });
      remaining -= take;
    }
    return preview;
  };

  const dispatchPreview = getDispatchPreview();
  const isStockSufficient = totalAvailableStock >= dispenseQty && dispenseQty > 0;

  // Signature drawing logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set line parameters
    ctx.strokeStyle = '#0f766e'; // teal-700
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [canvasRef, selectedItemId, currentUser]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    setHasSigned(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSigned(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isStockSufficient || !selectedItem) return;

    // Get signature base64 image URL
    let signatureUrl = '';
    if (canvasRef.current && hasSigned) {
      signatureUrl = canvasRef.current.toDataURL();
    } else {
      // fallback mock signature if not signed (though pad is recommended)
      signatureUrl = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><path d="M 10,25 Q 35,5 60,30 T 90,15" stroke="red" stroke-width="2" fill="none"/></svg>';
    }

    // Call dispense handler
    onDispense(
      selectedItemId,
      dispenseQty,
      requesterName,
      currentUser.name,
      signatureUrl,
      notes || 'Pengeluaran dapur gizi harian haccp',
      useFIFO
    );

    setSuccessMsg(`Stok ${dispenseQty} ${selectedItem.unit} untuk ${selectedItem.name} berhasil dikeluarkan!`);
    
    // Reset form states
    setNotes('');
    setDispenseQty(5);
    clearCanvas();

    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="pengeluaran-form">
      {!hasOutputPermission && (
        <div className="lg:col-span-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold block">Sesi Lihat Saja (Read-Only)</span>
            <span>Sebagai pengguna dengan peran <strong className="text-slate-900 font-extrabold">{currentUser.role}</strong>, Anda dapat melihat daftar persediaan dan draf formulir barang keluar, namun otorisasi pelepasan barang fisik ditolak oleh pengaturan aktif Admin Divisi Anda.</span>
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

      {/* Issuance Form */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">Formulir Penyimpanan & Pengeluaran Bahan</h3>
            <p className="text-xs text-slate-500 mt-0.5 font-medium text-amber-700/90">
              Metode FEFO (First-Expiry-First-Out) wajib diprioritaskan di dalam unit pengolahan makanan untuk meminimalisir risiko kedaluwarsa bahan pangan segar.
            </p>
          </div>
          <div className="self-start sm:self-auto bg-slate-900 text-teal-400 font-mono text-[10px] px-3 py-1.5 rounded-lg border border-slate-800 flex items-center gap-1.5 font-bold uppercase tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
            Workspace: {activeProgram === 'SPPGA' ? 'SPPGA (SPGAA)' : 'SPPGB (SPGGB)'}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Select Ingredient */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Pilih Bahan Makanan</label>
              <select
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-medium focus:outline-teal-600 focus:bg-white transition-all"
                required
              >
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} (Stok: {calculateTotalStock(item.id, batches)} {item.unit})
                  </option>
                ))}
              </select>
            </div>

            {/* Strategy Toggles */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Metode Antrean Gudang</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setUseFIFO(false)}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    !useFIFO 
                      ? 'bg-teal-50 text-teal-700 border-teal-300 ring-2 ring-teal-500/10' 
                      : 'bg-white text-slate-500 border-slate-200'
                  }`}
                >
                  FEFO (Exp Terdekat First)
                </button>
                <button
                  type="button"
                  onClick={() => setUseFIFO(true)}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    useFIFO 
                      ? 'bg-teal-50 text-teal-700 border-teal-300 ring-2 ring-teal-500/10' 
                      : 'bg-white text-slate-500 border-slate-200'
                  }`}
                >
                  FIFO (Kedatangan Lama First)
                </button>
              </div>
            </div>

            {/* Requesting quantity */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Jumlah Yang Dikeluarkan</label>
              <div className="relative">
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={dispenseQty}
                  onChange={(e) => setDispenseQty(Number(e.target.value))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono text-slate-800 focus:outline-teal-600 focus:bg-white transition-all"
                  required
                />
                <span className="absolute right-3 top-2.5 text-[10px] text-slate-400 font-bold uppercase">
                  {selectedItem?.unit || 'kg'}
                </span>
              </div>
              {!isStockSufficient && dispenseQty > 0 && (
                <p className="text-[10px] text-rose-600 font-bold">Stok di gudang tidak mencukupi untuk jumlah ini!</p>
              )}
            </div>

            {/* Requester name selection */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Nama Peminta Bahan</label>
              <select
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 font-medium focus:outline-teal-600 focus:bg-white transition-all"
              >
                <option value="Chef Junaedi">Chef Junaedi (Juru Masak Utama)</option>
                <option value="Fitri Rahmawati, S.Gz">Fitri Rahmawati, S.Gz (Ahli Gizi)</option>
                <option value="Dapur Gizi Klinik">Dapur Gizi Klinik (Grup)</option>
                <option value="Budi Santoso, S.T.">Budi Santoso, S.T. (Kepala Gudang)</option>
              </select>
            </div>

            {/* Notes */}
            <div className="md:col-span-2 space-y-1">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Alasan / Catatan Pengeluaran</label>
              <input
                type="text"
                placeholder="Misal: Menu makan siang pasien rawat inap kelas A, diet rendah sodium..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs focus:outline-teal-600 focus:bg-white transition-all"
                required
              />
            </div>

          </div>

          {/* Interactive Signature Pad Canvas */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/60 space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-[11px] font-bold text-slate-700 tracking-wider uppercase flex items-center gap-1">
                <PenTool className="w-4 h-4 text-teal-600" />
                Tanda Tangan Elektronik Penanggung Jawab / Penerima
              </label>
              <button
                type="button"
                onClick={clearCanvas}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 font-bold border px-2 py-1 rounded-lg bg-white shadow-3xs"
              >
                <Eraser className="w-3.5 h-3.5" /> Bersihkan
              </button>
            </div>

            <div className="relative border-2 border-dashed border-slate-300 bg-white rounded-xl overflow-hidden h-[130px] shadow-inner flex items-center justify-center cursor-crosshair">
              {!hasSigned && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 select-none pointer-events-none text-xs">
                  <PenTool className="w-6 h-6 text-slate-300 mb-1" />
                  <span>Gambar Tanda Tangan Anda di Sini (Mouse / Layar Sentuh)</span>
                </div>
              )}
              <canvas
                ref={canvasRef}
                width={500}
                height={130}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                className="w-full h-full block"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={!isStockSufficient || !hasOutputPermission}
            className={`w-full font-bold py-2.5 rounded-xl transition-all shadow-xs text-xs flex justify-center items-center gap-2 ${
              isStockSufficient && hasOutputPermission
                ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer' 
                : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>
              {!hasOutputPermission
                ? 'Otorisasi & Ambil Bahan (Akses Terbatas)'
                : isStockSufficient
                ? 'Otorisasi & Ambil Bahan Makanan'
                : 'Stok Tidak Cukup'}
            </span>
          </button>
        </form>
      </div>

      {/* Sidebar: Dynamic Lot Allocation Preview */}
      <div className="space-y-6">
        
        {/* Real-time Allocation breakdown widget */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div>
            <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider">Simulasi Alokasi Lot</h4>
            <p className="text-[10px] text-slate-500 mt-0.5">Bagaimana GiziSync membagi jumlah lot yang akan didebit:</p>
          </div>

          {dispatchPreview.length > 0 ? (
            <div className="space-y-3">
              {dispatchPreview.map((preview, index) => (
                <div key={preview.lotNumber} className="flex gap-2 text-xs items-start bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
                  <ChevronRight className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                  <div className="space-y-1 flex-1">
                    <div className="flex justify-between items-center font-bold">
                      <span className="font-mono text-[10px] text-slate-800">{preview.lotNumber}</span>
                      <span className="text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded text-[10px]">- {preview.quantityToTake} {selectedItem?.unit}</span>
                    </div>
                    <div className="grid grid-cols-2 text-[9px] text-slate-400">
                      <div>Sisa batch: {preview.currentQty} {selectedItem?.unit}</div>
                      <div className="text-right">Exp: {preview.expiry}</div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2 border-t border-dashed border-slate-100 flex justify-between text-xs text-slate-500">
                <span>Total Diambil:</span>
                <span className="font-bold text-slate-900">{dispenseQty} {selectedItem?.unit}</span>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs italic">
              Masukkan kuantitas pengeluaran untuk mempratinjau lot.
            </div>
          )}
        </div>

        {/* HACCP Compliance Note */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/60 space-y-3">
          <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4 text-emerald-600" /> Kepatuhan FIFO & FEFO
          </h4>
          <p className="text-xs text-slate-500 leading-relaxed">
            Metode FEFO (First-Expiry-First-Out) wajib diprioritaskan di dalam unit pengolahan makanan untuk meminimalisir risiko kedaluwarsa bahan pangan segar.
          </p>
        </div>

      </div>
    </div>
  );
}
