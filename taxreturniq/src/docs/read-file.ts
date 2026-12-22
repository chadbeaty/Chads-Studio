import type { PDFDocumentProxy } from "pdfjs-dist";
import type { Worker as Ocr } from "tesseract.js";
import { readAll, type Read } from "./extract";
import { pdfTokens } from "./pdf";
import type { TaxDoc, Token } from "./types";

/** Reads a file inside the browser. Nothing is uploaded. */
export type Turn = 0 | 90 | 180 | 270;
export interface FileRead { reads: Read[]; how: TaxDoc["how"]; sizes: Record<number, [number, number]>; turn: Turn }
export class CantRead extends Error {}

export async function openPdf(bytes: Uint8Array): Promise<PDFDocumentProxy> {
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = "/ocr/pdf.worker.min.mjs";
  try {
    return await pdf.getDocument({ data: bytes.slice(), standardFontDataUrl: "/ocr/fonts/", wasmUrl: "/ocr/wasm/", verbosity: 0 }).promise;
  } catch (e) {
    throw new CantRead((e as Error).name === "PasswordException" ? "This PDF has a password. Save a copy without one, or take a photo of the paper." : "We couldn’t open that PDF. Try a photo of the paper.");
  }
}

let ocr: Promise<Ocr> | null = null;
const engine = () => (ocr ??= import("tesseract.js").then((t) => t.createWorker("eng", 1, { workerPath: "/ocr/worker.min.js", corePath: "/ocr/core", langPath: "/ocr/lang", workerBlobURL: false, cacheMethod: "none", gzip: true })).catch((e) => { ocr = null; throw e; }));
/** Frees the reader's memory, which held the picture. */
export async function closeReader() { const w = await ocr?.catch(() => null); ocr = null; await w?.terminate(); }

function canvas(w: number, h: number) { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return c; }

/** Grey, and stretched so faint print gets darker and shadows get lighter. */
function sharpen(c: HTMLCanvasElement) {
  const x = c.getContext("2d", { willReadFrequently: true })!, d = x.getImageData(0, 0, c.width, c.height), p = d.data, hist = new Uint32Array(256);
  for (let i = 0; i < p.length; i += 4) { const g = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8; p[i] = g; hist[g]++; }
  const n = p.length / 4, cut = (share: number) => { let s = 0; for (let g = 0; g < 256; g++) if ((s += hist[g]) >= n * share) return g; return 255; };
  const lo = cut(0.01), hi = Math.max(lo + 40, cut(0.7));
  for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = Math.max(0, Math.min(255, ((p[i] - lo) * 255) / (hi - lo)));
  x.putImageData(d, 0, 0);
}

export async function drawPhoto(blob: Blob, turn: Turn, max = 2600): Promise<HTMLCanvasElement> {
  let img: ImageBitmap;
  try { img = await createImageBitmap(blob); } catch { throw new CantRead("We couldn’t open that picture. Use a JPG, PNG or PDF."); }
  const s = Math.min(1, max / Math.max(img.width, img.height)), w = img.width * s, h = img.height * s, side = turn % 180 !== 0, c = canvas(side ? h : w, side ? w : h), x = c.getContext("2d")!;
  x.translate(c.width / 2, c.height / 2); x.rotate((turn * Math.PI) / 180); x.drawImage(img, -w / 2, -h / 2, w, h);
  img.close();
  return c;
}

async function words(c: HTMLCanvasElement, mode: "11" | "3", page: number, scale?: number): Promise<{ tokens: Token[]; scale: number }> {
  const w = await engine();
  await w.setParameters({ tessedit_pageseg_mode: mode as never, user_defined_dpi: "220" });
  const { data } = await w.recognize(c, {}, { blocks: true, text: false });
  const list = (data.blocks ?? []).flatMap((b) => b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words))).filter((x) => x.text.trim() && x.confidence > 15);
  const hs = list.filter((x) => x.text.length > 2).map((x) => x.bbox.y1 - x.bbox.y0).sort((a, b) => a - b);
  // Photos have no real size, so scale the page until ordinary print is about as tall as on paper.
  const k = scale ?? 8 / (hs[hs.length >> 1] || 24);
  return { scale: k, tokens: list.map((x) => ({ text: x.text.replace(/^[|[\](){}]+(?=\S)|[|\]{}]+$/g, "") || x.text, x: x.bbox.x0 * k, y: x.bbox.y0 * k, w: (x.bbox.x1 - x.bbox.x0) * k, h: (x.bbox.y1 - x.bbox.y0) * k, page, conf: Math.min(0.96, x.confidence / 100) })) };
}
const strength = (rs: Read[]) => rs.reduce((s, r) => s + 3 + Object.values(r.fields).reduce((a, f) => a + f.confidence, 0), 0);

/** Two passes over the same picture. Where they agree we trust it more. Where they don't, the person decides. */
function combine(a: Read[], b: Read[]): Read[] {
  const [best, other] = strength(b) > strength(a) ? [b, a] : [a, b];
  for (const r of best) {
    const o = other.find((x) => x.kind === r.kind);
    if (!o || best.filter((x) => x.kind === r.kind).length > 1) continue;
    for (const [k, f] of Object.entries(o.fields)) {
      if (!r.fields[k]) r.fields[k] = { ...f, confidence: Math.min(f.confidence, 0.7) };
      else if (r.fields[k].value === f.value) r.fields[k].confidence = Math.min(0.96, Math.max(r.fields[k].confidence, f.confidence) + 0.04);
      else r.fields[k] = { ...r.fields[k], confidence: Math.min(r.fields[k].confidence, 0.55), note: "Hard to read. Check this one." };
    }
    r.year ??= o.year;
  }
  return best;
}

async function readPicture(c: HTMLCanvasElement, page: number) {
  sharpen(c);
  const first = await words(c, "11", page), a = readAll(first.tokens), second = await words(c, "3", page, first.scale);
  return { reads: combine(a, readAll(second.tokens)), tokens: first.tokens, size: [c.width * first.scale, c.height * first.scale] as [number, number] };
}

export async function readFile(file: Blob, tell: (s: string) => void): Promise<FileRead> {
  const head = new Uint8Array(await file.slice(0, 5).arrayBuffer()), isPdf = String.fromCharCode(...head) === "%PDF-";
  if (!isPdf) {
    tell("Reading the picture");
    let best: { reads: Read[]; size: [number, number]; turn: Turn } | null = null;
    for (const turn of [0, 90, 270, 180] as const) {
      const r = await readPicture(await drawPhoto(file, turn), 1);
      if (!best || strength(r.reads) > strength(best.reads)) best = { ...r, turn };
      if (r.reads.length) break;
      tell("Turning it around");
    }
    return { reads: best!.reads, how: "photo", sizes: { 1: best!.size }, turn: best!.turn };
  }
  tell("Opening the PDF");
  const doc = await openPdf(new Uint8Array(await file.arrayBuffer()));
  try {
    const { tokens, formFields, blank } = await pdfTokens(doc), sizes: FileRead["sizes"] = {};
    for (let p = 1; p <= Math.min(doc.numPages, 40); p++) { const v = (await doc.getPage(p)).getViewport({ scale: 1 }); sizes[p] = [v.width, v.height]; }
    if (blank.length && blank.length === Object.keys(sizes).length) {
      const reads: Read[] = [];
      for (const p of blank.slice(0, 10)) {
        tell(`Reading page ${p}`);
        const page = await doc.getPage(p), v = page.getViewport({ scale: 2600 / Math.max(...sizes[p]) }), c = canvas(v.width, v.height);
        await page.render({ canvas: c, viewport: v }).promise;
        const r = await readPicture(c, p);
        reads.push(...r.reads); sizes[p] = r.size;
      }
      return { reads, how: "photo", sizes, turn: 0 };
    }
    return { reads: readAll(tokens), how: formFields ? "form-fields" : "pdf-text", sizes, turn: 0 };
  } finally { await doc.loadingTask.destroy(); }
}
