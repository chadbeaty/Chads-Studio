// Copies the document-reading engines out of node_modules so the browser loads them from this site and nowhere else.
import { cpSync, mkdirSync, readdirSync, rmSync } from "node:fs";
const to = "public/ocr", nm = "node_modules/";
rmSync(to, { recursive: true, force: true });
mkdirSync(`${to}/core`, { recursive: true });
mkdirSync(`${to}/lang`, { recursive: true });
cpSync(nm + "pdfjs-dist/build/pdf.worker.min.mjs", `${to}/pdf.worker.min.mjs`);
cpSync(nm + "pdfjs-dist/standard_fonts", `${to}/fonts`, { recursive: true });
cpSync(nm + "pdfjs-dist/wasm", `${to}/wasm`, { recursive: true });
cpSync(nm + "tesseract.js/dist/worker.min.js", `${to}/worker.min.js`);
for (const f of readdirSync(nm + "tesseract.js-core")) if (/-lstm\.wasm\.js$/.test(f)) cpSync(nm + "tesseract.js-core/" + f, `${to}/core/${f}`);
cpSync(nm + "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", `${to}/lang/eng.traineddata.gz`);
