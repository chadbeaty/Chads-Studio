import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { sharedResult } from "./share";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A WorldSwerve front page";

const font = (file: string) => readFile(join(process.cwd(), "assets/fonts", file));

const TONE: Record<string, string> = { triumph: "VICTORY", pyrrhic: "AT A COST", stalemate: "STALEMATE", disaster: "DISASTER", absurd: "ABSOLUTE CHAOS" };

/** Link preview: the tabloid front page, rebuilt from content ids (no text from the URL is printed). */
export default async function Image({ params }: { params: Promise<{ scenario: string; ending: string }> }) {
  const { scenario, ending } = await params;
  const r = sharedResult(scenario, ending, {});
  const splash = r?.ending.splash ?? "WORLDSWERVE";
  const [black, italic, sans] = await Promise.all([font("BodoniModa-Black.ttf"), font("BodoniModa-BoldItalic.ttf"), font("RethinkSans-Bold.ttf")]);
  const SERIF = "Bodoni Moda";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0f0e0c", padding: 28 }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#efe8d8", color: "#17140f", padding: "28px 44px", fontFamily: "Rethink Sans" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, letterSpacing: 3 }}>
            <span>WORLDSWERVE</span>
            <span>SATIRE · NOT REAL NEWS</span>
          </div>
          <div style={{ display: "flex", fontSize: 54, fontFamily: SERIF, fontStyle: "italic", fontWeight: 700, marginTop: 6, borderBottom: "2px solid #17140f", paddingBottom: 8 }}>The Morning Record</div>
          <div style={{ display: "flex", height: 2, marginTop: 3, background: "#17140f" }} />
          <div style={{ display: "flex", fontSize: splash.length > 60 ? 54 : 66, fontFamily: SERIF, fontWeight: 900, lineHeight: 1.02, marginTop: 26, textTransform: "uppercase" }}>{splash}</div>
          <div style={{ display: "flex", marginTop: "auto", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ color: "#ff3a2e", fontSize: 22, fontWeight: 800, letterSpacing: 3 }}>{r ? TONE[r.ending.tone] : ""}</span>
              <span style={{ fontSize: 34, fontFamily: SERIF, fontWeight: 700, fontStyle: "italic" }}>{r?.ending.title ?? ""}</span>
              <span style={{ fontSize: 22, opacity: 0.7 }}>{r?.scenario.title ?? ""}</span>
            </div>
            <div style={{ display: "flex", width: 120, height: 120, borderRadius: 60, border: "6px solid #ff3a2e", color: "#ff3a2e", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 900, transform: "rotate(-6deg)" }}>PLAY</div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bodoni Moda", data: black, weight: 900, style: "normal" },
        { name: "Bodoni Moda", data: italic, weight: 700, style: "italic" },
        { name: "Rethink Sans", data: sans, weight: 700, style: "normal" },
      ],
    },
  );
}
