"""Finds which PDF field sits beside each printed line number on the official IRS forms.
Usage: python3 build-form-map.py <dir with f1040.2025.pdf etc> src/forms/map2025.json   (needs pypdf and pdftotext)
Rerun this when the IRS posts a new revision; tests/unit/forms.test.ts checks the result."""
import html, json, re, subprocess, sys
import pypdf
FORMS = "f1040 f1040s1 f1040s1a f1040s2 f1040s3 f1040sa f1040sb f1040sd f1040s8 f8889 f8863 f2441 f8880 f8959 f8960 f8995".split()
out = {}
for form in FORMS:
    path = f"{sys.argv[1]}/{form}.2025.pdf"
    r = pypdf.PdfReader(path)
    pages = subprocess.run(["pdftotext", "-bbox", path, "-"], capture_output=True, text=True).stdout.split("<page ")[1:]
    m = {}
    for i, p in enumerate(r.pages):
        H = float(re.search(r'height="([\d.]+)"', pages[i]).group(1))
        words = [(float(a), H - float(d), float(c), H - float(b), html.unescape(t)) for a, b, c, d, t in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', pages[i])]
        for a in p.get("/Annots", []) or []:
            a = a.get_object()
            if a.get("/Subtype") != "/Widget" or (a.get("/FT") or a["/Parent"].get_object().get("/FT")) != "/Tx": continue
            x0, y0, x1, y1 = [float(v) for v in a["/Rect"]]
            c = [w for w in words if x0 - 26 < w[2] <= x0 + 3 and y0 - 1 <= (w[1] + w[3]) / 2 <= y1 + 1 and re.match(r"^\d+[a-z]?$", w[4])]
            if c: m.setdefault(max(c, key=lambda w: w[2])[4], []).append(a["/T"])
    # The amount column is the last match when a header fragment happens to look like a line number.
    out[form] = {k: v[-1] if form == "f1040" and k == "20" else v[0] for k, v in m.items()}
fix = {
    "f8880": {"9": "f1_17[0]"},
    "f1040s8": {"16b": "f2_4[0]"},
}
for f, d in fix.items(): out[f].update(d)
out["f1040sb"].pop("1", None); out["f1040sb"].pop("5", None)
del out["f8880"]["0"]; out["f1040"].pop("3", None)
col = lambda f, rows: out[f].update({f"{r}.{c}": f"f1_{n + k}[0]" for r, n in rows for k, c in enumerate("degh")})
col("f1040sd", [("1a", 3), ("1b", 7), ("2", 11), ("3", 15), ("8a", 23), ("8b", 27), ("9", 31), ("10", 35)])
for n in range(1, 7):
    out["f8880"][f"you.{n}"] = f"f1_{2 * n + 1}[0]"; out["f8880"][f"spouse.{n}"] = f"f1_{2 * n + 2}[0]"; out["f8880"].pop(str(n), None)
out["f1040s1a"].update({"22a": "f2_03[0]", "22b": "f2_06[0]"})
json.dump(out, open(sys.argv[2], "w"), indent=0, sort_keys=True)
print({k: len(v) for k, v in out.items()})
