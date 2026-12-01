import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';

export const MM_PER_INCH = 25.4;
export const PDF_POINTS_PER_MM = 72 / MM_PER_INCH;
export type VectorColor = { r: number; g: number; b: number };
export interface VectorLine { type: 'line'; x1: number; y1: number; x2: number; y2: number; stroke: VectorColor; widthMm: number; dash?: number[]; previewOnly?: boolean }
export interface VectorRect { type: 'rect'; x: number; y: number; width: number; height: number; stroke?: VectorColor; fill?: VectorColor; widthMm?: number; rotation?: number; dash?: number[]; previewOnly?: boolean }
export interface VectorCircle { type: 'circle'; cx: number; cy: number; radius: number; stroke?: VectorColor; fill?: VectorColor; widthMm?: number; dash?: number[]; previewOnly?: boolean }
export interface VectorArc { type: 'arc'; cx: number; cy: number; radius: number; startAngle: number; endAngle: number; stroke: VectorColor; widthMm: number; previewOnly?: boolean }
export interface VectorPath { type: 'path'; d: string; stroke?: VectorColor; fill?: VectorColor; widthMm?: number; dash?: number[]; previewOnly?: boolean }
export interface VectorText { type: 'text'; x: number; y: number; text: string; sizeMm: number; color: VectorColor; align?: 'left' | 'center' | 'right'; rotation?: number; font?: 'Helvetica' | 'Helvetica-Bold'; previewOnly?: boolean }
export type VectorItem = VectorLine | VectorRect | VectorCircle | VectorArc | VectorPath | VectorText;
export interface PrintablePage { widthMm: number; heightMm: number; orientation: 'portrait' | 'landscape'; marginsMm: number; items: VectorItem[] }
export interface PrintableDocument { title: string; pages: PrintablePage[] }
export const PDF_WATERMARK_ALLOWLIST: ReadonlySet<string> = new Set([
  'printable-ruler',
  'printable-ring-sizer',
  'printable-protractor'
]);
const PDF_WATERMARK_TEXT = 'sizevera.com';
export function mmToPdfPoints(mm: number): number { return mm * PDF_POINTS_PER_MM; }
export function hexToRgb(hex: string): VectorColor { const value = hex.replace('#', ''); const n = parseInt(value.length === 3 ? value.split('').map(c => c + c).join('') : value, 16); return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 }; }

function drawPdfWatermark(
  page: ReturnType<PDFDocument['addPage']>,
  widthMm: number,
  heightMm: number,
  font: Awaited<ReturnType<PDFDocument['embedFont']>>
): void {
  const size = 16;
  const angleDegrees = 35;
  const angleRadians = angleDegrees * Math.PI / 180;
  const width = font.widthOfTextAtSize(PDF_WATERMARK_TEXT, size);
  const height = font.heightAtSize(size);
  const centerX = mmToPdfPoints(widthMm) / 2;
  const centerY = mmToPdfPoints(heightMm) / 2;
  const offsetX = width / 2 * Math.cos(angleRadians) - height / 2 * Math.sin(angleRadians);
  const offsetY = width / 2 * Math.sin(angleRadians) + height / 2 * Math.cos(angleRadians);

  page.drawText(PDF_WATERMARK_TEXT, {
    x: centerX - offsetX,
    y: centerY - offsetY,
    size,
    font,
    color: rgb(0.78, 0.78, 0.78),
    opacity: 0.05,
    rotate: degrees(angleDegrees)
  });
}

export async function generateVectorPdf(doc: PrintableDocument, pdfType?: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create(); pdf.setTitle(doc.title); pdf.setCreator('SizeVera'); pdf.setProducer('SizeVera Vector Print Engine');
  const regular = await pdf.embedFont(StandardFonts.Helvetica); const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  for (const spec of doc.pages) {
    const w = spec.widthMm;
    const h = spec.heightMm;
    const page = pdf.addPage([mmToPdfPoints(w), mmToPdfPoints(h)]);
    if (pdfType && PDF_WATERMARK_ALLOWLIST.has(pdfType)) {
      drawPdfWatermark(page, w, h, regular);
    }
    for (const item of spec.items) {
      if (item.previewOnly) continue;
      if (item.type === 'line') page.drawLine({ start: { x: mmToPdfPoints(item.x1), y: mmToPdfPoints(h - item.y1) }, end: { x: mmToPdfPoints(item.x2), y: mmToPdfPoints(h - item.y2) }, thickness: mmToPdfPoints(item.widthMm), color: rgb(item.stroke.r, item.stroke.g, item.stroke.b), dashArray: item.dash?.map(mmToPdfPoints), dashPhase: 0 });
      else if (item.type === 'rect') page.drawRectangle({ x: mmToPdfPoints(item.x), y: mmToPdfPoints(h - item.y - item.height), width: mmToPdfPoints(item.width), height: mmToPdfPoints(item.height), borderWidth: mmToPdfPoints(item.widthMm || 0), borderColor: item.stroke ? rgb(item.stroke.r, item.stroke.g, item.stroke.b) : undefined, color: item.fill ? rgb(item.fill.r, item.fill.g, item.fill.b) : undefined, borderDashArray: item.dash?.map(mmToPdfPoints), rotate: degrees(-(item.rotation || 0)) });
      else if (item.type === 'circle') page.drawEllipse({ x: mmToPdfPoints(item.cx), y: mmToPdfPoints(h - item.cy), xScale: mmToPdfPoints(item.radius), yScale: mmToPdfPoints(item.radius), borderWidth: mmToPdfPoints(item.widthMm || 0), borderColor: item.stroke ? rgb(item.stroke.r, item.stroke.g, item.stroke.b) : undefined, color: item.fill ? rgb(item.fill.r, item.fill.g, item.fill.b) : undefined, borderDashArray: item.dash?.map(mmToPdfPoints) });
      else if (item.type === 'arc') {
        const commands: string[] = []; const steps = Math.max(8, Math.ceil(Math.abs(item.endAngle - item.startAngle) / 2));
        for (let i = 0; i <= steps; i++) { const deg = item.startAngle + (item.endAngle - item.startAngle) * i / steps; const rad = deg * Math.PI / 180; const x = item.cx + item.radius * Math.cos(rad); const y = item.cy - item.radius * Math.sin(rad); commands.push(`${i ? 'L' : 'M'} ${mmToPdfPoints(x).toFixed(3)} ${mmToPdfPoints(y).toFixed(3)}`); }
        page.drawSvgPath(commands.join(' '), { x: 0, y: mmToPdfPoints(h), borderWidth: mmToPdfPoints(item.widthMm), borderColor: rgb(item.stroke.r, item.stroke.g, item.stroke.b) });
      } else if (item.type === 'path') {
        const d = item.d.replace(/,/g, ' ').replace(/([MLCZmlcz])/g, ' $1 ').replace(/\s+/g, ' ').trim();
        const parts = d.split(/\s+/);
        const converted: string[] = [];
        for (let i = 0; i < parts.length;) {
          const command = parts[i];
          if (command === 'M' || command === 'L') {
            const x = Number(parts[i + 1]);
            const y = Number(parts[i + 2]);
            converted.push(`${command} ${mmToPdfPoints(x).toFixed(3)} ${mmToPdfPoints(y).toFixed(3)}`);
            i += 3;
          } else if (command === 'Z' || command === 'z') {
            converted.push('Z'); i++;
          } else {
            converted.push(command); i++;
          }
        }
        page.drawSvgPath(converted.join(' '), { x: 0, y: mmToPdfPoints(h), borderWidth: mmToPdfPoints(item.widthMm || 0), borderColor: item.stroke ? rgb(item.stroke.r, item.stroke.g, item.stroke.b) : undefined, color: item.fill ? rgb(item.fill.r, item.fill.g, item.fill.b) : undefined, borderDashArray: item.dash?.map(mmToPdfPoints) });
      } else if (item.type === 'text') {
        const font = item.font === 'Helvetica-Bold' ? bold : regular; const size = mmToPdfPoints(item.sizeMm); const width = font.widthOfTextAtSize(item.text, size); let x = mmToPdfPoints(item.x); if (item.align === 'center') x -= width / 2; if (item.align === 'right') x -= width;
        page.drawText(item.text, { x, y: mmToPdfPoints(h - item.y), size, font, color: rgb(item.color.r, item.color.g, item.color.b), rotate: degrees(-(item.rotation || 0)) });
      }
    }
  }
  return pdf.save();
}
export function makePdfBlob(bytes: Uint8Array): Blob { const copy = new Uint8Array(bytes.byteLength); copy.set(bytes); return new Blob([copy], { type: 'application/pdf' }); }
export async function downloadVectorPdf(doc: PrintableDocument, filename: string, pdfType?: string): Promise<void> { const blob = makePdfBlob(await generateVectorPdf(doc, pdfType)); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); }
export async function downloadBatchVectorPdf(docs: PrintableDocument[], filename: string): Promise<void> {
  if (docs.length === 0) throw new Error('No saved configurations to export.');
  const pdf = await PDFDocument.create();
  pdf.setTitle(filename.replace(/\.pdf$/i, ''));
  pdf.setCreator('SizeVera');
  pdf.setProducer('SizeVera Vector Print Engine');
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  for (const doc of docs) {
    for (const spec of doc.pages) {
      let w = spec.widthMm, h = spec.heightMm;
      if (spec.orientation === 'landscape') [w, h] = [h, w];
      const page = pdf.addPage([mmToPdfPoints(w), mmToPdfPoints(h)]);
      for (const item of spec.items) {
        if (item.previewOnly) continue;
        if (item.type === 'line') page.drawLine({ start: { x: mmToPdfPoints(item.x1), y: mmToPdfPoints(h - item.y1) }, end: { x: mmToPdfPoints(item.x2), y: mmToPdfPoints(h - item.y2) }, thickness: mmToPdfPoints(item.widthMm), color: rgb(item.stroke.r, item.stroke.g, item.stroke.b), dashArray: item.dash?.map(mmToPdfPoints), dashPhase: 0 });
        else if (item.type === 'rect') page.drawRectangle({ x: mmToPdfPoints(item.x), y: mmToPdfPoints(h - item.y - item.height), width: mmToPdfPoints(item.width), height: mmToPdfPoints(item.height), borderWidth: mmToPdfPoints(item.widthMm || 0), borderColor: item.stroke ? rgb(item.stroke.r, item.stroke.g, item.stroke.b) : undefined, color: item.fill ? rgb(item.fill.r, item.fill.g, item.fill.b) : undefined, borderDashArray: item.dash?.map(mmToPdfPoints), rotate: degrees(-(item.rotation || 0)) });
        else if (item.type === 'circle') page.drawEllipse({ x: mmToPdfPoints(item.cx), y: mmToPdfPoints(h - item.cy), xScale: mmToPdfPoints(item.radius), yScale: mmToPdfPoints(item.radius), borderWidth: mmToPdfPoints(item.widthMm || 0), borderColor: item.stroke ? rgb(item.stroke.r, item.stroke.g, item.stroke.b) : undefined, color: item.fill ? rgb(item.fill.r, item.fill.g, item.fill.b) : undefined, borderDashArray: item.dash?.map(mmToPdfPoints) });
        else if (item.type === 'text') {
          const font = item.font === 'Helvetica-Bold' ? bold : regular;
          const size = mmToPdfPoints(item.sizeMm);
          const width = font.widthOfTextAtSize(item.text, size);
          let x = mmToPdfPoints(item.x);
          if (item.align === 'center') x -= width / 2;
          if (item.align === 'right') x -= width;
          page.drawText(item.text, { x, y: mmToPdfPoints(h - item.y), size, font, color: rgb(item.color.r, item.color.g, item.color.b), rotate: degrees(-(item.rotation || 0)) });
        }
      }
    }
  }
  const blob = makePdfBlob(await pdf.save());
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export async function printVectorPdf(doc: PrintableDocument, pdfType?: string): Promise<void> {
  const blob = makePdfBlob(await generateVectorPdf(doc, pdfType));
  const url = URL.createObjectURL(blob);
  const frame = document.createElement('iframe');
  frame.style.cssText = 'position:fixed;width:0;height:0;border:0;opacity:0';
  frame.src = url;
  document.body.appendChild(frame);
  frame.onload = () => setTimeout(() => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } finally {
      setTimeout(() => { frame.remove(); URL.revokeObjectURL(url); }, 30000);
    }
  }, 300);
}
