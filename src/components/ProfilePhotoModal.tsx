import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X, Check, RefreshCw, AlertCircle, Sliders } from 'lucide-react';
import { User } from '../types';

interface ProfilePhotoModalProps {
  user: User;
  onClose: () => void;
  onSave: (userId: string, newAvatarUrl: string) => void;
}

export function resizeAndCompressImage(fileOrDataUrl: File | string, maxWidth = 200, maxHeight = 200): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Fit into bounding box
      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // If it's a PNG image, automatically fill with solid white background to convert transparent pixels to white
        const isPng = typeof fileOrDataUrl !== 'string' && (fileOrDataUrl.type === 'image/png' || fileOrDataUrl.name.toLowerCase().endsWith('.png'));
        if (isPng) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85)); // Compressed JPEG
      } else {
        resolve(img.src);
      }
    };
    img.onerror = (err) => reject(err);

    if (typeof fileOrDataUrl === 'string') {
      img.src = fileOrDataUrl;
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          img.src = e.target.result as string;
        }
      };
      reader.readAsDataURL(fileOrDataUrl);
    }
  });
}

export function bakeCroppedImage(
  srcUrl: string,
  scale: number,
  x: number,
  y: number,
  cropLeft: number,
  cropRight: number,
  cropTop: number,
  cropBottom: number,
  bgColor: string = '#ffffff'
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const targetSize = 200;
      canvas.width = targetSize;
      canvas.height = targetSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(srcUrl);
        return;
      }

      // Handle transparent, gradient, or solid background color
      if (bgColor === 'transparent') {
        ctx.clearRect(0, 0, targetSize, targetSize);
      } else if (bgColor.startsWith('linear-gradient')) {
        const gradient = ctx.createLinearGradient(0, 0, targetSize, targetSize);
        if (bgColor.includes('teal-emerald')) {
          gradient.addColorStop(0, '#0d9488'); // teal-600
          gradient.addColorStop(1, '#059669'); // emerald-600
        } else if (bgColor.includes('indigo-purple')) {
          gradient.addColorStop(0, '#4f46e5'); // indigo-600
          gradient.addColorStop(1, '#7c3aed'); // purple-600
        } else if (bgColor.includes('sunset')) {
          gradient.addColorStop(0, '#ea580c'); // orange-600
          gradient.addColorStop(1, '#e11d48'); // rose-600
        } else if (bgColor.includes('ocean')) {
          gradient.addColorStop(0, '#2563eb'); // blue-600
          gradient.addColorStop(1, '#06b6d4'); // cyan-500
        } else {
          gradient.addColorStop(0, '#f1f5f9');
          gradient.addColorStop(1, '#cbd5e1');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, targetSize, targetSize);
      } else {
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, targetSize, targetSize);
      }

      let drawW = targetSize;
      let drawH = targetSize;
      const imgRatio = img.width / img.height;
      if (imgRatio > 1) {
        drawW = targetSize * imgRatio;
      } else {
        drawH = targetSize / imgRatio;
      }

      const centerX = targetSize / 2;
      const centerY = targetSize / 2;

      ctx.save();

      const clipL = (cropLeft / 100) * targetSize;
      const clipR = (cropRight / 100) * targetSize;
      const clipT = (cropTop / 100) * targetSize;
      const clipB = (cropBottom / 100) * targetSize;

      ctx.beginPath();
      ctx.rect(clipL, clipT, targetSize - clipL - clipR, targetSize - clipT - clipB);
      ctx.clip();

      const previewSize = 112; // 112px is w-28 h-28
      const scaleFactor = targetSize / previewSize;
      const tx = x * scaleFactor;
      const ty = y * scaleFactor;

      ctx.translate(centerX + tx, centerY + ty);
      ctx.scale(scale, scale);
      
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

      ctx.restore();

      const format = bgColor === 'transparent' ? 'image/png' : 'image/jpeg';
      const quality = bgColor === 'transparent' ? undefined : 0.85;
      resolve(canvas.toDataURL(format, quality));
    };
    img.onerror = (err) => reject(err);
    img.src = srcUrl;
  });
}

export default function ProfilePhotoModal({ user, onClose, onSave }: ProfilePhotoModalProps) {
  const [activeTab, setActiveTab] = useState<'upload' | 'camera'>('upload');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [x, setX] = useState<number>(0);
  const [y, setY] = useState<number>(0);
  const [cropLeft, setCropLeft] = useState<number>(0);
  const [cropRight, setCropRight] = useState<number>(0);
  const [cropTop, setCropTop] = useState<number>(0);
  const [cropBottom, setCropBottom] = useState<number>(0);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user'); // Toggle front/back camera on phone
  const [isSaving, setIsSaving] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Reset cropping adjustments when previewUrl changes
  useEffect(() => {
    setScale(1);
    setX(0);
    setY(0);
    setCropLeft(0);
    setCropRight(0);
    setCropTop(0);
    setCropBottom(0);
  }, [previewUrl]);

  const startCamera = async () => {
    setCameraError(null);
    setPreviewUrl(null);
    stopCamera();

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
      }
    } catch (err: any) {
      console.error("Camera error:", err);
      setCameraError(
        "Gagal mengakses kamera. Pastikan izin kamera telah diberikan di browser/handphone Anda, atau pilih opsi 'Unggah File' sebagai alternatif."
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const toggleFacingMode = () => {
    const newMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(newMode);
    // Restart camera with new facing mode
    if (isCameraActive) {
      setTimeout(() => {
        startCamera();
      }, 100);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Draw mirrored if using front camera for more natural look
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        
        // Reset transform
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPreviewUrl(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const file = files[0];
      if (file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')) {
        setBgColor('#ffffff');
      }
      try {
        const compressed = await resizeAndCompressImage(file);
        setPreviewUrl(compressed);
      } catch (err) {
        console.error("Image compression error:", err);
      }
    }
  };

  const handleSave = async () => {
    if (!previewUrl) return;
    setIsSaving(true);
    try {
      const croppedResult = await bakeCroppedImage(
        previewUrl,
        scale,
        x,
        y,
        cropLeft,
        cropRight,
        cropTop,
        cropBottom,
        bgColor
      );
      onSave(user.id, croppedResult);
      setIsSaving(false);
      onClose();
    } catch (err) {
      console.error("Save profile picture error:", err);
      setIsSaving(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      const file = files[0];
      if (file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')) {
        setBgColor('#ffffff');
      }
      try {
        const compressed = await resizeAndCompressImage(file);
        setPreviewUrl(compressed);
      } catch (err) {
        console.error("Drop image error:", err);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in" id="profile-photo-modal">
      <div className="bg-white rounded-2xl w-full max-w-md border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-sm font-bold flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-teal-400" />
              Ubah Foto Profil
            </h3>
            <p className="text-[10px] text-slate-400 font-medium">
              Untuk {user.name} ({user.role})
            </p>
          </div>
          <button 
            onClick={() => { stopCamera(); onClose(); }} 
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-slate-100 p-1 border-b border-slate-200 shrink-0">
          <button
            onClick={() => { stopCamera(); setActiveTab('upload'); }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'upload' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Upload className="w-4 h-4" />
            Unggah File (PC / Galeri HP)
          </button>
          <button
            onClick={() => { setActiveTab('camera'); startCamera(); }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'camera' ? 'bg-white text-slate-900 shadow-3xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Camera className="w-4 h-4" />
            Ambil Kamera Live
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 flex-1 overflow-y-auto space-y-4">
          
          {activeTab === 'upload' ? (
            <div className="space-y-4">
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-300 hover:border-teal-500 bg-slate-50 hover:bg-teal-50/20 rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center group"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border shadow-3xs mb-3 group-hover:scale-105 transition-transform text-slate-400 group-hover:text-teal-600">
                  <Upload className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-bold text-slate-700">Tarik & Letakkan atau Klik</h4>
                <p className="text-[10px] text-slate-400 mt-1">
                  Mendukung gambar JPG, PNG, GIF dari laptop/PC atau file galeri handphone Anda. Max 5MB (akan otomatis dikompresi).
                </p>
              </div>
            </div>
          ) : (
            /* Camera tab */
            <div className="space-y-4 flex flex-col items-center">
              {cameraError && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-3 flex items-start gap-2.5 text-xs">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{cameraError}</span>
                </div>
              )}

              {!previewUrl && !cameraError && (
                <div className="relative bg-slate-950 rounded-2xl overflow-hidden aspect-video w-full border border-slate-800 shadow-inner flex items-center justify-center">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                  />
                  {!isCameraActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-900/90 space-y-2">
                      <RefreshCw className="w-6 h-6 animate-spin text-teal-500" />
                      <span className="text-xs font-medium">Menghubungkan kamera...</span>
                    </div>
                  )}

                  {isCameraActive && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
                      <button
                        onClick={capturePhoto}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-1.5 px-4 rounded-full text-xs shadow-md flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        Bidik Foto
                      </button>
                      
                      <button
                        onClick={toggleFacingMode}
                        className="bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-full shadow-md active:scale-95 transition-all cursor-pointer"
                        title="Balik Kamera (Ganti Depan/Belakang)"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Preview selected or captured photo */}
          {previewUrl && (
            <div className="space-y-4 pt-2">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">
                Pratinjau Foto Profil Baru
              </div>
              
              <div className="flex justify-center">
                <div className="relative">
                  <div 
                    className="w-28 h-28 rounded-full border-4 border-teal-500/20 shadow-md relative overflow-hidden flex items-center justify-center transition-all duration-300"
                    style={{
                      ...(bgColor === 'transparent' ? {
                        backgroundImage: 'radial-gradient(#cbd5e1 20%, transparent 20%), radial-gradient(#cbd5e1 20%, transparent 20%)',
                        backgroundPosition: '0 0, 4px 4px',
                        backgroundSize: '8px 8px',
                        backgroundColor: '#f8fafc'
                      } : bgColor.startsWith('linear-gradient') ? {
                        background: bgColor.includes('teal-emerald') ? 'linear-gradient(135deg, #0d9488, #059669)'
                                  : bgColor.includes('indigo-purple') ? 'linear-gradient(135deg, #4f46e5, #7c3aed)'
                                  : bgColor.includes('sunset') ? 'linear-gradient(135deg, #ea580c, #e11d48)'
                                  : bgColor.includes('ocean') ? 'linear-gradient(135deg, #2563eb, #06b6d4)'
                                  : 'linear-gradient(135deg, #f1f5f9, #cbd5e1)'
                      } : {
                        backgroundColor: bgColor
                      })
                    }}
                  >
                    <img
                      src={previewUrl}
                      alt="Pratinjau baru"
                      className="absolute w-full h-full object-cover"
                      style={{
                        transform: `translate(${x}px, ${y}px) scale(${scale})`,
                        clipPath: `inset(${cropTop}% ${cropRight}% ${cropBottom}% ${cropLeft}%)`,
                        transition: 'transform 0.1s ease-out, clip-path 0.1s ease-out'
                      }}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <button
                    onClick={() => setPreviewUrl(null)}
                    className="absolute -top-1 -right-1 bg-rose-600 hover:bg-rose-700 text-white p-1 rounded-full shadow-md hover:scale-105 transition-all cursor-pointer z-10"
                    title="Hapus foto ini"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Background Color Selector */}
              <div className="w-full bg-slate-50 border border-slate-200/60 rounded-xl p-3.5 space-y-3">
                <div className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-teal-600" />
                  Warna Latar Belakang Foto (Logo Atas)
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {[
                    { name: 'Transparan', value: 'transparent', class: 'bg-slate-100 border border-slate-300' },
                    { name: 'Putih', value: '#ffffff', class: 'bg-white border border-slate-300' },
                    { name: 'Hitam', value: '#000000', class: 'bg-black border border-slate-900' },
                    { name: 'Abu-abu', value: '#f1f5f9', class: 'bg-slate-200 border border-slate-300' },
                    { name: 'Warm Amber', value: '#fffbeb', class: 'bg-amber-100 border border-amber-300' },
                    { name: 'Mint Teal', value: '#f0fdfa', class: 'bg-teal-100 border border-teal-300' },
                    { name: 'Sky Blue', value: '#f0f9ff', class: 'bg-sky-100 border border-sky-300' },
                    { name: 'Teal Emerald Gradient', value: 'linear-gradient-teal-emerald', class: 'bg-gradient-to-br from-teal-500 to-emerald-500 border border-teal-600' },
                    { name: 'Indigo Purple Gradient', value: 'linear-gradient-indigo-purple', class: 'bg-gradient-to-br from-indigo-500 to-purple-500 border border-indigo-600' },
                    { name: 'Sunset Gradient', value: 'linear-gradient-sunset', class: 'bg-gradient-to-br from-orange-500 to-rose-500 border border-orange-600' },
                    { name: 'Ocean Blue Gradient', value: 'linear-gradient-ocean', class: 'bg-gradient-to-br from-blue-500 to-cyan-500 border border-blue-600' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setBgColor(opt.value)}
                      title={opt.name}
                      className={`w-7 h-7 rounded-full transition-all flex items-center justify-center relative cursor-pointer active:scale-90 ${opt.class} ${
                        bgColor === opt.value ? 'ring-2 ring-offset-2 ring-teal-500 scale-110 z-10' : 'hover:scale-105'
                      }`}
                    >
                      {bgColor === opt.value && (
                        <div className={`w-1.5 h-1.5 rounded-full ${opt.value === '#ffffff' || opt.value === '#fffbeb' || opt.value === '#f0fdfa' || opt.value === '#f0f9ff' || opt.value === '#f1f5f9' ? 'bg-slate-800' : 'bg-white'}`} />
                      )}
                    </button>
                  ))}

                  {/* Custom Color Picker Button */}
                  <div className="relative flex items-center">
                    <input
                      type="color"
                      value={bgColor.startsWith('#') ? bgColor : '#ffffff'}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="absolute inset-0 opacity-0 w-7 h-7 cursor-pointer"
                      title="Pilih Warna Kustom"
                    />
                    <div 
                      className={`w-7 h-7 rounded-full border border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-600 bg-gradient-to-br from-red-400 via-green-400 to-blue-400 cursor-pointer active:scale-90 ${
                        bgColor.startsWith('#') && !['#ffffff', '#000000', '#f1f5f9', '#fffbeb', '#f0fdfa', '#f0f9ff'].includes(bgColor)
                          ? 'ring-2 ring-offset-2 ring-teal-500 scale-110 z-10'
                          : 'hover:scale-105'
                      }`}
                      style={bgColor.startsWith('#') && !['#ffffff', '#000000', '#f1f5f9', '#fffbeb', '#f0fdfa', '#f0f9ff'].includes(bgColor) ? { backgroundColor: bgColor } : {}}
                    >
                      {bgColor.startsWith('#') && !['#ffffff', '#000000', '#f1f5f9', '#fffbeb', '#f0fdfa', '#f0f9ff'].includes(bgColor) ? '✓' : '+'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Cropping & Position Controls */}
              <div className="w-full bg-slate-50 border border-slate-200/60 rounded-xl p-3.5 space-y-3.5">
                <div className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-teal-600" />
                  Atur Krop & Posisi Foto (Logo Atas)
                </div>

                {/* Zoom / Scale Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-slate-700">
                    <span>Zoom / Perbesaran</span>
                    <span className="font-mono text-teal-600">{scale.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="4.0"
                    step="0.05"
                    value={scale}
                    onChange={(e) => setScale(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                  />
                </div>

                {/* X and Y Shift sliders */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>Geser Kiri/Kanan (X)</span>
                      <span className="font-mono text-teal-600">{x}px</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      step="1"
                      value={x}
                      onChange={(e) => setX(parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold text-slate-700">
                      <span>Geser Atas/Bawah (Y)</span>
                      <span className="font-mono text-teal-600">{y}px</span>
                    </div>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      step="1"
                      value={y}
                      onChange={(e) => setY(parseInt(e.target.value))}
                      className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                    />
                  </div>
                </div>

                {/* Clip-path cropping sliders (Left, Right, Top, Bottom) */}
                <div className="border-t border-slate-200/60 pt-3 space-y-2.5">
                  <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                    Krop Sisi Gambar (%)
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-700">
                        <span>Krop Kiri</span>
                        <span className="font-mono text-teal-600">{cropLeft}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        step="1"
                        value={cropLeft}
                        onChange={(e) => setCropLeft(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-700">
                        <span>Krop Kanan</span>
                        <span className="font-mono text-teal-600">{cropRight}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        step="1"
                        value={cropRight}
                        onChange={(e) => setCropRight(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-700">
                        <span>Krop Atas</span>
                        <span className="font-mono text-teal-600">{cropTop}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        step="1"
                        value={cropTop}
                        onChange={(e) => setCropTop(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-700">
                        <span>Krop Bawah</span>
                        <span className="font-mono text-teal-600">{cropBottom}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="90"
                        step="1"
                        value={cropBottom}
                        onChange={(e) => setCropBottom(parseInt(e.target.value))}
                        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex gap-2 justify-end shrink-0">
          <button
            onClick={() => { stopCamera(); onClose(); }}
            className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            disabled={!previewUrl || isSaving}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all shadow-3xs flex items-center gap-1.5 ${
              previewUrl && !isSaving
                ? 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Check className="w-3.5 h-3.5" />
                Simpan & Pasang Foto
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}
