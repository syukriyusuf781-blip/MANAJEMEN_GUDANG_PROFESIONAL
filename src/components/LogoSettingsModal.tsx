import React, { useState, useRef } from 'react';
import { Upload, X, Check, RefreshCw, Move, Maximize2, Palette, Settings, Square, Circle, Sliders, Eye } from 'lucide-react';
import GiziSyncLogo, { LogoSettings, DEFAULT_LOGO_SETTINGS } from './GiziSyncLogo';
import { resizeAndCompressImage } from './ProfilePhotoModal';

interface LogoSettingsModalProps {
  settings: LogoSettings;
  onClose: () => void;
  onSave: (newSettings: LogoSettings) => void;
}

export default function LogoSettingsModal({ settings, onClose, onSave }: LogoSettingsModalProps) {
  const [currentSettings, setCurrentSettings] = useState<LogoSettings>(() => ({
    width: settings.size,
    height: settings.size,
    cropLeft: 0,
    cropRight: 0,
    cropTop: 0,
    cropBottom: 0,
    ...settings
  }));
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processNewImage = async (file: File) => {
    try {
      // Compress to 400x400 max bounding box for clean resolution and storage efficiency
      const compressed = await resizeAndCompressImage(file, 400, 400);
      
      const img = new Image();
      img.onload = () => {
        const natWidth = img.naturalWidth || 126;
        const natHeight = img.naturalHeight || 126;
        
        // Scale to fit a maximum of 126px box initially while keeping exact aspect ratio
        let initWidth = 126;
        let initHeight = 126;
        const ratio = natWidth / natHeight;
        if (natWidth > natHeight) {
          initHeight = Math.round(126 / ratio);
        } else {
          initWidth = Math.round(126 * ratio);
        }
        
        setCurrentSettings(prev => ({
          ...prev,
          url: compressed,
          width: initWidth,
          height: initHeight,
          size: Math.max(initWidth, initHeight),
          x: 0,
          y: 0,
          scale: 1,
          cropLeft: 0,
          cropRight: 0,
          cropTop: 0,
          cropBottom: 0
        }));
      };
      img.src = compressed;
    } catch (err) {
      console.error("Gagal memproses gambar logo:", err);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      await processNewImage(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      await processNewImage(files[0]);
    }
  };

  const handleResetToDefault = () => {
    if (window.confirm("Apakah Anda yakin ingin mengembalikan logo ke default apple GiziSync?")) {
      setCurrentSettings({ ...DEFAULT_LOGO_SETTINGS });
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      onSave(currentSettings);
      setIsSaving(false);
      onClose();
    }, 400);
  };

  const commonColors = [
    { name: 'Putih', value: '#ffffff' },
    { name: 'Transparan', value: 'transparent' },
    { name: 'Gelap', value: '#1e293b' },
    { name: 'Hijau Gizi', value: '#e6f4ea' },
    { name: 'Biru Sync', value: '#e0f2fe' }
  ];

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="logo-settings-modal">
      <div className="bg-white rounded-3xl w-full max-w-lg border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-500/10 text-teal-400 rounded-xl border border-teal-500/20">
              <Settings className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
            </div>
            <div>
              <h3 className="text-sm font-black flex items-center gap-1.5">
                Pengaturan Logo Kustom GiziSync
              </h3>
              <p className="text-[10px] text-slate-400 font-medium">
                Sesuaikan logo instansi, posisi cropping, perbesaran & tata letak
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* Main Visual Preview Area */}
          <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-5 flex flex-col items-center justify-center space-y-4 shadow-3xs relative">
            <div className="absolute top-3 left-3 flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">
              <Eye className="w-3.5 h-3.5 text-teal-500" />
              Pratinjau Nyata Logo Anda
            </div>

            <div className="flex items-center justify-center p-6 bg-radial from-white to-slate-100 rounded-2xl border border-dashed border-slate-200 shadow-inner w-full min-h-[140px]">
              {/* Only show the Logo component centered without any auxiliary text */}
              <div className="flex items-center justify-center bg-white/80 p-6 rounded-xl border shadow-3xs">
                <GiziSyncLogo settings={currentSettings} />
              </div>
            </div>

            {currentSettings.url && (
              <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                Logo Kustom Aktif (X: {currentSettings.x}px, Y: {currentSettings.y}px, Zoom: {currentSettings.scale.toFixed(2)}x)
              </span>
            )}
          </div>

          {/* Upload Area */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono">
              1. Pilih Gambar dari Laptop/PC Anda
            </label>
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 hover:border-teal-500 bg-slate-50 hover:bg-teal-50/20 rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center group"
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
              <Upload className="w-6 h-6 text-slate-400 group-hover:text-teal-600 group-hover:scale-110 transition-all mb-2" />
              <p className="text-xs font-bold text-slate-700">Tarik Gambar Di Sini atau Klik untuk Telusuri</p>
              <p className="text-[10px] text-slate-400 mt-1">
                Gunakan file PNG transparan atau JPG beresolusi tinggi.
              </p>
            </div>
          </div>

          {/* Controls Settings (Only visible if custom logo uploaded) */}
          {currentSettings.url ? (
            <div className="space-y-4 bg-slate-50/50 border border-slate-100 rounded-2xl p-4.5">
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono flex items-center gap-1.5 border-b pb-2">
                <Sliders className="w-4 h-4 text-slate-600" />
                2. Pengaturan Cropping & Posisi Logo
              </div>

              {/* Grid Posisi */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* X Axis Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1">
                      <Move className="w-3.5 h-3.5 text-slate-400" />
                      Geser Kiri / Kanan (X)
                    </span>
                    <span className="font-mono text-teal-600">{currentSettings.x}px</span>
                  </div>
                  <input
                    type="range"
                    min="-200"
                    max="200"
                    step="1"
                    value={currentSettings.x}
                    onChange={(e) => setCurrentSettings(prev => ({ ...prev, x: parseInt(e.target.value) }))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>← Kiri (-200px)</span>
                    <span>Tengah</span>
                    <span>Kanan (+200px) →</span>
                  </div>
                </div>

                {/* Y Axis Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1">
                      <Move className="w-3.5 h-3.5 text-slate-400 rotate-90" />
                      Geser Atas / Bawah (Y)
                    </span>
                    <span className="font-mono text-teal-600">{currentSettings.y}px</span>
                  </div>
                  <input
                    type="range"
                    min="-200"
                    max="200"
                    step="1"
                    value={currentSettings.y}
                    onChange={(e) => setCurrentSettings(prev => ({ ...prev, y: parseInt(e.target.value) }))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>↑ Atas (-200px)</span>
                    <span>Tengah</span>
                    <span>Bawah (+200px) ↓</span>
                  </div>
                </div>

                {/* Zoom / Scale Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                      Skala Zoom (Ukuran Gambar)
                    </span>
                    <span className="font-mono text-teal-600">{currentSettings.scale.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="6.0"
                    step="0.05"
                    value={currentSettings.scale}
                    onChange={(e) => setCurrentSettings(prev => ({ ...prev, scale: parseFloat(e.target.value) }))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>Kecil (0.2x)</span>
                    <span>Normal (1.0x)</span>
                    <span>Besar (6.0x)</span>
                  </div>
                </div>

                {/* Lebar Box Logo */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                      Lebar Box Logo (Width)
                    </span>
                    <span className="font-mono text-teal-600">{currentSettings.width ?? currentSettings.size}px</span>
                  </div>
                  <input
                    type="range"
                    min="32"
                    max="240"
                    step="1"
                    value={currentSettings.width ?? currentSettings.size}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setCurrentSettings(prev => ({ ...prev, width: val, size: val }));
                    }}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>Sempit (32px)</span>
                    <span>Normal (126px)</span>
                    <span>Lebar (240px)</span>
                  </div>
                </div>

                {/* Tinggi Box Logo */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                      Tinggi Box Logo (Height)
                    </span>
                    <span className="font-mono text-teal-600">{currentSettings.height ?? currentSettings.size}px</span>
                  </div>
                  <input
                    type="range"
                    min="32"
                    max="240"
                    step="1"
                    value={currentSettings.height ?? currentSettings.size}
                    onChange={(e) => setCurrentSettings(prev => ({ ...prev, height: parseInt(e.target.value) }))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400">
                    <span>Rendah (32px)</span>
                    <span>Normal (126px)</span>
                    <span>Tinggi (240px)</span>
                  </div>
                </div>

              </div>

              {/* Asymmetric Cropping Controls (Left, Right, Top, Bottom) */}
              <div className="space-y-3 bg-teal-50/30 border border-teal-100/50 rounded-xl p-3.5 mt-2">
                <div className="text-[10px] font-extrabold text-teal-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  Krop Gambar dari Sisi (Left, Right, Top, Bottom)
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {/* Crop Left */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>Krop Sisi Kiri</span>
                      <span className="font-mono text-teal-600">{currentSettings.cropLeft ?? 0}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      step="1"
                      value={currentSettings.cropLeft ?? 0}
                      onChange={(e) => setCurrentSettings(prev => ({ ...prev, cropLeft: parseInt(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>

                  {/* Crop Right */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>Krop Sisi Kanan</span>
                      <span className="font-mono text-teal-600">{currentSettings.cropRight ?? 0}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      step="1"
                      value={currentSettings.cropRight ?? 0}
                      onChange={(e) => setCurrentSettings(prev => ({ ...prev, cropRight: parseInt(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>

                  {/* Crop Top */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>Krop Sisi Atas</span>
                      <span className="font-mono text-teal-600">{currentSettings.cropTop ?? 0}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      step="1"
                      value={currentSettings.cropTop ?? 0}
                      onChange={(e) => setCurrentSettings(prev => ({ ...prev, cropTop: parseInt(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>

                  {/* Crop Bottom */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>Krop Sisi Bawah</span>
                      <span className="font-mono text-teal-600">{currentSettings.cropBottom ?? 0}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="90"
                      step="1"
                      value={currentSettings.cropBottom ?? 0}
                      onChange={(e) => setCurrentSettings(prev => ({ ...prev, cropBottom: parseInt(e.target.value) }))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>
                </div>
              </div>

              {/* Bingkai & Latar Belakang */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                
                {/* Bingkai Shape */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider font-mono">
                    Bentuk Potongan (Shape Crop)
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentSettings(prev => ({ ...prev, shape: 'rounded' }))}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        currentSettings.shape === 'rounded'
                          ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-3xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Square className="w-3.5 h-3.5 rounded-xs" />
                      Rounded-XL
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentSettings(prev => ({ ...prev, shape: 'circle' }))}
                      className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        currentSettings.shape === 'circle'
                          ? 'bg-teal-50 border-teal-500 text-teal-700 shadow-3xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Circle className="w-3.5 h-3.5" />
                      Lingkaran
                    </button>
                  </div>
                </div>

                {/* Warna Latar Belakang Box */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider font-mono flex items-center gap-1">
                    <Palette className="w-3.5 h-3.5 text-slate-500" />
                    Warna Latar Box Logo
                  </label>
                  <div className="flex gap-1.5 flex-wrap">
                    {commonColors.map((color) => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setCurrentSettings(prev => ({ ...prev, bgColor: color.value }))}
                        className={`w-6 h-6 rounded-full border shadow-3xs transition-transform cursor-pointer hover:scale-110 ${
                          currentSettings.bgColor === color.value ? 'ring-2 ring-teal-500 ring-offset-1 scale-105' : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: color.value === 'transparent' ? '#f1f5f9' : color.value }}
                        title={color.name}
                      >
                        {color.value === 'transparent' && <span className="text-[8px] font-mono font-black text-slate-400">T</span>}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-emerald-50/50 rounded-2xl p-4.5 border border-emerald-100 flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-slate-800">Menampilkan Logo Apple GiziSync Default</h4>
                <p className="text-slate-500 mt-1">
                  Logo default premium beresolusi tinggi GiziSync saat ini aktif. Anda dapat mengunggah file gambar logo kustom instansi Anda sendiri dari laptop untuk menggantikannya.
                </p>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-5 py-4 flex justify-between shrink-0">
          <button
            onClick={handleResetToDefault}
            className="px-3.5 py-2 text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-all flex items-center gap-1 cursor-pointer border border-transparent hover:border-rose-200"
            title="Hapus logo kustom dan kembalikan ke default apple"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset ke Default GiziSync
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Batal
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 text-xs font-black rounded-xl bg-teal-600 hover:bg-teal-700 text-white transition-all shadow-3xs flex items-center gap-1.5 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Simpan Logo & Terapkan
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
