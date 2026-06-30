import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Item, Batch, Transaction } from '../types';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Request Google Sheets and Drive scopes
const provider = new GoogleAuthProvider();
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive.file');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

// Initialize auth state listener
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Sign in with Google Popup
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Google Sign In.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

// Get current cached access token or return null
export const getAccessToken = (): string | null => {
  return cachedAccessToken;
};

// Sign Out
export const logoutSheets = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

// List user's Google Spreadsheets
export const listSpreadsheets = async (token: string): Promise<Array<{ id: string; name: string; url: string }>> => {
  try {
    const response = await fetch(
      "https://www.googleapis.com/drive/v3/files?q=mimeType='application/vnd.google-apps.spreadsheet' and trashed=false&fields=files(id,name,webViewLink)",
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Failed to list spreadsheets');
    }
    const data = await response.json();
    return (data.files || []).map((file: any) => ({
      id: file.id,
      name: file.name,
      url: file.webViewLink || `https://docs.google.com/spreadsheets/d/${file.id}/edit`,
    }));
  } catch (error) {
    console.error('Error listing spreadsheets:', error);
    throw error;
  }
};

// Create a new spreadsheet
export const createSpreadsheet = async (token: string, title: string): Promise<{ id: string; name: string; url: string }> => {
  try {
    const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: title,
        },
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Failed to create spreadsheet');
    }

    const data = await response.json();
    return {
      id: data.spreadsheetId,
      name: title,
      url: data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    };
  } catch (error) {
    console.error('Error creating spreadsheet:', error);
    throw error;
  }
};

// Ensure spreadsheet has correct sheets: Items, Batches, Transactions
export const ensureSheetsExist = async (token: string, spreadsheetId: string): Promise<void> => {
  try {
    const getResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!getResponse.ok) {
      throw new Error('Failed to get spreadsheet metadata');
    }

    const metadata = await getResponse.json();
    const existingTitles = (metadata.sheets || []).map((s: any) => s.properties.title);

    const requiredSheets = ['Items', 'Batches', 'Transactions'];
    const requestsToCreate: any[] = [];

    for (const sheet of requiredSheets) {
      if (!existingTitles.includes(sheet)) {
        requestsToCreate.push({
          addSheet: {
            properties: {
              title: sheet,
            },
          },
        });
      }
    }

    if (requestsToCreate.length > 0) {
      const updateResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: requestsToCreate,
        }),
      });

      if (!updateResponse.ok) {
        throw new Error('Failed to create missing sheets tabs');
      }
    }
  } catch (error) {
    console.error('Error ensuring sheets exist:', error);
    throw error;
  }
};

// Export app state to Google Sheets
export const exportToSpreadsheet = async (
  token: string,
  spreadsheetId: string,
  items: Item[],
  batches: Batch[],
  transactions: Transaction[]
): Promise<void> => {
  try {
    // 1. Ensure tabs exist
    await ensureSheetsExist(token, spreadsheetId);

    // 2. Clear old data
    const clearResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchClear`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ranges: ['Items!A1:E1000', 'Batches!A1:R1000', 'Transactions!A1:N1000'],
      }),
    });

    if (!clearResponse.ok) {
      throw new Error('Failed to clear old sheet values');
    }

    // 3. Format new values
    const itemsHeaders = ['ID', 'Nama Bahan', 'Kategori', 'Min Stok', 'Satuan'];
    const itemsValues = [
      itemsHeaders,
      ...items.map((item) => [
        item.id,
        item.name,
        item.category,
        item.minStock.toString(),
        item.unit,
      ]),
    ];

    const batchesHeaders = [
      'ID',
      'Item ID',
      'Nama Bahan',
      'Kategori',
      'No Lot',
      'Tgl Kedaluwarsa',
      'Tgl Terima',
      'Kuantitas',
      'Kuantitas Awal',
      'Satuan',
      'Harga',
      'QC Status',
      'Suhu Check',
      'Kemasan OK',
      'Higiene OK',
      'Catatan QC',
      'Penerima',
      'Program',
    ];
    const batchesValues = [
      batchesHeaders,
      ...batches.map((b) => [
        b.id,
        b.itemId,
        b.itemName,
        b.category,
        b.lotNumber,
        b.expiryDate,
        b.receiveDate,
        b.quantity.toString(),
        b.initialQuantity.toString(),
        b.unit,
        b.price.toString(),
        b.qc.status,
        b.qc.tempCelsius?.toString() || '',
        b.qc.packageIntact ? 'TRUE' : 'FALSE',
        b.qc.hygieneClean ? 'TRUE' : 'FALSE',
        b.qc.notes || '',
        b.receiver,
        b.program,
      ]),
    ];

    const txHeaders = [
      'ID',
      'Tipe',
      'Item ID',
      'Nama Bahan',
      'No Lot',
      'Kuantitas',
      'Satuan',
      'Tanggal',
      'PIC',
      'Pemohon',
      'Tanda Tangan',
      'Catatan',
      'Audit HACCP',
      'Program',
    ];
    const txValues = [
      txHeaders,
      ...transactions.map((tx) => [
        tx.id,
        tx.type,
        tx.itemId,
        tx.itemName,
        tx.lotNumber,
        tx.quantity.toString(),
        tx.unit,
        tx.date,
        tx.PIC,
        tx.requester || '',
        tx.signature || '',
        tx.notes || '',
        tx.auditHACCP ? 'TRUE' : 'FALSE',
        tx.program,
      ]),
    ];

    // 4. Send batch update call
    const updateResponse = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          {
            range: 'Items!A1',
            values: itemsValues,
          },
          {
            range: 'Batches!A1',
            values: batchesValues,
          },
          {
            range: 'Transactions!A1',
            values: txValues,
          },
        ],
      }),
    });

    if (!updateResponse.ok) {
      throw new Error('Failed to write values to Google Sheets');
    }
  } catch (error) {
    console.error('Error exporting to spreadsheet:', error);
    throw error;
  }
};

// Import app state from Google Sheets
export const importFromSpreadsheet = async (
  token: string,
  spreadsheetId: string
): Promise<{ items: Item[]; batches: Batch[]; transactions: Transaction[] }> => {
  try {
    const response = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchGet?ranges=Items!A2:E1000&ranges=Batches!A2:R1000&ranges=Transactions!A2:N1000`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Failed to fetch spreadsheet tabs. Make sure the sheets "Items", "Batches", and "Transactions" exist.');
    }

    const data = await response.json();
    const valueRanges = data.valueRanges || [];

    // Parse items
    const itemsRange = valueRanges[0]?.values || [];
    const parsedItems: Item[] = itemsRange.map((row: any) => ({
      id: row[0] || `item-imported-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: row[1] || 'Bahan Tanpa Nama',
      category: row[2] || 'Kategori Umum',
      minStock: Number(row[3]) || 0,
      unit: row[4] || 'unit',
    }));

    // Parse batches
    const batchesRange = valueRanges[1]?.values || [];
    const parsedBatches: Batch[] = batchesRange.map((row: any) => ({
      id: row[0] || `batch-imported-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      itemId: row[1] || '',
      itemName: row[2] || 'Bahan Tanpa Nama',
      category: row[3] || 'Kategori Umum',
      lotNumber: row[4] || 'LOT-UNKNOWN',
      expiryDate: row[5] || new Date().toISOString().split('T')[0],
      receiveDate: row[6] || new Date().toISOString().split('T')[0],
      quantity: Number(row[7]) || 0,
      initialQuantity: Number(row[8]) || Number(row[7]) || 0,
      unit: row[9] || 'unit',
      price: Number(row[10]) || 0,
      qc: {
        status: (row[11] as any) || 'Lolos',
        tempCelsius: row[12] ? Number(row[12]) : undefined,
        packageIntact: row[13] === 'TRUE',
        hygieneClean: row[14] === 'TRUE',
        notes: row[15] || '',
      },
      receiver: row[16] || 'Sistem',
      program: (row[17] as any) || 'SPPGA',
    }));

    // Parse transactions
    const txRange = valueRanges[2]?.values || [];
    const parsedTransactions: Transaction[] = txRange.map((row: any) => ({
      id: row[0] || `tx-imported-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type: (row[1] as any) || 'MASUK',
      itemId: row[2] || '',
      itemName: row[3] || 'Bahan Tanpa Nama',
      lotNumber: row[4] || 'LOT-UNKNOWN',
      quantity: Number(row[5]) || 0,
      unit: row[6] || 'unit',
      date: row[7] || new Date().toISOString().replace('T', ' ').substring(0, 16),
      PIC: row[8] || 'Sistem',
      requester: row[9] || undefined,
      signature: row[10] || undefined,
      notes: row[11] || '',
      auditHACCP: row[12] === 'TRUE',
      program: (row[13] as any) || 'SPPGA',
    }));

    return {
      items: parsedItems,
      batches: parsedBatches,
      transactions: parsedTransactions,
    };
  } catch (error: any) {
    console.error('Error importing from spreadsheet:', error);
    throw error;
  }
};
