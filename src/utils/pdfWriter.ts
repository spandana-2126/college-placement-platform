/**
 * Lightweight, zero-dependency PDF 1.4 writer for ATS-friendly text-based resumes.
 * Uses PDF Standard 14 fonts (Helvetica, Helvetica-Bold, Helvetica-Oblique) with
 * WinAnsiEncoding and exact AFM glyph widths so line wrapping, alignment, and
 * clickable URI link boxes are accurate and 100% text-selectable.
 */

export type PdfFont = 'F1' | 'F2' | 'F3';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

interface LinkAnnotation {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  url: string;
}

interface PdfPageBuffer {
  commands: string[];
  links: LinkAnnotation[];
}

// Adobe AFM glyph widths (in 1/1000 em) for ASCII 32..126.
// prettier-ignore
const HELVETICA_WIDTHS: number[] = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

// prettier-ignore
const HELVETICA_BOLD_WIDTHS: number[] = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
  975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
  333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

function sanitizeWinAnsiText(input: string): string {
  return input
    .replace(/\r\n|\r/g, '\n')
    .replace(/[\u2022\u25CF\u25AA]/g, '\x95') // bullet
    .replace(/\u2013/g, '\x96') // en-dash
    .replace(/\u2014/g, '\x97') // em-dash
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u20B9/g, 'Rs. ')
    .replace(/\u00B7/g, '\xB7') // middle dot
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E\x95-\x97\xB7]/g, ' ');
}

function escapePdfLiteral(raw: string): string {
  let out = '';
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch === '\\') out += '\\\\';
    else if (ch === '(') out += '\\(';
    else if (ch === ')') out += '\\)';
    else out += ch;
  }
  return out;
}

function toSingleByteArray(str: string): Uint8Array {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i += 1) {
    bytes[i] = str.charCodeAt(i) & 0xff;
  }
  return bytes;
}

function fmt(n: number): string {
  return n.toFixed(2);
}

export class PdfDocumentWriter {
  readonly pageWidth = 595.28; // A4 width in pt
  readonly pageHeight = 841.89; // A4 height in pt
  private pages: PdfPageBuffer[] = [{ commands: [], links: [] }];
  private currentPageIndex = 0;

  get pageCount(): number {
    return this.pages.length;
  }

  addPage(): void {
    this.pages.push({ commands: [], links: [] });
    this.currentPageIndex = this.pages.length - 1;
  }

  private current(): PdfPageBuffer {
    return this.pages[this.currentPageIndex];
  }

  measureText(text: string, font: PdfFont, fontSize: number): number {
    const clean = sanitizeWinAnsiText(text);
    const table = font === 'F2' ? HELVETICA_BOLD_WIDTHS : HELVETICA_WIDTHS;
    let units = 0;
    for (let i = 0; i < clean.length; i += 1) {
      const code = clean.charCodeAt(i);
      if (code >= 32 && code <= 126) {
        units += table[code - 32];
      } else if (code === 0x95 || code === 0xb7) {
        units += 350;
      } else if (code === 0x96 || code === 0x97) {
        units += 556;
      } else {
        units += 278;
      }
    }
    return (units / 1000) * fontSize;
  }

  wrapText(text: string, font: PdfFont, fontSize: number, maxWidth: number): string[] {
    const paragraphs = sanitizeWinAnsiText(text).split('\n');
    const lines: string[] = [];

    for (const para of paragraphs) {
      const trimmed = para.trim();
      if (!trimmed) continue;
      const words = trimmed.split(/\s+/);
      let currentLine = '';

      for (const word of words) {
        const candidate = currentLine ? `${currentLine} ${word}` : word;
        if (this.measureText(candidate, font, fontSize) <= maxWidth) {
          currentLine = candidate;
        } else {
          if (currentLine) {
            lines.push(currentLine);
            currentLine = word;
          } else {
            // Single long token (e.g., URL): split cleanly by characters
            let chunk = '';
            for (const ch of word) {
              const next = chunk + ch;
              if (this.measureText(next, font, fontSize) > maxWidth && chunk) {
                lines.push(chunk);
                chunk = ch;
              } else {
                chunk = next;
              }
            }
            currentLine = chunk;
          }
        }
      }
      if (currentLine) lines.push(currentLine);
    }

    return lines;
  }

  drawText(text: string, x: number, y: number, font: PdfFont, fontSize: number, color: RgbColor): void {
    const clean = sanitizeWinAnsiText(text);
    if (!clean) return;
    const cmd = [
      'BT',
      `/${font} ${fmt(fontSize)} Tf`,
      `${fmt(color.r)} ${fmt(color.g)} ${fmt(color.b)} rg`,
      `1 0 0 1 ${fmt(x)} ${fmt(y)} Tm`,
      `(${escapePdfLiteral(clean)}) Tj`,
      'ET',
    ].join('\n');
    this.current().commands.push(cmd);
  }

  drawLinkText(text: string, x: number, y: number, font: PdfFont, fontSize: number, color: RgbColor, url: string): number {
    this.drawText(text, x, y, font, fontSize, color);
    const width = this.measureText(text, font, fontSize);
    if (url.trim()) {
      this.current().links.push({
        x1: x,
        y1: y - 2,
        x2: x + width,
        y2: y + fontSize,
        url: url.trim(),
      });
    }
    return width;
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, lineWidth: number, color: RgbColor): void {
    const cmd = [
      'q',
      `${fmt(lineWidth)} w`,
      `${fmt(color.r)} ${fmt(color.g)} ${fmt(color.b)} RG`,
      `${fmt(x1)} ${fmt(y1)} m`,
      `${fmt(x2)} ${fmt(y2)} l`,
      'S',
      'Q',
    ].join('\n');
    this.current().commands.push(cmd);
  }

  toBlob(): Blob {
    // Reserve fixed IDs:
    // 1 = Catalog, 2 = Pages, 3 = F1 (Helvetica), 4 = F2 (Helvetica-Bold), 5 = F3 (Helvetica-Oblique)
    const objects: string[] = [];
    const pageObjIds: number[] = [];

    const assignObj = (body: string): number => {
      objects.push(body);
      return objects.length; // 1-based PDF object number
    };

    // Placeholders for 1..5
    assignObj(''); // 1
    assignObj(''); // 2
    assignObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'); // 3
    assignObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'); // 4
    assignObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>'); // 5

    for (const page of this.pages) {
      const streamBody = page.commands.join('\n');
      const contentId = assignObj(`<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream`);

      const annotIds: number[] = [];
      for (const link of page.links) {
        const safeUrl = escapePdfLiteral(sanitizeWinAnsiText(link.url));
        const annotId = assignObj(
          `<< /Type /Annot /Subtype /Link /Rect [${fmt(link.x1)} ${fmt(link.y1)} ${fmt(link.x2)} ${fmt(link.y2)}] /Border [0 0 0] /A << /Type /Action /S /URI /URI (${safeUrl}) >> >>`,
        );
        annotIds.push(annotId);
      }

      const annotsEntry = annotIds.length > 0 ? `/Annots [${annotIds.map((id) => `${id} 0 R`).join(' ')}]` : '';
      const pageId = assignObj(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmt(this.pageWidth)} ${fmt(this.pageHeight)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R ${annotsEntry} >>`,
      );
      pageObjIds.push(pageId);
    }

    objects[0] = '<< /Type /Catalog /Pages 2 0 R >>';
    objects[1] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>`;

    const chunks: Uint8Array[] = [];
    const offsets: number[] = [0];
    let byteCursor = 0;

    const pushAscii = (text: string) => {
      const bytes = toSingleByteArray(text);
      chunks.push(bytes);
      byteCursor += bytes.length;
    };

    pushAscii('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    for (let i = 0; i < objects.length; i += 1) {
      offsets.push(byteCursor);
      pushAscii(`${i + 1} 0 obj\n${objects[i]}\nendobj\n`);
    }

    const xrefStart = byteCursor;
    pushAscii(`xref\n0 ${objects.length + 1}\n`);
    pushAscii('0000000000 65535 f \n');
    for (let i = 1; i < offsets.length; i += 1) {
      pushAscii(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
    }
    pushAscii(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

    const totalSize = chunks.reduce((sum, c) => sum + c.length, 0);
    const merged = new Uint8Array(totalSize);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }

    return new Blob([merged], { type: 'application/pdf' });
  }
}
