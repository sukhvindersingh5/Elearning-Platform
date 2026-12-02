const fs = require('fs');
const path = require('path');

function pdfEscape(str) {
  return String(str)
    .replace(/[^\x20-\x7E]/g, (ch) => {
      const map = {
        '—': '-', '–': '-', '•': '*', '→': '->', '✓': '[x]',
        '“': '"', '”': '"', '’': "'", '‘': "'", '×': 'x', '≤': '<=', '≥': '>=',
      };
      return map[ch] || ' ';
    })
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text, maxChars = 84) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if (current.length + 1 + w.length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

/**
 * Generates a clean, textbook-styled 3-4 page PDF 1.4 document with real searchable text.
 * Supports:
 * - banner: title, subtitle, courseTag
 * - blocks:
 *    { type: 'callout', title: string, text: string }
 *    { type: 'section', heading: string, paragraphs: string[], bullets?: string[] }
 *    { type: 'code', title?: string, lines: string[] }
 *    { type: 'takeaways', title: string, items: string[] }
 * Returns { pageCount }
 */
function buildRichPdf(outPath, doc) {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const pages = [];
  let cmds = [];
  let y = 730;

  const startNewPage = () => {
    if (cmds.length) pages.push(cmds);
    cmds = [];
    cmds.push(`0.85 0.88 0.94 RG 0.8 w 50 752 m 562 752 l S`);
    cmds.push(`BT /F1 8.5 Tf 0.42 0.47 0.55 rg 50 760 Td (${pdfEscape(doc.courseTag)}  |  ${pdfEscape(doc.title)}) Tj ET`);
    y = 724;
  };

  const ensureSpace = (needed) => {
    if (y - needed < 66) {
      startNewPage();
    }
  };

  // Page 1 Hero Banner
  cmds.push(`0.08 0.13 0.24 rg 50 676 512 86 re f`);
  cmds.push(`0.23 0.51 0.96 rg 50 676 6 86 re f`);
  cmds.push(`BT /F2 9 Tf 0.58 0.77 0.99 rg 68 742 Td (${pdfEscape(doc.courseTag.toUpperCase())}) Tj ET`);
  cmds.push(`BT /F2 16 Tf 1 1 1 rg 68 716 Td (${pdfEscape(doc.title)}) Tj ET`);
  cmds.push(`BT /F1 10 Tf 0.79 0.84 0.92 rg 68 694 Td (${pdfEscape(doc.subtitle)}) Tj ET`);
  y = 650;

  for (const block of doc.blocks) {
    if (block.type === 'callout') {
      const wrapped = wrapLine(block.text, 68);
      const boxH = 34 + wrapped.length * 17;
      ensureSpace(boxH + 18);
      const boxBottom = y - boxH + 10;
      cmds.push(`0.93 0.96 1.0 rg 50 ${boxBottom} 512 ${boxH} re f`);
      cmds.push(`0.15 0.39 0.92 rg 50 ${boxBottom} 4 ${boxH} re f`);
      cmds.push(`BT /F2 11.5 Tf 0.11 0.25 0.62 rg 64 ${y - 8} Td (${pdfEscape(block.title)}) Tj ET`);
      let cy = y - 27;
      for (const line of wrapped) {
        cmds.push(`BT /F1 11 Tf 0.18 0.23 0.32 rg 64 ${cy} Td (${pdfEscape(line)}) Tj ET`);
        cy -= 17;
      }
      y = boxBottom - 20;
    } else if (block.type === 'section') {
      ensureSpace(70);
      cmds.push(`BT /F2 14 Tf 0.10 0.22 0.52 rg 50 ${y} Td (${pdfEscape(block.heading)}) Tj ET`);
      y -= 8;
      cmds.push(`0.82 0.87 0.95 RG 0.8 w 50 ${y} m 562 ${y} l S`);
      y -= 22;

      for (const para of block.paragraphs || []) {
        const lines = wrapLine(para, 72);
        for (const line of lines) {
          ensureSpace(20);
          cmds.push(`BT /F1 11.5 Tf 0.15 0.19 0.26 rg 50 ${y} Td (${pdfEscape(line)}) Tj ET`);
          y -= 18;
        }
        y -= 8;
      }

      for (const b of block.bullets || []) {
        const lines = wrapLine(b, 68);
        lines.forEach((line, idx) => {
          ensureSpace(20);
          const prefix = idx === 0 ? '* ' : '  ';
          cmds.push(`BT /F1 11.2 Tf 0.18 0.22 0.29 rg 64 ${y} Td (${pdfEscape(prefix + line)}) Tj ET`);
          y -= 17.5;
        });
        y -= 6;
      }
      y -= 12;
    } else if (block.type === 'code') {
      const codeLines = block.lines || [];
      const boxH = 28 + codeLines.length * 16 + (block.title ? 18 : 0);
      ensureSpace(boxH + 18);
      const boxBottom = y - boxH + 10;
      cmds.push(`0.95 0.96 0.98 rg 50 ${boxBottom} 512 ${boxH} re f`);
      cmds.push(`0.82 0.85 0.90 RG 0.6 w 50 ${boxBottom} 512 ${boxH} re S`);
      let cy = y - 8;
      if (block.title) {
        cmds.push(`BT /F2 10.5 Tf 0.28 0.33 0.42 rg 62 ${cy} Td (${pdfEscape(block.title)}) Tj ET`);
        cy -= 20;
      }
      for (const cl of codeLines) {
        cmds.push(`BT /F3 9.8 Tf 0.12 0.16 0.24 rg 62 ${cy} Td (${pdfEscape(cl)}) Tj ET`);
        cy -= 16;
      }
      y = boxBottom - 20;
    } else if (block.type === 'takeaways') {
      const wrappedItems = (block.items || []).map((item) => wrapLine(item, 68));
      const totalLines = wrappedItems.reduce((acc, arr) => acc + arr.length, 0);
      const boxH = 36 + totalLines * 17.5 + wrappedItems.length * 6;
      ensureSpace(boxH + 18);
      const boxBottom = y - boxH + 10;
      cmds.push(`0.99 0.97 0.91 rg 50 ${boxBottom} 512 ${boxH} re f`);
      cmds.push(`0.85 0.47 0.02 rg 50 ${boxBottom} 4 ${boxH} re f`);
      cmds.push(`BT /F2 11.5 Tf 0.65 0.32 0.03 rg 64 ${y - 8} Td (${pdfEscape(block.title)}) Tj ET`);
      let cy = y - 28;
      for (const itemLines of wrappedItems) {
        itemLines.forEach((line, idx) => {
          const prefix = idx === 0 ? '[x] ' : '    ';
          cmds.push(`BT /F1 11 Tf 0.24 0.20 0.15 rg 64 ${cy} Td (${pdfEscape(prefix + line)}) Tj ET`);
          cy -= 17.5;
        });
        cy -= 6;
      }
      y = boxBottom - 16;
    }
  }

  if (cmds.length) pages.push(cmds);

  const totalPages = pages.length;
  const pageStreams = pages.map((pageCmds, i) => {
    const footer = `0.88 0.90 0.94 RG 0.5 w 50 48 m 562 48 l S\nBT /F1 8.5 Tf 0.45 0.50 0.58 rg 50 32 Td (AI-Powered E-Learning Platform  |  ${pdfEscape(doc.courseTag)}) Tj ET\nBT /F1 8.5 Tf 0.45 0.50 0.58 rg 504 32 Td (Page ${i + 1} of ${totalPages}) Tj ET`;
    return pageCmds.join('\n') + '\n' + footer;
  });

  // Objects: 1 Catalog, 2 Pages, 3 F1 Helvetica, 4 F2 Helvetica-Bold, 5 F3 Courier
  const objects = [];
  const pageObjNums = pageStreams.map((_, i) => 6 + i * 2);

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${totalPages} >>\nendobj\n`);
  objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
  objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`);
  objects.push(`5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n`);

  pageStreams.forEach((stream, i) => {
    const pageNum = 6 + i * 2;
    const contentNum = 7 + i * 2;
    const streamLen = Buffer.byteLength(stream, 'latin1');
    objects.push(
      `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentNum} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentNum} 0 obj\n<< /Length ${streamLen} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  });

  const chunks = ['%PDF-1.4\n'];
  const offsets = [0];
  let cursor = Buffer.byteLength(chunks[0], 'latin1');
  for (const obj of objects) {
    offsets.push(cursor);
    chunks.push(obj);
    cursor += Buffer.byteLength(obj, 'latin1');
  }
  const xrefOffset = cursor;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(xref, trailer);
  fs.writeFileSync(outPath, Buffer.from(chunks.join(''), 'latin1'));

  return { pageCount: totalPages };
}

module.exports = { buildRichPdf };
