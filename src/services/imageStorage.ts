import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { getStorage, ref, uploadString, getDownloadURL, deleteObject } from 'firebase/storage';
import { db } from './firebase';
import { compressAndResizeImage } from './imageUtils';

// In-memory cache for fast synchronous access
const memoryImageCache = new Map<string, string>();

// IndexedDB Helper for persistent offline browser storage
const DB_NAME = 'madrasa_image_cache_v1';
const STORE_NAME = 'images';

function getIndexedDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  });
}

async function getFromIndexedDB(key: string): Promise<string | null> {
  try {
    const idb = await getIndexedDB();
    if (!idb) return null;
    return new Promise((resolve) => {
      const tx = idb.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function saveToIndexedDB(key: string, dataUrl: string): Promise<void> {
  try {
    const idb = await getIndexedDB();
    if (!idb) return;
    const tx = idb.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(dataUrl, key);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Utility to enforce a strict timeout on any promise so operations never hang indefinitely.
 */
export function promiseWithTimeout<T>(
  promise: Promise<T>,
  ms: number,
  errorMsg: string
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(errorMsg));
    }, ms);
    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

/**
 * Uploads an image file or data URL to permanent persistent storage.
 * 1. Tries Firebase Storage first with a strict timeout (1500ms).
 * 2. If Firebase Storage bucket is unavailable (e.g. 404), stores in the dedicated
 *    Firestore collection 'uploadedImages' with a clean storage reference.
 * 3. Immediately caches in-memory and in IndexedDB for instant reload across refreshes.
 *
 * Returns a permanent reference URL or storageRef string.
 */
export async function uploadAndPersistImage(
  fileOrDataUrl: File | Blob | string,
  category: 'muhtamim' | 'assistant' | 'committee' | 'banner' | 'student' | 'general',
  adminEmail: string
): Promise<string> {
  // If it's already an existing web URL or persistent storage reference, preserve it
  if (
    typeof fileOrDataUrl === 'string' &&
    (fileOrDataUrl.startsWith('http://') ||
      fileOrDataUrl.startsWith('https://') ||
      fileOrDataUrl.startsWith('storageRef:') ||
      fileOrDataUrl.startsWith('/src/') ||
      fileOrDataUrl.startsWith('/assets/'))
  ) {
    return fileOrDataUrl;
  }

  // Optimize and compress image dimensions according to category
  let optimizedDataUrl: string;
  const maxDimension = category === 'banner' ? 1200 : 500;
  const quality = category === 'banner' ? 0.80 : 0.82;

  if (typeof fileOrDataUrl !== 'string') {
    optimizedDataUrl = await compressAndResizeImage(
      fileOrDataUrl,
      maxDimension,
      maxDimension,
      quality
    );
  } else if (fileOrDataUrl.startsWith('data:')) {
    // Safe resize / recompress of base64 data URLs
    optimizedDataUrl = await compressAndResizeImage(
      fileOrDataUrl,
      maxDimension,
      maxDimension,
      quality
    );
  } else {
    optimizedDataUrl = fileOrDataUrl;
  }

  const imageId = `img_${category}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  // Cache immediately in memory & IndexedDB
  memoryImageCache.set(imageId, optimizedDataUrl);
  memoryImageCache.set(`storageRef:uploadedImages/${imageId}`, optimizedDataUrl);
  await saveToIndexedDB(imageId, optimizedDataUrl);
  await saveToIndexedDB(`storageRef:uploadedImages/${imageId}`, optimizedDataUrl);

  // Attempt 1: Try Firebase Cloud Storage with strict fail-fast timeout (1500ms)
  try {
    const storage = getStorage();
    const storagePath = `madrasa_images/${category}/${imageId}.jpg`;
    const imageRef = ref(storage, storagePath);
    await promiseWithTimeout(
      uploadString(imageRef, optimizedDataUrl, 'data_url'),
      1500,
      'Firebase Storage upload timed out'
    );
    const downloadUrl = await promiseWithTimeout(
      getDownloadURL(imageRef),
      1500,
      'Firebase Storage getDownloadURL timed out'
    );
    if (downloadUrl) {
      memoryImageCache.set(downloadUrl, optimizedDataUrl);
      return downloadUrl;
    }
  } catch (storageError: any) {
    console.warn(
      'Notice: Firebase Storage bucket unavailable or timed out, persisting to dedicated database collection:',
      storageError?.message || storageError
    );
  }

  // Attempt 2: Save to dedicated Firestore collection 'uploadedImages' with 6000ms timeout
  try {
    const docRef = doc(db, 'uploadedImages', imageId);
    await promiseWithTimeout(
      setDoc(docRef, {
        id: imageId,
        dataUrl: optimizedDataUrl,
        category,
        contentType: 'image/jpeg',
        uploadedBy: adminEmail || 'admin',
        size: optimizedDataUrl.length,
        createdAt: new Date().toISOString()
      }),
      6000,
      'ডাটাবেজ সংযোগে সময় বেশি লাগছে'
    );

    const persistentRef = `storageRef:uploadedImages/${imageId}`;
    memoryImageCache.set(persistentRef, optimizedDataUrl);
    memoryImageCache.set(imageId, optimizedDataUrl);
    await saveToIndexedDB(persistentRef, optimizedDataUrl);
    await saveToIndexedDB(imageId, optimizedDataUrl);
    return persistentRef;
  } catch (dbError: any) {
    console.error('Failed to save to uploadedImages collection:', dbError);
    // If remote write fails, throw so caller knows it wasn't persisted
    throw new Error(
      `ছবি স্থায়ীভাবে ডাটাবেজে সংরক্ষণ করা যায়নি: ${
        dbError?.message || 'অনুমতি বা নেটওয়ার্ক ত্রুটি'
      }`
    );
  }
}

/**
 * Resolves a stored image reference or URL to a displayable image source.
 * Handles:
 * - standard URLs (https://...)
 * - data URLs (data:image/...)
 * - local asset paths (/src/...)
 * - storageRef:uploadedImages/{imageId} references
 */
export async function resolveStoredImageUrl(urlOrRef?: string | null): Promise<string> {
  if (!urlOrRef || !urlOrRef.trim()) return '';

  const clean = urlOrRef.trim();

  // If standard HTTP, data URL or local asset, return immediately
  if (
    clean.startsWith('http://') ||
    clean.startsWith('https://') ||
    clean.startsWith('data:') ||
    clean.startsWith('/')
  ) {
    return clean;
  }

  // Check in-memory cache first
  if (memoryImageCache.has(clean)) {
    return memoryImageCache.get(clean)!;
  }

  // Extract ID from storageRef:uploadedImages/{id} or uploadedImages/{id}
  let imageId = clean;
  if (clean.startsWith('storageRef:uploadedImages/')) {
    imageId = clean.replace('storageRef:uploadedImages/', '');
  } else if (clean.startsWith('uploadedImages/')) {
    imageId = clean.replace('uploadedImages/', '');
  }

  if (memoryImageCache.has(imageId)) {
    return memoryImageCache.get(imageId)!;
  }

  // Check IndexedDB persistent browser cache
  const cachedFromIdb = (await getFromIndexedDB(clean)) || (await getFromIndexedDB(imageId));
  if (cachedFromIdb) {
    memoryImageCache.set(clean, cachedFromIdb);
    memoryImageCache.set(imageId, cachedFromIdb);
    return cachedFromIdb;
  }

  // Fetch from Firestore collection 'uploadedImages' with 4000ms timeout
  try {
    const docRef = doc(db, 'uploadedImages', imageId);
    const snap = await promiseWithTimeout(
      getDoc(docRef),
      4000,
      'Image lookup timed out'
    );
    if (snap.exists()) {
      const data = snap.data();
      const dataUrl = data?.dataUrl || '';
      if (dataUrl) {
        memoryImageCache.set(clean, dataUrl);
        memoryImageCache.set(imageId, dataUrl);
        await saveToIndexedDB(clean, dataUrl);
        await saveToIndexedDB(imageId, dataUrl);
        return dataUrl;
      }
    }
  } catch (err) {
    console.warn(`Could not resolve stored image for ref "${clean}":`, err);
  }

  return clean;
}

/**
 * Synchronous cache lookup helper
 */
export function getCachedImageUrlSync(urlOrRef?: string | null): string {
  if (!urlOrRef) return '';
  const clean = urlOrRef.trim();
  if (
    clean.startsWith('http://') ||
    clean.startsWith('https://') ||
    clean.startsWith('data:') ||
    clean.startsWith('/')
  ) {
    return clean;
  }
  return memoryImageCache.get(clean) || '';
}

/**
 * Safely deletes an associated image from persistent storage (Firebase Storage or uploadedImages collection).
 * Prevents errors if the image doesn't exist or is a static asset.
 */
export async function deleteStoredImage(urlOrRef?: string | null): Promise<void> {
  if (!urlOrRef || !urlOrRef.trim()) return;
  const clean = urlOrRef.trim();

  // If local static asset or data URL, only clean memory and return
  if (clean.startsWith('/src/') || clean.startsWith('/assets/')) return;

  memoryImageCache.delete(clean);

  // If Firestore uploadedImages ref
  if (clean.startsWith('storageRef:uploadedImages/') || clean.startsWith('uploadedImages/')) {
    const imageId = clean.replace('storageRef:uploadedImages/', '').replace('uploadedImages/', '');
    memoryImageCache.delete(imageId);
    try {
      await deleteDoc(doc(db, 'uploadedImages', imageId));
    } catch (e) {
      console.warn('Could not delete image doc from uploadedImages:', e);
    }
    return;
  }

  // If Firebase Cloud Storage URL
  if (clean.includes('firebasestorage.googleapis.com')) {
    try {
      const storage = getStorage();
      const imageRef = ref(storage, clean);
      await deleteObject(imageRef);
    } catch (e) {
      console.warn('Could not delete image from Firebase Storage:', e);
    }
  }
}

