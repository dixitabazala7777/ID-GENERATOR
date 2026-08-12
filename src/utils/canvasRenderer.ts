import { RenderOptions, ImageTransform, ImageFilterStyle } from '../types';

function getCssFilterString(filter?: ImageFilterStyle): string {
  switch (filter) {
    case 'grayscale':
      return 'grayscale(100%)';
    case 'contrast':
      return 'contrast(130%) brightness(105%)';
    case 'warm':
      return 'sepia(35%) contrast(110%)';
    default:
      return 'none';
  }
}

/**
 * Draws a clean, high-resolution PFP Frame or Builder ID Card onto the HTML5 Canvas.
 */
export async function renderToCanvas(
  canvas: HTMLCanvasElement,
  options: RenderOptions
): Promise<void> {
  const { format, image, transform, metadata, highResScale = 1, qrCanvas, showOverlay = true, theme = 'light' } = options;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isDark = theme === 'dark';

  const baseWidth = 1080;
  const baseHeight = format === 'pfp' ? 1080 : 1440;

  canvas.width = baseWidth * highResScale;
  canvas.height = baseHeight * highResScale;

  // High quality image smoothing
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.save();
  ctx.scale(highResScale, highResScale);

  const W = baseWidth;
  const H = baseHeight;

  // 1. Background & Border
  ctx.fillStyle = isDark ? '#09090B' : '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Outer frame line
  ctx.strokeStyle = isDark ? '#27272A' : '#E4E4E7';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  if (format === 'pfp') {
    renderPfpFormat(ctx, W, H, image, transform, metadata, qrCanvas, showOverlay, isDark);
  } else {
    renderIdCardFormat(ctx, W, H, image, transform, metadata, qrCanvas, showOverlay, isDark);
  }

  ctx.restore();
}

/**
 * Renders Format A: PFP Frame (1:1 Ratio)
 */
function renderPfpFormat(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  image: HTMLImageElement | HTMLVideoElement | null,
  transform: ImageTransform,
  metadata: { name: string; role: string; handle: string },
  qrCanvas?: HTMLCanvasElement | null,
  showOverlay: boolean = true,
  isDark: boolean = false
) {
  const cx = W / 2;
  const cy = H / 2 - 30;
  const radius = 340;

  // Photo Circle Clipping Mask
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (image) {
    const imgW = image instanceof HTMLVideoElement ? image.videoWidth || 640 : image.naturalWidth || 640;
    const imgH = image instanceof HTMLVideoElement ? image.videoHeight || 480 : image.naturalHeight || 480;
    const aspect = imgW / imgH;

    let drawW = radius * 2.2 * transform.zoom;
    let drawH = drawW / aspect;

    ctx.translate(cx + transform.offsetX, cy + transform.offsetY);
    ctx.filter = getCssFilterString(transform.filter);
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.filter = 'none';
  } else {
    // Placeholder when no image is loaded
    ctx.fillStyle = isDark ? '#1E293B' : '#F1F5F9';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NO PHOTO LOADED', cx, cy - 10);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Upload photo or start webcam', cx, cy + 20);
  }
  ctx.restore();

  // Photo Circular Accent Ring Border
  ctx.strokeStyle = isDark ? '#475569' : '#0F172A';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
  ctx.stroke();

  // Top Header Banner
  if (showOverlay) {
    ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
    ctx.font = '800 36px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HACKERGOA 2026', cx, 80);

    ctx.fillStyle = isDark ? '#475569' : '#CBD5E1';
    ctx.fillRect(cx - 60, 100, 120, 3);
  }

  // Bottom Details Box
  const nameText = metadata.name.trim() ? metadata.name.toUpperCase() : 'YOUR NAME';
  ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
  ctx.font = 'bold 42px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(nameText, cx, H - 155);

  const detailText = [metadata.role, metadata.handle].filter(Boolean).join(' • ');
  ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
  ctx.font = '500 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(detailText || 'Builder • @handle', cx, H - 110);

  // Bottom Hashtag
  if (showOverlay) {
    ctx.fillStyle = isDark ? '#94A3B8' : '#334155';
    ctx.font = 'bold 24px system-ui, -apple-system, sans-serif';
    ctx.fillText('#FrameInGoa', cx, H - 55);
  }

  // Render QR Code on PFP Badge if available
  if (qrCanvas && qrCanvas.width > 0) {
    const qrSize = 100;
    const qrX = W - 140;
    const qrY = H - 180;

    ctx.fillStyle = isDark ? '#0F172A' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(qrX - 8, qrY - 8, qrSize + 16, qrSize + 16, 10);
    ctx.fill();
    ctx.strokeStyle = isDark ? '#334155' : '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.stroke();

    try {
      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);
    } catch (e) {
      console.warn('QR Canvas draw error:', e);
    }
  }
}

/**
 * Renders Format B: Builder ID Card (3:4 Ratio)
 */
function renderIdCardFormat(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  image: HTMLImageElement | HTMLVideoElement | null,
  transform: ImageTransform,
  metadata: { name: string; role: string; handle: string },
  qrCanvas?: HTMLCanvasElement | null,
  showOverlay: boolean = true,
  isDark: boolean = false
) {
  // Top Header Banner
  if (showOverlay) {
    ctx.fillStyle = isDark ? '#09090B' : '#18181B';
    ctx.fillRect(0, 0, W, 160);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 42px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText("HACKER HOUSE GOA '26", 80, 95);

    ctx.font = '600 18px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#A1A1AA';
    ctx.fillText('RESIDENCY BUILDER PASS', 80, 130);
  } else {
    ctx.fillStyle = isDark ? '#18181B' : '#FAFAFA';
    ctx.fillRect(0, 0, W, 160);

    ctx.fillStyle = isDark ? '#FAFAFA' : '#18181B';
    ctx.font = '800 42px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('RESIDENCY BUILDER PASS', 80, 100);
  }

  // Photo Box
  const boxX = 80;
  const boxY = 220;
  const boxW = 420;
  const boxH = 520;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.clip();

  if (image) {
    const imgW = image instanceof HTMLVideoElement ? image.videoWidth || 640 : image.naturalWidth || 640;
    const imgH = image instanceof HTMLVideoElement ? image.videoHeight || 480 : image.naturalHeight || 480;
    const aspect = imgW / imgH;

    let drawH = boxH * 1.2 * transform.zoom;
    let drawW = drawH * aspect;

    const cx = boxX + boxW / 2;
    const cy = boxY + boxH / 2;

    ctx.translate(cx + transform.offsetX, cy + transform.offsetY);
    ctx.filter = getCssFilterString(transform.filter);
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = isDark ? '#1E293B' : '#F8FAFC';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PHOTO', boxX + boxW / 2, boxY + boxH / 2 - 10);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('No image selected', boxX + boxW / 2, boxY + boxH / 2 + 18);
  }
  ctx.restore();

  // Photo border
  ctx.strokeStyle = isDark ? '#334155' : '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.stroke();

  // Right Side Details Block
  const textX = 540;
  let textY = 270;

  // Name
  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
  ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
  ctx.fillText('BUILDER NAME', textX, textY);

  textY += 38;
  ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
  ctx.font = '800 36px system-ui, -apple-system, sans-serif';
  ctx.fillText(metadata.name.trim() || 'Aarav Sharma', textX, textY);

  // Role / Stack
  textY += 60;
  ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
  ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
  ctx.fillText('ROLE / STACK', textX, textY);

  textY += 36;
  ctx.fillStyle = isDark ? '#E2E8F0' : '#1E293B';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(metadata.role.trim() || 'Rust & Systems Developer', textX, textY);

  // Handle
  textY += 60;
  ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
  ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
  ctx.fillText('HANDLE', textX, textY);

  textY += 34;
  ctx.fillStyle = isDark ? '#CBD5E1' : '#475569';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(metadata.handle.trim() || '@aarav_builds', textX, textY);

  // Status Badge
  textY += 70;
  ctx.fillStyle = isDark ? '#1E293B' : '#F1F5F9';
  ctx.beginPath();
  ctx.roundRect(textX, textY, 240, 42, 8);
  ctx.fill();
  ctx.strokeStyle = isDark ? '#334155' : '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('✓ VERIFIED BUILDER', textX + 18, textY + 27);

  // Divider Line
  ctx.strokeStyle = isDark ? '#1E293B' : '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 800);
  ctx.lineTo(W - 80, 800);
  ctx.stroke();

  // Bottom Section: Event Details & Hashtag
  if (showOverlay) {
    ctx.fillStyle = isDark ? '#F8FAFC' : '#0F172A';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.fillText('HACKERGOA 2026', 80, 860);

    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
    ctx.font = '500 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('March 2026 • Calangute, Goa, India', 80, 898);
  } else {
    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.fillText('Verified Identification', 80, 880);
  }

  // Render QR Code on ID Card if available
  if (qrCanvas && qrCanvas.width > 0) {
    const qrSize = 130;
    const qrX = W - 80 - qrSize;
    const qrY = 810;

    // QR Background Box
    ctx.fillStyle = isDark ? '#0F172A' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 12);
    ctx.fill();
    ctx.strokeStyle = isDark ? '#334155' : '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.stroke();

    // QR Image
    try {
      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);
    } catch (e) {
      console.warn('QR Canvas draw error:', e);
    }

    // Label under QR
    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN BUILDER ID', qrX + qrSize / 2, qrY + qrSize + 22);
  }

  // Bottom Hashtag Banner
  if (showOverlay) {
    ctx.fillStyle = isDark ? '#020617' : '#F8FAFC';
    ctx.fillRect(0, H - 90, W, 90);
    ctx.strokeStyle = isDark ? '#1E293B' : '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, H - 90, W, 90);

    ctx.fillStyle = isDark ? '#94A3B8' : '#334155';
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('#FrameInGoa', W / 2, H - 36);
  }
}

