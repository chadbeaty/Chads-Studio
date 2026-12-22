"""Builds synthetic households and their 2025 results from PSL Tax-Calculator (public domain), an independent model.
Usage: pip install taxcalc; python3 make-crosscheck.py tests/fixtures/crosscheck-2025.json
No real taxpayer data. The app's engine never uses this package; it's only a second opinion for tests."""
import json, random, sys
import pandas as pd
import taxcalc as tc

random.seed(2025)
N = 700
ST = {1: "single", 2: "mfj", 4: "hoh"}
rows, cases = [], []
def amt(p, lo, hi): return random.randrange(lo, hi) if random.random() < p else 0
for n in range(1, N + 1):
    mars = random.choice([1, 1, 2, 2, 2, 4])
    band = random.choice([(8000, 35000), (15000, 60000), (40000, 120000), (90000, 260000), (200000, 700000)])
    old = random.random() < 0.2
    age = random.randint(66, 80) if old else random.randint(26, 62)
    sage = (random.randint(66, 80) if old else random.randint(26, 62)) if mars == 2 else 0
    kids = random.choice([0, 1, 2, 3, 4]) if mars != 1 else 0
    if mars == 4 and kids == 0: kids = 1
    if old and mars != 4: kids = 0
    ages = [random.randint(1, 16) for _ in range(kids)]
    wp = random.randrange(*band) if not old or random.random() < 0.3 else 0
    ws = random.randrange(*band) if mars == 2 and random.random() < 0.6 and not (old and wp == 0) else 0
    over = amt(0.25, 500, 9000) if wp > 12000 else 0
    tips = amt(0.12, 500, 9000) if wp > 12000 else 0
    big = random.random() < 0.3
    qd = amt(0.3, 50, 9000)
    c = dict(status=ST[mars], age=age, spouseAge=sage, kidAges=ages, wages=wp, spouseWages=ws, overtime=over, tips=tips,
        interest=amt(0.5, 10, 6000), qualified=qd, ordinary=qd + (amt(0.5, 10, 2000) if qd else 0),
        shortGain=random.choice([0, 0, 0, random.randrange(-6000, 6000)]), longGain=random.choice([0, 0, random.randrange(-8000, 60000)]),
        pension=amt(0.8, 3000, 60000) if old else 0, benefits=amt(0.9, 8000, 45000) if old else 0, unemployment=amt(0.08, 1000, 12000),
        studentLoan=0 if old else amt(0.25, 100, 3500), carInterest=amt(0.15, 200, 6000),
        care=amt(0.5, 500, 9000) if any(a < 13 for a in ages) else 0,
        medical=amt(0.2, 500, 20000), stateTax=int((wp + ws) * 0.04), realEstate=amt(0.6, 2000, 16000) if big else 0,
        mortgage=amt(0.9, 4000, 30000) if big else 0, charity=amt(0.4, 100, 9000))
    # Tax-Calculator wants the interest after limits, so keep it where the income limit can't bite. engine.test.ts covers the limit.
    gross = wp + ws + sum(c[k] for k in ("interest", "ordinary", "pension", "benefits", "unemployment")) + max(0, c["shortGain"]) + max(0, c["longGain"])
    if gross > (165000 if mars == 2 else 82000): c["studentLoan"] = 0
    cases.append(c)
    tot = 1 + (mars == 2) + kids
    rows.append(dict(RECID=n, MARS=mars, FLPDYR=2025, age_head=age, age_spouse=sage, XTOT=tot, n24=kids, EIC=min(kids, 3), nu18=kids,
        nu06=sum(a < 6 for a in ages), nu13=sum(a < 13 for a in ages), elderly_dependents=0, n1820=0, n21=tot - kids,
        f2441=sum(a < 13 for a in ages), e00200p=wp, e00200s=ws, e00200=wp + ws, overtime_income=over, tip_income=tips,
        e00300=c["interest"], e00600=c["ordinary"], e00650=qd, p22250=c["shortGain"], p23250=c["longGain"],
        e01500=c["pension"], e01700=c["pension"], e02400=c["benefits"], e02300=c["unemployment"], e03210=min(2500, c["studentLoan"]), auto_loan_interest=c["carInterest"],
        e32800=c["care"], e17500=c["medical"], e18400=c["stateTax"], e18500=c["realEstate"], e19200=c["mortgage"], e19800=c["charity"]))
rec = tc.Records(data=pd.DataFrame(rows), start_year=2025, gfactors=None, weights=None)
pol = tc.Policy()
# Everyone claims what they're owed (the model otherwise assumes some don't).
pol.implement_reform({"eitc_claim_prob_scale": {2025: 9e99}, "actc_claim_prob_scale": {2025: 9e99}})
calc = tc.Calculator(policy=pol, records=rec)
calc.advance_to_year(2025); calc.calc_all()
g = lambda v: [round(float(x), 2) for x in calc.array(v)]
out = {k: g(v) for k, v in dict(agi="c00100", taxable="c04800", standard="standard", itemized="c04470", amt="c09600", tax="iitax", eic="eitc", ctc="c07220", actc="c11070", care="c07180", niit="niit", amc="ptax_amc").items()}
for n, c in enumerate(cases): c["want"] = {k: out[k][n] for k in out}
json.dump(cases, open(sys.argv[1], "w"), separators=(",", ":"))
print(len(cases), cases[0])
