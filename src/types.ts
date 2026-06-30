export type Role = 'Kepala Gudang' | 'Ahli Gizi' | 'Akuntan' | 'Juru Masak' | 'ASLAP' | 'Tim Persiapan' | 'Tim Pemorsian';

export interface RolePermission {
  canInputMasuk: boolean;
  canInputKeluar: boolean;
  canAuditHACCP: boolean;
}

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  avatar: string;
  instansi?: string;
  status?: 'APPROVED' | 'PENDING' | 'BLOCKED';
  expiryDate?: string;
  lastLogin?: string;
  isContractTerminated?: boolean;
  contractTerminatedAt?: string;
}

export interface QCInspection {
  status: 'Lolos' | 'Ditolak' | 'Karantina';
  tempCelsius?: number;
  packageIntact: boolean;
  hygieneClean: boolean;
  notes?: string;
}

export interface Batch {
  id: string;
  itemId: string;
  itemName: string; // denormalized for easier search
  category: string;
  lotNumber: string;
  expiryDate: string; // ISO string YYYY-MM-DD
  receiveDate: string; // ISO string YYYY-MM-DD
  quantity: number; // remaining quantity
  initialQuantity: number; // original quantity
  unit: string;
  price: number; // price per unit
  qc: QCInspection;
  receiver: string; // Role / Name who checked it
  program: 'SPPGA' | 'SPPGB';
}

export interface Item {
  id: string;
  name: string;
  category: string;
  minStock: number;
  unit: string;
  imageUrl?: string;
}

export interface Transaction {
  id: string;
  type: 'MASUK' | 'KELUAR';
  itemId: string;
  itemName: string;
  lotNumber: string;
  quantity: number;
  unit: string;
  date: string; // ISO string YYYY-MM-DD HH:mm
  PIC: string; // Person In Charge (who recorded)
  requester?: string; // Person who requested (if KELUAR)
  signature?: string; // Data URL for sign
  notes?: string;
  auditHACCP: boolean; // meets HACCP standards
  program: 'SPPGA' | 'SPPGB';
}

export interface HACCPLog {
  id: string;
  date: string;
  itemName: string;
  lotNumber: string;
  action: 'Penerimaan' | 'Pengeluaran';
  tempCheck: string;
  packageStatus: 'OK' | 'REJECT';
  expiryCheck: string;
  verifier: string;
  status: 'APPROVED' | 'PENDING' | 'REJECTED';
}
