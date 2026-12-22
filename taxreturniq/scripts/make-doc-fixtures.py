"""Builds pretend tax papers for the reading tests. Every name and number is invented; 900-series SSNs are never issued.
Usage: python3 make-doc-fixtures.py <dir with IRS PDFs> tests/fixtures/docs   (needs pypdf, reportlab, pillow, pdftoppm)"""
import os, random, subprocess, sys
import pypdf
from PIL import Image, ImageFilter
from reportlab.pdfgen import canvas
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)

def fill(form, page, values, checks, name):
    r = pypdf.PdfReader(f"{src}/{form}.pdf"); w = pypdf.PdfWriter(clone_from=r)
    for i in reversed(range(len(w.pages))):
        if i != page: del w.pages[i]
    if "/XFA" in w._root_object["/AcroForm"]: del w._root_object["/AcroForm"]["/XFA"]
    p = w.pages[0]
    for a in p["/Annots"]:
        a = a.get_object(); t = a.get("/T")
        if t in values: w.update_page_form_field_values(p, {t: values[t]}, auto_regenerate=False)
        if t in checks:
            on = [k for k in a["/AP"]["/N"] if k != "/Off"][0]
            a[pypdf.generic.NameObject("/AS")] = pypdf.generic.NameObject(on); a[pypdf.generic.NameObject("/V")] = pypdf.generic.NameObject(on)
    w.compress_identical_objects(remove_identicals=True, remove_orphans=True)
    w.write(f"{out}/{name}")

f = lambda n, v: {f"f2_{int(n):02d}[0]" if n is not None else "": v}
def fields(d, pad=True): return {(f"f2_{k:02d}[0]" if pad else f"f2_{k}[0]"): v for k, v in d.items()}

fill("fw2.2025", 3, fields({1: "900-11-0001", 2: "00-1234567", 3: "Acme Tool and Die\n1 Factory Rd\nAnytown OH 45000", 5: "Dana Q", 6: "Sample", 8: "12 Placeholder Lane", 9: "48210.33", 10: "4120.00", 11: "51210.33", 12: "3175.04", 13: "51210.33", 14: "742.55", 20: "D", 21: "3000.00", 22: "DD", 23: "7421.18", 24: "TT", 25: "1240.50", 29: "OH", 30: "00-000000", 33: "48210.33", 35: "1402.77"}), ["c2_3[0]"], "w2-irs-fillable.pdf")
fill("f1099int", 3, fields({1: "First Example Bank\n9 Money St\nAnytown OH", 2: "00-7654321", 3: "900-11-0001", 4: "Dana Q Sample", 9: "312.45", 10: "18.00", 12: "0.00"}, False), [], "1099-int.pdf")
fill("f1099div", 3, fields({2: "Example Index Fund", 3: "00-2222222", 4: "900-11-0001", 5: "Dana Q Sample", 9: "2210.18", 10: "1900.02", 11: "420.00", 19: "150.10", 21: "31.44"}, False), [], "1099-div.pdf")
fill("f1099r", 3, fields({1: "Example Retirement Trust", 9: "00-3333333", 10: "900-11-0001", 11: "Dana Q Sample", 19: "18000.00", 20: "18000.00", 22: "1800.00", 25: "7"}, False), ["c2_4[0]"], "1099-r.pdf")
fill("f1098t", 2, fields({1: "Anytown State University", 9: "00-7654321", 10: "900-11-0004", 11: "Cam Sample", 19: "8000.00", 21: "1500.00"}, False), [], "1098-t.pdf")

# A payroll-company layout: four small copies on one page, labels above values.
def payroll(path, jobs):
    c = canvas.Canvas(path, pagesize=(612, 792))
    for j in jobs:
        for ox, oy in ((30, 770), (320, 770), (30, 385), (320, 385)):
            def box(x, y, label, val="", w=130):
                c.setLineWidth(.4); c.rect(ox + x, oy - y - 22, w, 22); c.setFont("Helvetica", 5.5); c.drawString(ox + x + 2, oy - y - 6, label)
                c.setFont("Courier", 8); c.drawRightString(ox + x + w - 4, oy - y - 18, val)
            c.setFont("Helvetica-Bold", 8); c.drawString(ox, oy + 4, "2025 W-2 and EARNINGS SUMMARY"); c.setFont("Helvetica", 6); c.drawString(ox + 160, oy + 4, "Wage and Tax Statement")
            for i, (l, v) in enumerate([("1  Wages, tips, other comp.", j[2]), ("2  Federal income tax withheld", j[3]), ("3  Social security wages", j[4]), ("4  Social security tax withheld", j[5]), ("5  Medicare wages and tips", j[6]), ("6  Medicare tax withheld", j[7])]):
                box((i % 2) * 130, 10 + (i // 2) * 22, l, v)
            box(0, 76, "c  Employer's name, address, and ZIP code", "", 260); c.setFont("Courier", 8); c.drawString(ox + 6, oy - 94, j[0])
            box(0, 98, "b  Employer's FED ID number", j[1]); box(130, 98, "a  Employee's SSA number", "XXX-XX-0001")
            box(0, 120, "7  Social security tips"); box(130, 120, "8  Allocated tips")
            box(0, 142, "10 Dependent care benefits", j[8]); box(130, 142, "11 Nonqualified plans"); box(0, 164, "14 Other", ""); box(130, 164, "12a See instructions for box 12", "")
            c.setFont("Courier", 8); c.drawString(ox + 134, oy - 182, j[10]); c.drawRightString(ox + 256, oy - 182, j[11])
            c.drawString(ox + 4, oy - 182, "OT PREM"); c.drawRightString(ox + 126, oy - 182, j[12])
            box(0, 186, "15 State/Employer's state ID no.", "OH 00-000"); box(130, 186, "16 State wages, tips, etc.", j[2]); box(0, 208, "17 State income tax", j[9]); box(130, 208, "18 Local wages, tips, etc."); box(0, 230, "19 Local income tax", "210.00"); box(130, 230, "20 Locality name")
            c.setFont("Helvetica", 6); c.drawString(ox + 2, oy - 266, "e/f Employee's name, address and ZIP code"); c.setFont("Courier", 8); c.drawString(ox + 6, oy - 278, "DANA Q SAMPLE"); c.drawString(ox + 6, oy - 288, "12 PLACEHOLDER LANE"); c.drawString(ox + 6, oy - 298, "ANYTOWN OH 45000")
        c.showPage()
    c.save()
A = ("ACME PAYROLL WIDGETS LLC", "00-1111111", "63,118.92", "6,204.11", "66,118.92", "4,099.37", "66,118.92", "958.72", "2,000.00", "1,911.05", "W", "1500.00", "2210.40")
B = ("SECOND SHIFT BAKERY INC", "00-2222222", "12,400.00", "610.00", "12,400.00", "768.80", "12,400.00", "179.80", "", "240.00", "W", "1500.00", "2210.40")
payroll(f"{out}/w2-payroll-4up.pdf", [A]); payroll(f"{out}/w2-two-jobs.pdf", [A, B])

# The made-up W-2 people can try the app with.
os.makedirs("public/sample", exist_ok=True)
payroll("public/sample/w2.pdf", [("SAMPLE MACHINE WORKS", "00-3456789", "44,218.92", "2,604.11", "46,218.92", "2,865.57", "46,218.92", "670.17", "", "1,311.05", "D", "2000.00", "1860.00")])

# A brokerage statement: several forms in one file, values on the same line as labels.
c = canvas.Canvas(f"{out}/brokerage.pdf", pagesize=(612, 792))
def rows(title, rs, y):
    c.setFont("Helvetica-Bold", 10); c.drawString(40, y, title); y -= 16; c.setFont("Helvetica", 8)
    for l, v in rs: c.drawString(46, y, l); c.drawRightString(330, y, v); y -= 13
    return y - 14
c.setFont("Helvetica-Bold", 12); c.drawString(40, 750, "Example Brokerage LLC   2025 Tax Reporting Statement")
y = rows("Form 1099-DIV 2025 Dividends and Distributions", [("1a Total ordinary dividends", "1,204.55"), ("1b Qualified dividends", "1,010.20"), ("2a Total capital gain distributions", "88.10"), ("3 Nondividend distributions", "0.00"), ("4 Federal income tax withheld", "0.00"), ("5 Section 199A dividends", "42.00"), ("7 Foreign tax paid", "12.31")], 720)
y = rows("Form 1099-INT 2025 Interest Income", [("1 Interest income", "301.77"), ("2 Early withdrawal penalty", "0.00"), ("3 Interest on U.S. Savings Bonds and Treasury obligations", "55.00"), ("4 Federal income tax withheld", "0.00")], y)
c.showPage(); c.setFont("Helvetica-Bold", 12); c.drawString(40, 750, "Form 1099-B 2025 Proceeds from Broker and Barter Exchange Transactions")
c.setFont("Helvetica", 8); c.drawString(40, 720, "Summary: see the totals below. Proceeds, cost basis, wash sale loss disallowed, net gain or loss")
c.drawString(40, 700, "Total short-term transactions, basis is reported to the IRS (covered)"); c.drawRightString(400, 700, "5,000.00"); c.drawRightString(460, 700, "4,900.00"); c.drawRightString(520, 700, "150.00")
c.save()

# A phone photo of the IRS-style W-2: flattened, tilted a touch, uneven light, noise, JPEG.
subprocess.run(["pdftoppm", "-r", "220", "-png", "-singlefile", f"{out}/w2-irs-fillable.pdf", "/tmp/w2photo"], check=True)
im = Image.open("/tmp/w2photo.png").convert("RGB"); im = im.crop((60, 60, im.width - 40, im.height // 2 + 40)).rotate(0.7, expand=True, fillcolor=(214, 208, 196)).filter(ImageFilter.GaussianBlur(0.7))
random.seed(4); px = im.load()
for yy in range(im.height):
    for xx in range(im.width):
        s = 0.80 + 0.18 * xx / im.width - random.random() * 0.05; px[xx, yy] = tuple(int(v * s) for v in px[xx, yy])
im.save(f"{out}/w2-photo.jpg", quality=72)
os.remove("/tmp/w2photo.png")
