import { Item, Batch, Transaction, User } from './types';

export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Budi Santoso, S.T.',
    role: 'Kepala Gudang',
    email: 'budi.gudang@gizisinc.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    instansi: 'GiziSync Pusat',
    status: 'APPROVED',
    expiryDate: '2028-12-31',
    lastLogin: '2026-06-27 12:55:39'
  },
  {
    id: 'user-2',
    name: 'Fitri Rahmawati, S.Gz',
    role: 'Ahli Gizi',
    email: 'fitri.gizi@gizisinc.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    instansi: 'GiziSync Pusat',
    status: 'APPROVED',
    expiryDate: '2028-12-31',
    lastLogin: '2026-06-27 12:37:15'
  },
  {
    id: 'user-3',
    name: 'Hendra Wijaya, A.Md.Ak',
    role: 'Akuntan',
    email: 'hendra.finance@gizisinc.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    instansi: 'GiziSync Pusat',
    status: 'APPROVED',
    expiryDate: '2028-12-31',
    lastLogin: '2026-06-27 12:37:01'
  },
  {
    id: 'user-4',
    name: 'Chef Junaedi',
    role: 'Juru Masak',
    email: 'junaedi.kitchen@gizisinc.com',
    avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=100&auto=format&fit=crop&q=80',
    instansi: 'GiziSync Pusat',
    status: 'APPROVED',
    expiryDate: '2028-12-31',
    lastLogin: '2026-06-27 12:13:33'
  },
  {
    id: 'user-5',
    name: 'Andi Pratama, A.Md.Gz',
    role: 'ASLAP',
    email: 'andi.aslap@gizisinc.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    instansi: 'GiziSync Pusat',
    status: 'APPROVED',
    expiryDate: '2028-12-31',
    lastLogin: '2026-06-27 11:29:58'
  },
  {
    id: 'user-6',
    name: 'Siti Aminah',
    role: 'Tim Persiapan',
    email: 'siti.persiapan@gizisinc.com',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&auto=format&fit=crop&q=80',
    instansi: 'GiziSync Pusat',
    status: 'APPROVED',
    expiryDate: '2028-12-31',
    lastLogin: '2026-06-27 11:25:28'
  },
  {
    id: 'user-7',
    name: 'Rudi Hermawan',
    role: 'Tim Pemorsian',
    email: 'rudi.pemorsian@gizisinc.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
    instansi: 'GiziSync Pusat',
    status: 'APPROVED',
    expiryDate: '2028-12-31',
    lastLogin: '2026-06-27 11:24:16'
  },
  // Screen pending users
  {
    id: 'screen-1',
    name: 'Nining Marlina, S.Gz',
    role: 'Ahli Gizi',
    email: 'nm68402@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    instansi: 'Puskesmas Sehat Selalu',
    status: 'PENDING',
    expiryDate: '',
    lastLogin: '2026-06-27 12:55:39 PM'
  },
  {
    id: 'screen-2',
    name: 'Chitra Putri Dianti',
    role: 'Tim Persiapan',
    email: 'chitraputridianti26@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=100&auto=format&fit=crop&q=80',
    instansi: 'RSUD Gizi Utama',
    status: 'PENDING',
    expiryDate: '',
    lastLogin: '2026-06-27 12:37:15 PM'
  },
  {
    id: 'screen-3',
    name: 'Chitra Dianti',
    role: 'Tim Pemorsian',
    email: 'chitradianti19@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=100&auto=format&fit=crop&q=80',
    instansi: 'RS Sentosa Gizi',
    status: 'PENDING',
    expiryDate: '',
    lastLogin: '2026-06-27 12:37:01 PM'
  },
  {
    id: 'screen-4',
    name: 'Silviana Rahayu, A.Md.Gz',
    role: 'ASLAP',
    email: 'silviana71228@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80',
    instansi: 'Klinik Asih Ibu',
    status: 'PENDING',
    expiryDate: '',
    lastLogin: '2026-06-27 12:13:33 PM'
  },
  {
    id: 'screen-5',
    name: 'Ika Listiana',
    role: 'Tim Persiapan',
    email: 'ikalistiana008@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=100&auto=format&fit=crop&q=80',
    instansi: 'Puskesmas Melati',
    status: 'PENDING',
    expiryDate: '',
    lastLogin: '2026-06-27 11:29:58 AM'
  },
  {
    id: 'screen-6',
    name: 'Riyo Saputra',
    role: 'Juru Masak',
    email: 'riyojunior@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80',
    instansi: 'RS Pratama Gizi',
    status: 'PENDING',
    expiryDate: '',
    lastLogin: '2026-06-27 11:25:28 AM'
  },
  {
    id: 'screen-7',
    name: 'Arlina Zai Priska',
    role: 'Tim Pemorsian',
    email: 'arlinazaipriska@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=80',
    instansi: 'Puskesmas Kenanga',
    status: 'PENDING',
    expiryDate: '',
    lastLogin: '2026-06-27 11:24:16 AM'
  },
  {
    id: 'terminated-1',
    name: 'Andi Wijaya, S.Gz',
    role: 'Ahli Gizi',
    email: 'andi.wijaya@gizisinc.com',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=100&auto=format&fit=crop&q=80',
    instansi: 'Puskesmas Kasih Sayang',
    status: 'BLOCKED',
    expiryDate: '2026-06-25',
    lastLogin: '2026-06-20 09:30:11 AM',
    isContractTerminated: true,
    contractTerminatedAt: '2026-06-25 10:45:00'
  }
];

export const mockItems: Item[] = [
  { id: 'item-1', name: 'Beras Pandan Wangi Super', category: 'Karbohidrat', minStock: 200, unit: 'kg' },
  { id: 'item-2', name: 'Daging Sapi Sirloin Segar', category: 'Protein Hewani', minStock: 50, unit: 'kg' },
  { id: 'item-3', name: 'Fillet Dada Ayam Organik', category: 'Protein Hewani', minStock: 80, unit: 'kg' },
  { id: 'item-4', name: 'Telur Ayam Kampung Negeri', category: 'Protein Hewani', minStock: 100, unit: 'kg' },
  { id: 'item-5', name: 'Susu Formula Gizi Anak', category: 'Bahan Kering', minStock: 30, unit: 'kaleng' },
  { id: 'item-6', name: 'Minyak Goreng Sawit Premium', category: 'Bahan Kering', minStock: 100, unit: 'liter' },
  { id: 'item-7', name: 'Kentang Dieng Kelas A', category: 'Karbohidrat', minStock: 60, unit: 'kg' },
  { id: 'item-8', name: 'Wortel Berastagi Manis', category: 'Sayuran & Buah', minStock: 40, unit: 'kg' },
  { id: 'item-9', name: 'Bayam Merah Segar', category: 'Sayuran & Buah', minStock: 20, unit: 'kg' },
  { id: 'item-10', name: 'Tempe Organik Non-GMO', category: 'Protein Nabati', minStock: 30, unit: 'pax' }
];

export const mockBatches: Batch[] = [
  // Beras Pandan Wangi Batches (FIFO test: Lot A arrived first, Lot B second)
  {
    id: 'batch-1',
    itemId: 'item-1',
    itemName: 'Beras Pandan Wangi Super',
    category: 'Karbohidrat',
    lotNumber: 'LOT-B1-001',
    expiryDate: '2026-12-15',
    receiveDate: '2026-05-10',
    quantity: 150,
    initialQuantity: 300,
    unit: 'kg',
    price: 15500,
    qc: { status: 'Lolos', tempCelsius: 24, packageIntact: true, hygieneClean: true, notes: 'Kemasan bersih dan tertutup rapat' },
    receiver: 'Budi Santoso, S.T.',
    program: 'SPPGA'
  },
  {
    id: 'batch-2',
    itemId: 'item-1',
    itemName: 'Beras Pandan Wangi Super',
    category: 'Karbohidrat',
    lotNumber: 'LOT-B1-002',
    expiryDate: '2027-02-20',
    receiveDate: '2026-06-15',
    quantity: 250,
    initialQuantity: 250,
    unit: 'kg',
    price: 15800,
    qc: { status: 'Lolos', tempCelsius: 23, packageIntact: true, hygieneClean: true, notes: 'Kualitas beras sangat baik' },
    receiver: 'Budi Santoso, S.T.',
    program: 'SPPGB'
  },
  // Susu Formula Gizi Anak (FEFO test: Lot 1 expires very soon, Lot 2 expires later)
  {
    id: 'batch-3',
    itemId: 'item-5',
    itemName: 'Susu Formula Gizi Anak',
    category: 'Bahan Kering',
    lotNumber: 'LOT-SF-991',
    expiryDate: '2026-07-02', // Expires very soon! (6 days from June 26, 2026)
    receiveDate: '2026-04-01',
    quantity: 12,
    initialQuantity: 50,
    unit: 'kaleng',
    price: 145000,
    qc: { status: 'Lolos', tempCelsius: 22, packageIntact: true, hygieneClean: true, notes: 'Suhu ruangan optimal' },
    receiver: 'Fitri Rahmawati, S.Gz',
    program: 'SPPGA'
  },
  {
    id: 'batch-4',
    itemId: 'item-5',
    itemName: 'Susu Formula Gizi Anak',
    category: 'Bahan Kering',
    lotNumber: 'LOT-SF-992',
    expiryDate: '2027-05-30',
    receiveDate: '2026-06-20',
    quantity: 45,
    initialQuantity: 45,
    unit: 'kaleng',
    price: 148000,
    qc: { status: 'Lolos', tempCelsius: 22, packageIntact: true, hygieneClean: true, notes: 'Pengiriman baru' },
    receiver: 'Budi Santoso, S.T.',
    program: 'SPPGB'
  },
  // Daging Sapi Sirloin Segar (Cold storage temperature audit)
  {
    id: 'batch-5',
    itemId: 'item-2',
    itemName: 'Daging Sapi Sirloin Segar',
    category: 'Protein Hewani',
    lotNumber: 'LOT-DS-201',
    expiryDate: '2026-07-10', // Expires soon
    receiveDate: '2026-06-22',
    quantity: 35,
    initialQuantity: 60,
    unit: 'kg',
    price: 125000,
    qc: { status: 'Lolos', tempCelsius: -4, packageIntact: true, hygieneClean: true, notes: 'Cold chain aman, suhu freezer -4°C' },
    receiver: 'Budi Santoso, S.T.',
    program: 'SPPGA'
  },
  {
    id: 'batch-6',
    itemId: 'item-3',
    itemName: 'Fillet Dada Ayam Organik',
    category: 'Protein Hewani',
    lotNumber: 'LOT-DA-302',
    expiryDate: '2026-07-08', // Expires soon
    receiveDate: '2026-06-24',
    quantity: 75,
    initialQuantity: 80,
    unit: 'kg',
    price: 45000,
    qc: { status: 'Lolos', tempCelsius: -2, packageIntact: true, hygieneClean: true, notes: 'Suhu chiller -2°C, lolos uji mikrobiologis' },
    receiver: 'Fitri Rahmawati, S.Gz',
    program: 'SPPGB'
  },
  {
    id: 'batch-7',
    itemId: 'item-8',
    itemName: 'Wortel Berastagi Manis',
    category: 'Sayuran & Buah',
    lotNumber: 'LOT-WT-081',
    expiryDate: '2026-07-05', // Expires soon
    receiveDate: '2026-06-25',
    quantity: 45,
    initialQuantity: 50,
    unit: 'kg',
    price: 12000,
    qc: { status: 'Lolos', tempCelsius: 8, packageIntact: true, hygieneClean: true, notes: 'Sayuran segar bebas ulat' },
    receiver: 'Budi Santoso, S.T.',
    program: 'SPPGA'
  },
  {
    id: 'batch-8',
    itemId: 'item-9',
    itemName: 'Bayam Merah Segar',
    category: 'Sayuran & Buah',
    lotNumber: 'LOT-BM-091',
    expiryDate: '2026-06-29', // Expires very soon
    receiveDate: '2026-06-25',
    quantity: 18,
    initialQuantity: 20,
    unit: 'kg',
    price: 8500,
    qc: { status: 'Lolos', tempCelsius: 9, packageIntact: true, hygieneClean: true, notes: 'Daun segar tanpa layu' },
    receiver: 'Budi Santoso, S.T.',
    program: 'SPPGB'
  }
];

export const mockTransactions: Transaction[] = [
  {
    id: 'tx-1',
    type: 'MASUK',
    itemId: 'item-1',
    itemName: 'Beras Pandan Wangi Super',
    lotNumber: 'LOT-B1-001',
    quantity: 300,
    unit: 'kg',
    date: '2026-05-10 09:30',
    PIC: 'Budi Santoso, S.T.',
    notes: 'Pengiriman rutin bulanan CV Tani Makmur',
    auditHACCP: true,
    program: 'SPPGA'
  },
  {
    id: 'tx-2',
    type: 'MASUK',
    itemId: 'item-5',
    itemName: 'Susu Formula Gizi Anak',
    lotNumber: 'LOT-SF-991',
    quantity: 50,
    unit: 'kaleng',
    date: '2026-04-01 11:15',
    PIC: 'Fitri Rahmawati, S.Gz',
    notes: 'Kebutuhan bangsal anak, lolos uji segel',
    auditHACCP: true,
    program: 'SPPGA'
  },
  {
    id: 'tx-3',
    type: 'KELUAR',
    itemId: 'item-1',
    itemName: 'Beras Pandan Wangi Super',
    lotNumber: 'LOT-B1-001',
    quantity: 150,
    unit: 'kg',
    date: '2026-06-12 07:00',
    PIC: 'Budi Santoso, S.T.',
    requester: 'Chef Junaedi',
    notes: 'Keperluan dapur gizi pasien rawat inap',
    auditHACCP: true,
    signature: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><path d="M 10,20 Q 30,5 50,20 T 90,20" stroke="black" stroke-width="2" fill="none"/></svg>',
    program: 'SPPGA'
  },
  {
    id: 'tx-4',
    type: 'KELUAR',
    itemId: 'item-5',
    itemName: 'Susu Formula Gizi Anak',
    lotNumber: 'LOT-SF-991',
    quantity: 38,
    unit: 'kaleng',
    date: '2026-06-20 14:20',
    PIC: 'Fitri Rahmawati, S.Gz',
    requester: 'Fitri Rahmawati, S.Gz',
    notes: 'Distribusi anak stunting bangsal anggrek',
    auditHACCP: true,
    signature: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="40"><path d="M 10,15 C 30,5 70,30 90,10" stroke="blue" stroke-width="2" fill="none"/></svg>',
    program: 'SPPGA'
  },
  {
    id: 'tx-5',
    type: 'MASUK',
    itemId: 'item-2',
    itemName: 'Daging Sapi Sirloin Segar',
    lotNumber: 'LOT-DS-201',
    quantity: 60,
    unit: 'kg',
    date: '2026-06-22 08:45',
    PIC: 'Budi Santoso, S.T.',
    notes: 'Suhu freezer optimal, kemasan vacuum utuh',
    auditHACCP: true,
    program: 'SPPGA'
  },
  {
    id: 'tx-6',
    type: 'MASUK',
    itemId: 'item-1',
    itemName: 'Beras Pandan Wangi Super',
    lotNumber: 'LOT-B1-002',
    quantity: 250,
    unit: 'kg',
    date: '2026-06-15 10:15',
    PIC: 'Budi Santoso, S.T.',
    notes: 'Penerimaan beras premium',
    auditHACCP: true,
    program: 'SPPGB'
  },
  {
    id: 'tx-7',
    type: 'MASUK',
    itemId: 'item-5',
    itemName: 'Susu Formula Gizi Anak',
    lotNumber: 'LOT-SF-992',
    quantity: 45,
    unit: 'kaleng',
    date: '2026-06-20 15:30',
    PIC: 'Budi Santoso, S.T.',
    notes: 'Stok susu formula baru',
    auditHACCP: true,
    program: 'SPPGB'
  }
];
