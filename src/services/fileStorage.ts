import type { UploadedFileMeta } from '@/types/profile';

/**
 * Browser-local binary storage backed by IndexedDB.
 * Large PDF/image uploads are kept here rather than in localStorage so we don't
 * exhaust the ~5 MB string quota. When the Spring Boot backend is integrated,
 * replace these calls with multipart/form-data upload and download endpoints.
 */

const DB_NAME = 'placeiq_student_files_v1';
const STORE_NAME = 'files';
const DB_VERSION = 1;

interface StoredFileRecord {
  id: string;
  blob: Blob;
  meta: UploadedFileMeta;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open file storage.'));
  });
}

export const FILE_LIMITS = {
  RESUME_MAX_BYTES: 5 * 1024 * 1024, // 5 MB
  CERTIFICATE_MAX_BYTES: 5 * 1024 * 1024, // 5 MB
  AVATAR_MAX_BYTES: 2 * 1024 * 1024, // 2 MB
} as const;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validatePdfFile(file: File, maxBytes = FILE_LIMITS.RESUME_MAX_BYTES): string | null {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    return 'Only PDF files (.pdf) are supported.';
  }
  if (file.size === 0) {
    return 'The selected PDF file is empty.';
  }
  if (file.size > maxBytes) {
    return `File size exceeds the ${formatFileSize(maxBytes)} limit.`;
  }
  return null;
}

export function validateCertificateFile(file: File): string | null {
  const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
  const lower = file.name.toLowerCase();
  const hasAllowedExt =
    lower.endsWith('.pdf') || lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.webp');

  if (!allowedTypes.includes(file.type) && !hasAllowedExt) {
    return 'Upload a PDF, PNG, JPG, or WebP certificate file.';
  }
  if (file.size === 0) {
    return 'The selected file is empty.';
  }
  if (file.size > FILE_LIMITS.CERTIFICATE_MAX_BYTES) {
    return `Certificate size must be ${formatFileSize(FILE_LIMITS.CERTIFICATE_MAX_BYTES)} or smaller.`;
  }
  return null;
}

export async function saveBinaryFile(file: File, existingId?: string): Promise<UploadedFileMeta> {
  const db = await openDatabase();
  const fileId = existingId ?? `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const meta: UploadedFileMeta = {
    fileId,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'application/octet-stream'),
    uploadedAt: new Date().toISOString(),
  };

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({ id: fileId, blob: file, meta } satisfies StoredFileRecord);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not save file to browser storage.'));
  });

  db.close();
  return meta;
}

export async function getBinaryFile(fileId: string): Promise<Blob | null> {
  const db = await openDatabase();
  const record = await new Promise<StoredFileRecord | undefined>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(fileId);
    req.onsuccess = () => resolve(req.result as StoredFileRecord | undefined);
    req.onerror = () => reject(req.error ?? new Error('Could not read file from browser storage.'));
  });
  db.close();
  return record?.blob ?? null;
}

export async function deleteBinaryFile(fileId: string): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(fileId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Could not remove file from browser storage.'));
  });
  db.close();
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * Compresses an uploaded profile image onto a 256x256 JPEG data URL so it
 * stays lightweight enough for profile persistence without bloating localStorage.
 */
export function processProfileImage(file: File): Promise<string> {
  const allowed = ['image/png', 'image/jpeg', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return Promise.reject(new Error('Profile picture must be a PNG, JPG, or WebP image.'));
  }
  if (file.size > FILE_LIMITS.AVATAR_MAX_BYTES) {
    return Promise.reject(new Error(`Profile picture must be under ${formatFileSize(FILE_LIMITS.AVATAR_MAX_BYTES)}.`));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const scale = Math.max(size / img.width, size / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        const offsetX = (size - drawW) / 2;
        const offsetY = (size - drawH) / 2;
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
