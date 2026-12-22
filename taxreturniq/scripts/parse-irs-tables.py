"""Turns the Tax Table and EIC Table in the IRS instructions into test fixtures.
Usage: python3 parse-irs-tables.py i1040gi.txt outdir   (text from: pdftotext -layout i1040gi--2025.pdf)
Rows are only accepted when the whole printed line splits cleanly into table rows. Asterisk cells become null."""
import json, re, sys
txt = open(sys.argv[1]).read().split("\n")
val = lambda s: None if "*" in s else int(s.replace(",", ""))

def rows(width, steps, ok):
    out = {}
    for line in txt:
        line = line.strip()
        if not re.fullmatch(r"[\d,*\s]+", line): continue
        t = [val(x) for x in line.split()]
        if len(t) % width: continue
        chunks = [t[i:i + width] for i in range(0, len(t), width)]
        if all(c[0] is not None and c[1] is not None and c[1] - c[0] in steps and ok(c) for c in chunks):
            for c in chunks:
                assert out.get(c[0], c) == c, (out[c[0]], c)
                out[c[0]] = c
    return [out[k] for k in sorted(out)]

tax = rows(6, (5, 10, 25, 50), lambda c: None not in c)
eic = rows(10, (49, 50), lambda c: True)
for name, r in (("tax", tax), ("eic", eic)):
    json.dump(r, open(f"{sys.argv[2]}/{name}-table-2025.json", "w"), separators=(",", ":"))
    gaps = [(a[1], b[0]) for a, b in zip(r, r[1:]) if a[1] != b[0]]
    print(name, len(r), "first", r[0], "last", r[-1], "gaps", gaps)
