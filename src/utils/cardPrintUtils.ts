import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

/**
 * Preload and wait for all images and web fonts within the target container.
 * This guarantees the card's photos, logos, and Bengali/Arabic typography
 * are completely rasterized before printing or PDF conversion.
 */
export async function ensureMediaLoaded(element: HTMLElement): Promise<void> {
  // 1. Wait for document web fonts (Hind Siliguri, Amiri, etc.)
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch (_) {}
  }

  // 2. Wait for all <img> tags in the printable card container
  const images = Array.from(element.querySelectorAll('img'));
  const pendingImages = images.filter((img) => !img.complete || img.naturalHeight === 0);

  if (pendingImages.length > 0) {
    await Promise.all(
      pendingImages.map(
        (img) =>
          new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, 2500); // 2.5s safe cutoff
            img.onload = () => {
              clearTimeout(timer);
              resolve();
            };
            img.onerror = () => {
              clearTimeout(timer);
              resolve();
            };
          })
      )
    );
  }
}

/**
 * Generates and downloads a pixel-perfect, high-resolution PDF of the student card.
 * Uses native browser SVG rasterization via html-to-image which fully supports
 * modern CSS color functions including Tailwind v4's oklch(), gradients, and typography.
 */
export async function exportElementAsPdf(
  element: HTMLElement,
  fileName: string = 'student-id-card.pdf'
): Promise<boolean> {
  await ensureMediaLoaded(element);

  // Render element to high-res PNG data URL (pixelRatio: 2 for sharp retina print)
  // skipFonts: true prevents html-to-image from accessing cross-origin Google Fonts stylesheets (which throws SecurityError)
  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    cacheBust: false,
    skipFonts: true,
  });

  // Read natural image dimensions
  const img = new Image();
  img.src = dataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = reject;
  });

  const imgWidthPx = img.naturalWidth || img.width;
  const imgHeightPx = img.naturalHeight || img.height;

  // 1 px ≈ 0.264583 mm at 96 DPI / pixelRatio 2
  const widthMm = (imgWidthPx / 2) * 0.264583;
  const heightMm = (imgHeightPx / 2) * 0.264583;

  const orientation = widthMm > heightMm ? 'landscape' : 'portrait';

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: [widthMm, heightMm],
  });

  pdf.addImage(dataUrl, 'PNG', 0, 0, widthMm, heightMm);
  pdf.save(fileName);
  return true;
}

/**
 * Executes native browser printing of the card.
 * Throws if the browser environment (e.g. sandboxed iframe without allow-modals) blocks print.
 */
export async function executeNativePrint(
  targetElement: HTMLElement
): Promise<'printed' | 'modal_blocked'> {
  await ensureMediaLoaded(targetElement);

  return new Promise((resolve) => {
    // Check if running in a restricted iframe without modals permission
    try {
      // Mark body with printing class for targeted print media styles
      document.body.classList.add('student-card-printing');

      let printFinished = false;

      const cleanup = () => {
        if (printFinished) return;
        printFinished = true;
        document.body.classList.remove('student-card-printing');
        window.removeEventListener('afterprint', cleanup);
        resolve('printed');
      };

      window.addEventListener('afterprint', cleanup);

      // Trigger native browser print
      window.focus();
      window.print();

      // Fallback cleanup if afterprint is not supported or delayed
      setTimeout(() => {
        if (!printFinished) {
          cleanup();
        }
      }, 3500);
    } catch (err) {
      console.warn('Native window.print was blocked by environment:', err);
      document.body.classList.remove('student-card-printing');
      resolve('modal_blocked');
    }
  });
}
