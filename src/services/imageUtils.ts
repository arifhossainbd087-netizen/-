/**
 * Compresses an image file, blob, or base64 data URL client-side to an optimized base64 JPEG
 * ensuring clean storage, instant rendering in printable cards, and no CORS issues.
 */
export async function compressAndResizeImage(
  source: File | Blob | string,
  maxWidth = 600,
  maxHeight = 600,
  quality = 0.8
): Promise<string> {
  // If it's already an external HTTP URL or persistent storage reference, preserve it as is
  if (
    typeof source === 'string' &&
    (source.startsWith('http://') ||
      source.startsWith('https://') ||
      source.startsWith('storageRef:') ||
      source.startsWith('/'))
  ) {
    return source;
  }

  return new Promise((resolve, reject) => {
    // Helper to process an HTMLImageElement once loaded and produce optimized JPEG data URL
    const processImageElement = (img: HTMLImageElement) => {
      try {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width <= 0 || height <= 0) {
          reject(new Error('ছবির মাপ নির্ধারণ করা যায়নি'));
          return;
        }

        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('ক্যানভাস ইনিশিয়ালাইজ করা যায়নি'));
          return;
        }

        // Fill white background for transparent PNGs
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      } catch (err: any) {
        reject(new Error(err?.message || 'ছবি প্রক্রিয়া করা যায়নি'));
      }
    };

    // Case 1: source is already a base64 data URL string
    if (typeof source === 'string') {
      if (source.startsWith('data:')) {
        const img = new Image();
        img.onload = () => processImageElement(img);
        img.onerror = () => reject(new Error('ছবি প্রক্রিয়া করা যায়নি'));
        img.src = source;
        return;
      }
      resolve(source);
      return;
    }

    // Case 2: source is a File or Blob
    if (source.type && !source.type.startsWith('image/')) {
      reject(new Error('দয়া করে শুধুমাত্র ছবি ফাইল নির্বাচন করুন (JPEG, PNG, WebP)'));
      return;
    }

    // Limit source file size (max 15MB source)
    if (source.size > 15 * 1024 * 1024) {
      reject(new Error('ফাইলের আকার ১৫ মেগাবাইটের কম হতে হবে'));
      return;
    }

    // Primary method: URL.createObjectURL (synchronous, direct memory reference, immune to detached FileReader handles)
    let objectUrl: string | null = null;
    if (typeof window !== 'undefined' && window.URL && typeof window.URL.createObjectURL === 'function') {
      try {
        objectUrl = window.URL.createObjectURL(source);
      } catch {
        objectUrl = null;
      }
    }

    if (objectUrl) {
      const img = new Image();
      img.onload = () => {
        try {
          if (objectUrl) window.URL.revokeObjectURL(objectUrl);
        } catch {}
        processImageElement(img);
      };
      img.onerror = () => {
        try {
          if (objectUrl) window.URL.revokeObjectURL(objectUrl);
        } catch {}
        // Fallback to FileReader if objectUrl failed to load
        fallbackWithFileReader();
      };
      img.src = objectUrl;
      return;
    }

    // Secondary fallback: FileReader
    fallbackWithFileReader();

    function fallbackWithFileReader() {
      try {
        const reader = new FileReader();
        reader.onerror = () => {
          const detail = reader.error?.message ? ` (${reader.error.message})` : '';
          reject(new Error(`ছবি লোড করতে সমস্যা হয়েছে${detail}`));
        };
        reader.onload = (e) => {
          const result = e.target?.result as string;
          if (!result) {
            reject(new Error('ছবি রিড করা যায়নি'));
            return;
          }
          const img = new Image();
          img.onload = () => processImageElement(img);
          img.onerror = () => reject(new Error('ছবি প্রক্রিয়া করা যায়নি'));
          img.src = result;
        };
        reader.readAsDataURL(source as Blob);
      } catch (err: any) {
        reject(new Error(err?.message || 'ছবি প্রক্রিয়া করা যায়নি'));
      }
    }
  });
}

/**
 * Utility to enforce a strict timeout on any promise so asynchronous operations never hang indefinitely.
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
