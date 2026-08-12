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
 * Draws procedural Goa tropical beach wave & palm accents
 */
function drawGoaAccents(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  isDark: boolean
) {
  ctx.save();

  // Subtle background tropical wave grid
  const waveGradient = ctx.createLinearGradient(0, 0, W, H);
  waveGradient.addColorStop(0, isDark ? 'rgba(0, 229, 255, 0.08)' : 'rgba(0, 229, 255, 0.05)');
  waveGradient.addColorStop(0.5, isDark ? 'rgba(255, 107, 53, 0.08)' : 'rgba(255, 107, 53, 0.05)');
  waveGradient.addColorStop(1, 'transparent');

  ctx.fillStyle = waveGradient;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.15);
  ctx.bezierCurveTo(W * 0.3, H * 0.05, W * 0.7, H * 0.25, W, H * 0.12);
  ctx.lineTo(W, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  // Corner Palm Leaf / Wave Silhouette
  ctx.fillStyle = isDark ? 'rgba(0, 229, 255, 0.04)' : 'rgba(255, 107, 53, 0.04)';
  ctx.beginPath();
  ctx.arc(W - 20, 20, 280, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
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

  // 1. Background & Base Goa Canvas Style
  if (isDark) {
    const bgGradient = ctx.createLinearGradient(0, 0, W, H);
    bgGradient.addColorStop(0, '#0A0F1D');
    bgGradient.addColorStop(0.6, '#0B132B');
    bgGradient.addColorStop(1, '#050811');
    ctx.fillStyle = bgGradient;
  } else {
    const bgGradient = ctx.createLinearGradient(0, 0, W, H);
    bgGradient.addColorStop(0, '#FFFFFF');
    bgGradient.addColorStop(1, '#F4F7FB');
    ctx.fillStyle = bgGradient;
  }
  ctx.fillRect(0, 0, W, H);

  // Draw tropical aesthetic elements
  drawGoaAccents(ctx, W, H, isDark);

  // Outer framing glow / neon line
  const borderGradient = ctx.createLinearGradient(0, 0, W, H);
  borderGradient.addColorStop(0, '#00E5FF'); // Palm Cyan
  borderGradient.addColorStop(0.5, '#FF6B35'); // Sunset Orange
  borderGradient.addColorStop(1, '#7000FF'); // Neon Violet

  ctx.strokeStyle = isDark ? borderGradient : '#E2E8F0';
  ctx.lineWidth = isDark ? 10 : 8;
  ctx.strokeRect(5, 5, W - 10, H - 10);

  if (format === 'pfp') {
    renderPfpFormat(ctx, W, H, image, transform, metadata, qrCanvas, showOverlay, isDark);
  } else {
    renderIdCardFormat(ctx, W, H, image, transform, metadata, qrCanvas, showOverlay, isDark);
  }

  ctx.restore();
}

/**
 * Renders Format A: PFP Frame (1:1 Ratio) with Goa Tropical Cyber Theme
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
  const cy = H / 2 - 35;
  const radius = 330;

  // Photo Circle Clipping Mask
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  if (image) {
    const imgW = image instanceof HTMLVideoElement ? image.videoWidth || 640 : image.naturalWidth || 640;
    const imgH = image instanceof HTMLVideoElement ? image.videoHeight || 480 : image.naturalHeight || 480;
    const imageAspect = imgW / imgH;

    // True Auto-Crop & Object-Fit Cover Math for circle (2 * radius)
    const targetSize = radius * 2;
    let drawW: number;
    let drawH: number;

    if (imageAspect > 1.0) {
      // Landscape photo: fit height to cover circle, scale width
      drawH = targetSize * transform.zoom;
      drawW = drawH * imageAspect;
    } else {
      // Portrait or square photo: fit width to cover circle, scale height
      drawW = targetSize * transform.zoom;
      drawH = drawW / imageAspect;
    }

    ctx.translate(cx + transform.offsetX, cy + transform.offsetY);
    ctx.filter = getCssFilterString(transform.filter);
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.filter = 'none';
  } else {
    // Placeholder when no image is loaded
    ctx.fillStyle = isDark ? '#131B2E' : '#E2E8F0';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.fillStyle = isDark ? '#00E5FF' : '#0F172A';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NO PHOTO LOADED', cx, cy - 10);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
    ctx.fillText('Upload photo or snap with webcam', cx, cy + 20);
  }
  ctx.restore();

  // Tropical Neon Circular Accent Ring Border
  const ringGradient = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  ringGradient.addColorStop(0, '#00E5FF');
  ringGradient.addColorStop(0.5, '#FF6B35');
  ringGradient.addColorStop(1, '#9D4EDD');

  ctx.strokeStyle = ringGradient;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
  ctx.stroke();

  // Top Header Banner
  if (showOverlay) {
    ctx.fillStyle = isDark ? '#00E5FF' : '#0F172A';
    ctx.font = '900 38px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HACKER HOUSE GOA 2026', cx, 80);

    // Subtle Cyan / Sunset Accent Bar
    const barGrad = ctx.createLinearGradient(cx - 80, 0, cx + 80, 0);
    barGrad.addColorStop(0, '#00E5FF');
    barGrad.addColorStop(1, '#FF6B35');
    ctx.fillStyle = barGrad;
    ctx.fillRect(cx - 80, 100, 160, 4);
  }

  // Bottom Details Box
  const nameText = metadata.name.trim() ? metadata.name.toUpperCase() : 'YOUR NAME';
  ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
  ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(nameText, cx, H - 155);

  const detailText = [metadata.role, metadata.handle].filter(Boolean).join(' • ');
  ctx.fillStyle = isDark ? '#00E5FF' : '#475569';
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText(detailText || 'Builder • @handle', cx, H - 110);

  // Bottom Hashtag Banner
  if (showOverlay) {
    ctx.fillStyle = '#FF6B35';
    ctx.font = '900 26px system-ui, -apple-system, sans-serif';
    ctx.fillText('#FrameInGoa', cx, H - 55);
  }

  // Render Dynamic QR Code on PFP Badge if available
  if (qrCanvas && qrCanvas.width > 0) {
    const qrSize = 110;
    const qrX = W - 150;
    const qrY = H - 190;

    ctx.fillStyle = isDark ? '#090D16' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 12);
    ctx.fill();

    ctx.strokeStyle = '#00E5FF';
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
 * Renders Format B: Builder ID Card (3:4 Ratio) with Goa Tropical Cyber Theme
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
  const headerGrad = ctx.createLinearGradient(0, 0, W, 0);
  if (isDark) {
    headerGrad.addColorStop(0, '#0F172A');
    headerGrad.addColorStop(0.5, '#1E293B');
    headerGrad.addColorStop(1, '#0F172A');
  } else {
    headerGrad.addColorStop(0, '#0F172A');
    headerGrad.addColorStop(1, '#182232');
  }

  ctx.fillStyle = headerGrad;
  ctx.fillRect(0, 0, W, 170);

  // Glowing Neon Top Header Accent Line
  const topNeon = ctx.createLinearGradient(0, 0, W, 0);
  topNeon.addColorStop(0, '#00E5FF');
  topNeon.addColorStop(0.5, '#FF6B35');
  topNeon.addColorStop(1, '#00E5FF');
  ctx.fillStyle = topNeon;
  ctx.fillRect(0, 166, W, 4);

  if (showOverlay) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 42px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText("HACKER HOUSE GOA '26", 80, 95);

    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#00E5FF';
    ctx.fillText('RESIDENCY BUILDER PASS • #FrameInGoa', 80, 132);
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 42px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('RESIDENCY BUILDER PASS', 80, 105);
  }

  // Photo Box
  const boxX = 80;
  const boxY = 230;
  const boxW = 420;
  const boxH = 520;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.clip();

  if (image) {
    const imgW = image instanceof HTMLVideoElement ? image.videoWidth || 640 : image.naturalWidth || 640;
    const imgH = image instanceof HTMLVideoElement ? image.videoHeight || 480 : image.naturalHeight || 480;
    const imageAspect = imgW / imgH;
    const boxAspect = boxW / boxH;

    // True Auto-Crop & Object-Fit Cover Math for rectangle box
    let drawW: number;
    let drawH: number;

    if (imageAspect > boxAspect) {
      // Landscape photo relative to box: match box height, crop horizontal overflow
      drawH = boxH * transform.zoom;
      drawW = drawH * imageAspect;
    } else {
      // Portrait or tall photo relative to box: match box width, crop vertical overflow
      drawW = boxW * transform.zoom;
      drawH = drawW / imageAspect;
    }

    const cx = boxX + boxW / 2;
    const cy = boxY + boxH / 2;

    ctx.translate(cx + transform.offsetX, cy + transform.offsetY);
    ctx.filter = getCssFilterString(transform.filter);
    ctx.drawImage(image, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.filter = 'none';
  } else {
    ctx.fillStyle = isDark ? '#131B2E' : '#F1F5F9';
    ctx.fillRect(boxX, boxY, boxW, boxH);

    ctx.fillStyle = isDark ? '#00E5FF' : '#64748B';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BUILDER PHOTO', boxX + boxW / 2, boxY + boxH / 2 - 10);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = isDark ? '#94A3B8' : '#94A3B8';
    ctx.fillText('Upload image or snapshot', boxX + boxW / 2, boxY + boxH / 2 + 18);
  }
  ctx.restore();

  // Photo border with neon accent
  ctx.strokeStyle = isDark ? '#00E5FF' : '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 16);
  ctx.stroke();

  // Right Side Details Block
  const textX = 540;
  let textY = 280;

  // Name
  ctx.textAlign = 'left';
  ctx.fillStyle = isDark ? '#00E5FF' : '#64748B';
  ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
  ctx.fillText('BUILDER NAME', textX, textY);

  textY += 38;
  ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
  ctx.font = '900 38px system-ui, -apple-system, sans-serif';
  ctx.fillText(metadata.name.trim() || 'Aarav Sharma', textX, textY);

  // Role / Stack
  textY += 60;
  ctx.fillStyle = isDark ? '#FF6B35' : '#64748B';
  ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
  ctx.fillText('ROLE / STACK', textX, textY);

  textY += 36;
  ctx.fillStyle = isDark ? '#E2E8F0' : '#1E293B';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(metadata.role.trim() || 'Rust & Systems Developer', textX, textY);

  // Handle
  textY += 60;
  ctx.fillStyle = isDark ? '#00E5FF' : '#64748B';
  ctx.font = 'bold 15px system-ui, -apple-system, sans-serif';
  ctx.fillText('HANDLE', textX, textY);

  textY += 34;
  ctx.fillStyle = isDark ? '#CBD5E1' : '#475569';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(metadata.handle.trim() || '@aarav_builds', textX, textY);

  // Status Badge
  textY += 70;
  ctx.fillStyle = isDark ? 'rgba(0, 229, 255, 0.12)' : '#F1F5F9';
  ctx.beginPath();
  ctx.roundRect(textX, textY, 250, 44, 10);
  ctx.fill();
  ctx.strokeStyle = isDark ? '#00E5FF' : '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = isDark ? '#00E5FF' : '#0F172A';
  ctx.font = 'bold 16px system-ui, -apple-system, sans-serif';
  ctx.fillText('✓ VERIFIED BUILDER', textX + 18, textY + 28);

  // Divider Line
  ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 810);
  ctx.lineTo(W - 80, 810);
  ctx.stroke();

  // Bottom Section: Event Details & Location
  if (showOverlay) {
    ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    ctx.fillText('HACKER HOUSE GOA 2026', 80, 870);

    ctx.fillStyle = isDark ? '#00E5FF' : '#64748B';
    ctx.font = '500 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('March 2026 • Calangute Beach, Goa, India', 80, 908);
  } else {
    ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.fillText('Verified Identification', 80, 890);
  }

  // Render Dynamic QR Code on ID Card if available
  if (qrCanvas && qrCanvas.width > 0) {
    const qrSize = 135;
    const qrX = W - 80 - qrSize;
    const qrY = 820;

    // QR Background Box
    ctx.fillStyle = isDark ? '#090D16' : '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(qrX - 10, qrY - 10, qrSize + 20, qrSize + 20, 12);
    ctx.fill();

    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = 2;
    ctx.stroke();

    // QR Image
    try {
      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);
    } catch (e) {
      console.warn('QR Canvas draw error:', e);
    }

    // Label under QR
    ctx.fillStyle = isDark ? '#00E5FF' : '#64748B';
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN BUILDER ID', qrX + qrSize / 2, qrY + qrSize + 22);
  }

  // Bottom Hashtag Banner
  if (showOverlay) {
    ctx.fillStyle = isDark ? '#060B14' : '#F8FAFC';
    ctx.fillRect(0, H - 90, W, 90);

    const bannerBorder = ctx.createLinearGradient(0, 0, W, 0);
    bannerBorder.addColorStop(0, '#00E5FF');
    bannerBorder.addColorStop(0.5, '#FF6B35');
    bannerBorder.addColorStop(1, '#00E5FF');
    ctx.fillStyle = bannerBorder;
    ctx.fillRect(0, H - 90, W, 2);

    ctx.fillStyle = '#FF6B35';
    ctx.font = '900 28px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('#FrameInGoa', W / 2, H - 36);
  }
}


