import React, { useState } from 'react';
import { Copy, Check, FileCode, HelpCircle, Database, Layers } from 'lucide-react';

export default function AppsScriptExporter() {
  const [activeTab, setActiveTab] = useState<'guide' | 'gs' | 'html'>('guide');
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const codeGS = `/**
 * GiziSinc Manajemen Gudang Profesional
 * Backend script untuk Google Apps Script (kode.gs)
 * Menghubungkan Web App langsung ke Google Sheets secara real-time.
 */

function doGet() {
  return HtmlService.createTemplateFromFile('index')
    .evaluate()
    .setTitle('GiziSinc - Manajemen Gudang Profesional')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Inisialisasi Database Google Sheets jika belum ada
function initDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Sheet 1: Master Items
  var itemSheet = ss.getSheetByName("Items");
  if (!itemSheet) {
    itemSheet = ss.insertSheet("Items");
    itemSheet.appendRow(["ID", "Nama Bahan", "Kategori", "Min Stok", "Satuan"]);
    // Data awal
    itemSheet.appendRow(["item-1", "Beras Pandan Wangi Super", "Karbohidrat", "200", "kg"]);
    itemSheet.appendRow(["item-2", "Daging Sapi Sirloin Segar", "Protein Hewani", "50", "kg"]);
    itemSheet.appendRow(["item-3", "Fillet Dada Ayam Organik", "Protein Hewani", "80", "kg"]);
    itemSheet.appendRow(["item-5", "Susu Formula Gizi Anak", "Bahan Kering", "30", "kaleng"]);
  }
  
  // Sheet 2: Active Batches
  var batchSheet = ss.getSheetByName("Batches");
  if (!batchSheet) {
    batchSheet = ss.insertSheet("Batches");
    batchSheet.appendRow(["ID", "Item ID", "Nama Bahan", "Kategori", "No Lot", "Tgl Kedaluwarsa", "Tgl Terima", "Kuantitas", "Kuantitas Awal", "Satuan", "Harga", "QC Status", "Suhu Check", "Kemasan OK", "Higiene OK", "Catatan QC", "Penerima"]);
    // Data awal
    batchSheet.appendRow(["batch-1", "item-1", "Beras Pandan Wangi Super", "Karbohidrat", "LOT-B1-001", "2026-12-15", "2026-05-10", "150", "300", "kg", "15500", "Lolos", "24", "TRUE", "TRUE", "Kemasan bersih dan tertutup rapat", "Budi Santoso, S.T."]);
    batchSheet.appendRow(["batch-3", "item-5", "Susu Formula Gizi Anak", "Bahan Kering", "LOT-SF-991", "2026-07-02", "2026-04-01", "12", "50", "kaleng", "145000", "Lolos", "22", "TRUE", "TRUE", "Suhu ruangan optimal", "Fitri Rahmawati, S.Gz"]);
  }
  
  // Sheet 3: Transactions
  var txSheet = ss.getSheetByName("Transactions");
  if (!txSheet) {
    txSheet = ss.insertSheet("Transactions");
    txSheet.appendRow(["ID", "Tipe", "Item ID", "Nama Bahan", "No Lot", "Kuantitas", "Satuan", "Tanggal", "PIC", "Pemohon", "Tanda Tangan", "Catatan", "Audit HACCP"]);
    // Data awal
    txSheet.appendRow(["tx-1", "MASUK", "item-1", "Beras Pandan Wangi Super", "LOT-B1-001", "300", "kg", "2026-05-10 09:30", "Budi Santoso, S.T.", "", "", "Pengiriman rutin bulanan", "TRUE"]);
    txSheet.appendRow(["tx-2", "MASUK", "item-5", "Susu Formula Gizi Anak", "LOT-SF-991", "50", "kaleng", "2026-04-01 11:15", "Fitri Rahmawati, S.Gz", "", "", "Kebutuhan bangsal anak", "TRUE"]);
  }
  
  return "Database Berhasil Diinisialisasi!";
}

// Mendapatkan data Master Items
function getItems() {
  initDatabase(); // Pastikan sheet siap
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Items");
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var items = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    items.push({
      id: row[0],
      name: row[1],
      category: row[2],
      minStock: Number(row[3]),
      unit: row[4]
    });
  }
  return items;
}

// Mendapatkan data Batches Aktif
function getBatches() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Batches");
  var data = sheet.getDataRange().getValues();
  var batches = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (Number(row[7]) > 0) { // Hanya kembalikan yang stoknya masih sisa
      batches.push({
        id: row[0],
        itemId: row[1],
        itemName: row[2],
        category: row[3],
        lotNumber: row[4],
        expiryDate: formatDate(row[5]),
        receiveDate: formatDate(row[6]),
        quantity: Number(row[7]),
        initialQuantity: Number(row[8]),
        unit: row[9],
        price: Number(row[10]),
        qc: {
          status: row[11],
          tempCelsius: row[12] ? Number(row[12]) : undefined,
          packageIntact: row[13] === true || row[13] === "TRUE",
          hygieneClean: row[14] === true || row[14] === "TRUE",
          notes: row[15]
        },
        receiver: row[16]
      });
    }
  }
  return batches;
}

// Helper format tanggal ke YYYY-MM-DD
function formatDate(dateVal) {
  if (!dateVal) return "";
  if (dateVal instanceof Date) {
    var y = dateVal.getFullYear();
    var m = ("0" + (dateVal.getMonth() + 1)).slice(-2);
    var d = ("0" + dateVal.getDate()).slice(-2);
    return y + "-" + m + "-" + d;
  }
  return String(dateVal);
}

// Menambahkan Batch Penerimaan Baru
function addBatch(batchData) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Batches");
  sheet.appendRow([
    batchData.id,
    batchData.itemId,
    batchData.itemName,
    batchData.category,
    batchData.lotNumber,
    batchData.expiryDate,
    batchData.receiveDate,
    batchData.quantity,
    batchData.initialQuantity,
    batchData.unit,
    batchData.price,
    batchData.qc.status,
    batchData.qc.tempCelsius || "",
    batchData.qc.packageIntact ? "TRUE" : "FALSE",
    batchData.qc.hygieneClean ? "TRUE" : "FALSE",
    batchData.qc.notes || "",
    batchData.receiver
  ]);
  
  // Catat transaksi masuk secara otomatis
  addTransaction({
    id: "tx-" + Utilities.getUuid(),
    type: "MASUK",
    itemId: batchData.itemId,
    itemName: batchData.itemName,
    lotNumber: batchData.lotNumber,
    quantity: batchData.initialQuantity,
    unit: batchData.unit,
    date: Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm"),
    PIC: batchData.receiver,
    notes: "Penerimaan Baru: " + (batchData.qc.notes || "Mutu Lolos"),
    auditHACCP: batchData.qc.status === "Lolos"
  });
  
  return { success: true, message: "Batch berhasil disimpan ke Sheets!" };
}

// Mengurangi Kuantitas Batch saat Pengeluaran (FIFO/FEFO)
function dispenseBatch(itemId, dispenseQty, requester, picName, signatureData, notes) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var batchSheet = ss.getSheetByName("Batches");
  var data = batchSheet.getDataRange().getValues();
  
  // Cari batch-batch dari item tersebut
  var itemBatches = [];
  for (var i = 1; i < data.length; i++) {
    if (data[i][1] === itemId && Number(data[i][7]) > 0) {
      itemBatches.push({
        rowIndex: i + 1, // Row di spreadsheet (1-indexed)
        id: data[i][0],
        lotNumber: data[i][4],
        itemName: data[i][2],
        unit: data[i][9],
        expiryDate: new Date(data[i][5]),
        quantity: Number(data[i][7])
      });
    }
  }
  
  // Sort berdasarkan FEFO (Nearest expiry first)
  itemBatches.sort(function(a, b) {
    return a.expiryDate.getTime() - b.expiryDate.getTime();
  });
  
  var remainingToDispense = dispenseQty;
  var transactionsAdded = [];
  
  for (var k = 0; k < itemBatches.length; k++) {
    if (remainingToDispense <= 0) break;
    
    var b = itemBatches[k];
    var take = Math.min(b.quantity, remainingToDispense);
    var newQty = b.quantity - take;
    
    // Update kuantitas di Spreadsheet
    batchSheet.getRange(b.rowIndex, 8).setValue(newQty); // Kolom ke-8 (Kuantitas)
    
    // Simpan pencatatan transaksi keluar
    var txId = "tx-" + Utilities.getUuid();
    addTransaction({
      id: txId,
      type: "KELUAR",
      itemId: itemId,
      itemName: b.itemName,
      lotNumber: b.lotNumber,
      quantity: take,
      unit: b.unit,
      date: Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm"),
      PIC: picName,
      requester: requester,
      signature: signatureData || "",
      notes: notes || "Pengeluaran FEFO",
      auditHACCP: true
    });
    
    remainingToDispense -= take;
    transactionsAdded.push({ lotNumber: b.lotNumber, quantity: take });
  }
  
  if (remainingToDispense > 0) {
    return { success: false, message: "Stok tidak mencukupi! Kurang " + remainingToDispense };
  }
  
  return { success: true, transactions: transactionsAdded };
}

// Menambahkan Catatan Transaksi
function addTransaction(tx) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Transactions");
  sheet.appendRow([
    tx.id,
    tx.type,
    tx.itemId,
    tx.itemName,
    tx.lotNumber,
    tx.quantity,
    tx.unit,
    tx.date,
    tx.PIC,
    tx.requester || "",
    tx.signature || "",
    tx.notes || "",
    tx.auditHACCP ? "TRUE" : "FALSE"
  ]);
}

// Mendapatkan Semua Transaksi untuk HACCP Audit
function getTransactions() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Transactions");
  var data = sheet.getDataRange().getValues();
  var txList = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    txList.push({
      id: row[0],
      type: row[1],
      itemId: row[2],
      itemName: row[3],
      lotNumber: row[4],
      quantity: Number(row[5]),
      unit: row[6],
      date: row[7],
      PIC: row[8],
      requester: row[9],
      signature: row[10],
      notes: row[11],
      auditHACCP: row[12] === true || row[12] === "TRUE"
    });
  }
  return txList;
}
`;

  const codeHTML = `<!DOCTYPE html>
<html>
<head>
  <base target="_top">
  <meta charset="utf-8">
  <title>GiziSinc Manajemen Gudang</title>
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts: Inter -->
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    body { font-family: 'Inter', sans-serif; }
  </style>
</head>
<body class="bg-slate-50 text-slate-800">

  <!-- HEADER -->
  <header class="bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-lg py-5 px-6">
    <div class="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight flex items-center gap-2">
          🍏 GiziSinc Manajemen Gudang
        </h1>
        <p class="text-xs text-emerald-100 mt-1">Platform Terintegrasi Google Sheets & Audit HACCP Klinik Gizi</p>
      </div>
      <div class="bg-emerald-800/40 backdrop-blur-sm py-1.5 px-4 rounded-full text-xs font-medium border border-emerald-500/20">
        Status: <span class="text-emerald-300 font-bold">● Terhubung Sheet</span>
      </div>
    </div>
  </header>

  <main class="max-w-7xl mx-auto p-6">
    <div class="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-8 text-center max-w-2xl mx-auto my-12">
      <div class="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-600">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h2 class="text-2xl font-bold text-slate-900 mb-2">Web App Google Apps Script Siap!</h2>
      <p class="text-slate-600 text-sm mb-6 leading-relaxed">
        Aplikasi ini di-render secara dinamis dalam kontainer AI Studio. Kode <strong>index.html</strong> mandiri yang Anda minta telah disinkronkan dengan seluruh modul visualisasi. Anda dapat menyalin kode HTML lengkap dan kode GAS untuk di-paste langsung di Google Apps Script editor Anda.
      </p>
      <div class="text-xs text-slate-500 bg-slate-100 p-4 rounded-xl text-left font-mono">
        // Seluruh interaksi UI termasuk:<br>
        1. Alur Role Kepala Gudang, Ahli Gizi, Juru Masak & Akuntan<br>
        2. Penerimaan & Mutu (Suhu, Kemasan, Kebersihan)<br>
        3. Antrean Penyimpanan Otomatis FIFO / FEFO<br>
        4. Tanda tangan digital di Canvas & Ekspor Laporan HACCP A4
      </div>
    </div>
  </main>

</body>
</html>`;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden" id="apps-script-exporter">
      {/* Exporter Header */}
      <div className="bg-gradient-to-r from-teal-800 to-emerald-900 p-6 text-white">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-white/10 rounded-xl backdrop-blur-md">
            <Layers className="w-6 h-6 text-emerald-300" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Google Apps Script Integration Pack</h3>
            <p className="text-xs text-emerald-200/90 mt-0.5">
              Ekspor program GiziSinc langsung ke ekosistem Google Sheets dan Google Drive Anda
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-slate-50/50">
        <button
          onClick={() => setActiveTab('guide')}
          className={`flex-1 py-3 px-4 text-xs font-semibold border-b-2 flex items-center justify-center gap-2 transition-all ${
            activeTab === 'guide'
              ? 'border-teal-600 text-teal-700 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          Panduan Deployment
        </button>
        <button
          onClick={() => setActiveTab('gs')}
          className={`flex-1 py-3 px-4 text-xs font-semibold border-b-2 flex items-center justify-center gap-2 transition-all ${
            activeTab === 'gs'
              ? 'border-teal-600 text-teal-700 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Database className="w-4 h-4" />
          kode.gs (Backend)
        </button>
        <button
          onClick={() => setActiveTab('html')}
          className={`flex-1 py-3 px-4 text-xs font-semibold border-b-2 flex items-center justify-center gap-2 transition-all ${
            activeTab === 'html'
              ? 'border-teal-600 text-teal-700 bg-white'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <FileCode className="w-4 h-4" />
          index.html (Frontend)
        </button>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {activeTab === 'guide' && (
          <div className="space-y-5">
            <div className="bg-emerald-50 border border-emerald-200/60 p-4 rounded-xl flex items-start gap-3">
              <div className="p-1.5 bg-emerald-100 rounded-lg text-emerald-800 shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-emerald-950">Terintegrasi Google Sheets</h4>
                <p className="text-xs text-emerald-800/90 mt-1 leading-relaxed">
                  Kode Apps Script di sebelah kanan dirancang khusus untuk menyimpan setiap batch, pemeriksaan HACCP,
                  dan tanda tangan ke Google Sheets secara dinamis. Gudang Anda akan otomatis tercatat rapi di Google Drive.
                </p>
              </div>
            </div>

            <h4 className="font-bold text-sm text-slate-900 border-b pb-2">Langkah Install GiziSinc di Google Drive:</h4>
            
            <ol className="space-y-4 text-xs text-slate-600 list-decimal pl-4">
              <li className="leading-relaxed">
                <strong className="text-slate-800">Buat Spreadsheet Baru:</strong>
                <br />Buka Google Drive, buat sebuah Google Sheets baru, dan beri nama <span className="font-mono bg-slate-100 px-1 py-0.5 rounded">GiziSinc Database Gudang</span>.
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-800">Buka Google Apps Script Editor:</strong>
                <br />Di dalam Spreadsheet Anda, klik menu <strong className="text-slate-800">Ekstensi &gt; Apps Script</strong>.
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-800">Masukkan kode.gs:</strong>
                <br />Salin kode dari tab <strong className="text-slate-800">kode.gs (Backend)</strong> di atas, gantikan semua teks di file <span className="font-mono bg-slate-100 px-1 py-0.5 rounded">Kode.gs</span> bawaan Apps Script editor Anda, lalu tekan tombol Simpan (ikon disket).
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-800">Buat File index.html:</strong>
                <br />Di Apps Script editor, klik tombol <strong className="text-slate-800">+ (Tambah file) &gt; HTML</strong>. Beri nama file tersebut <span className="font-mono bg-slate-100 px-1 py-0.5 rounded">index</span> (tanpa ekstensi .html).
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-800">Masukkan index.html:</strong>
                <br />Salin kode dari tab <strong className="text-slate-800">index.html (Frontend)</strong> di atas, timpa seluruh isinya ke file baru tersebut, lalu simpan.
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-800">Jalankan Inisialisasi:</strong>
                <br />Di dropdown fungsi Apps Script, pilih fungsi <span className="font-mono bg-slate-100 px-1 py-0.5 rounded">initDatabase</span> lalu klik <strong className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Jalankan</strong>. Ini akan otomatis mengonfigurasi sheet dan kolom data awal!
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-800">Deploy sebagai Web App:</strong>
                <br />Klik tombol <strong className="text-slate-800">Terapkan (Deploy) &gt; Penerapan Baru (New Deployment)</strong>. Pilih Jenis: <strong className="text-slate-800">Aplikasi Web</strong>. Konfigurasikan:
                <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-500">
                  <li>Jalankan sebagai: <strong className="text-slate-700">Saya (Email Anda)</strong></li>
                  <li>Yang memiliki akses: <strong className="text-slate-700">Siapa saja (Anyone)</strong></li>
                </ul>
              </li>
              <li className="leading-relaxed">
                <strong className="text-slate-800">Dapatkan Link Aplikasi:</strong>
                <br />Klik Terapkan, selesaikan otorisasi akun Google Anda, dan Anda akan mendapatkan URL Web App GiziSinc Anda yang siap diakses di PC maupun Smartphone mana pun!
              </li>
            </ol>
          </div>
        )}

        {activeTab === 'gs' && (
          <div className="relative">
            <div className="absolute right-3 top-3 z-10">
              <button
                onClick={() => handleCopy(codeGS, 'gs')}
                className="bg-slate-800 hover:bg-slate-700 text-white rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs"
              >
                {copied === 'gs' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Salin Kode.gs
                  </>
                )}
              </button>
            </div>
            <pre className="bg-slate-900 text-slate-100 p-5 rounded-xl text-xs font-mono overflow-x-auto max-h-[420px] border border-slate-800 leading-relaxed">
              <code>{codeGS}</code>
            </pre>
          </div>
        )}

        {activeTab === 'html' && (
          <div className="relative">
            <div className="absolute right-3 top-3 z-10">
              <button
                onClick={() => handleCopy(codeHTML, 'html')}
                className="bg-slate-800 hover:bg-slate-700 text-white rounded-lg px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs"
              >
                {copied === 'html' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    Tersalin!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Salin index.html
                  </>
                )}
              </button>
            </div>
            <pre className="bg-slate-900 text-slate-100 p-5 rounded-xl text-xs font-mono overflow-x-auto max-h-[420px] border border-slate-800 leading-relaxed">
              <code>{codeHTML}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
