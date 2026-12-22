import type { PDFDocumentProxy } from "pdfjs-dist";
import type { Token } from "./types";

/** Words and filled-in form fields from a digital PDF, measured from the top left of each page. */
export async function pdfTokens(doc: PDFDocumentProxy, maxPages = 40): Promise<{ tokens: Token[]; formFields: boolean; blank: number[] }> {
  const tokens: Token[] = [], blank: number[] = [];
  let formFields = false;
  for (let p = 1; p <= Math.min(doc.numPages, maxPages); p++) {
    const page = await doc.getPage(p);
    // Sideways pages are read as pictures, which come out the right way up.
    if (page.rotate % 360) { blank.push(p); continue; }
    const top = page.view[3], left = page.view[0], before = tokens.length;
    for (const it of (await page.getTextContent()).items) {
      if (!("str" in it) || !it.str.trim()) continue;
      const h = Math.abs(it.transform[3]) || it.height || 8, per = it.width / Math.max(1, it.str.length);
      for (const m of it.str.matchAll(/\S+/g)) tokens.push({ text: m[0], x: it.transform[4] - left + m.index! * per, y: top - it.transform[5] - h * 0.8, w: m[0].length * per, h, page: p, conf: 1 });
    }
    for (const a of await page.getAnnotations()) {
      if (a.subtype !== "Widget" || a.hidden) continue;
      const v = a.fieldType === "Btn" ? (a.checkBox && a.fieldValue && a.fieldValue !== "Off" && a.fieldValue === a.exportValue ? "X" : "") : typeof a.fieldValue === "string" ? a.fieldValue : "";
      if (!v.trim()) continue;
      formFields = true;
      const [x0, y0, x1, y1] = a.rect as number[], rows: string[] = String(v).split(/[\r\n]+/).filter((r) => r.trim()), step = Math.min(11, (y1 - y0) / rows.length), h = Math.min(10, step);
      rows.forEach((row, i) => {
        const y = rows.length === 1 ? top - (y0 + y1) / 2 - h / 2 : top - y1 + i * step;
        let x = x0 + 2;
        for (const w of row.split(/\s+/).filter(Boolean)) { tokens.push({ text: w, x, y, w: Math.min(w.length * 5, x1 - x0), h, page: p, conf: 1 }); x += w.length * 5 + 3; }
      });
    }
    if (tokens.length - before < 12) blank.push(p);
  }
  return { tokens, formFields, blank };
}
