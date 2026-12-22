import { blankInput, blankW2, type Dependent, type TaxInput } from "@/tax/input";
import { usd } from "@/tax/money";

/** Invented people. The 900-series numbers below are never issued by the Social Security Administration. */
export const kid = (id: string, first: string, born: string, o: Partial<Dependent> = {}): Dependent => ({ id, first, last: "Sample", ssn: "90011000" + (id.length % 10), born, relation: "child", validSsn: true, citizenOrResident: true, months: 12, livedInUs: true, student: false, disabled: false, selfSupporting: false, youSupport: true, income: 0, filesJointly: false, claimedByOther: false, ...o });
export const base = (f: (i: TaxInput) => void): TaxInput => {
  const i = blankInput(2025);
  i.you = { first: "Dana Q", last: "Sample", ssn: "900110001", born: "1980-04-02", validSsn: true, occupation: "Machinist" };
  i.address = { street: "12 Placeholder Lane", apt: "", city: "Anytown", state: "OH", zip: "45000" };
  i.usHomeOverHalf = true;
  f(i);
  return i;
};
export const w2 = (id: string, employer: string, wages: number, fed: number, o: Partial<TaxInput["w2"][number]> = {}) => ({ ...blankW2(id), employer, wages: usd(wages), fedTax: usd(fed), ssWages: usd(wages), ssTax: usd(wages * 0.062), medWages: usd(wages), medTax: usd(wages * 0.0145), ...o });

/** One of nearly everything, so every form gets exercised. */
export const kitchenSink = base((i) => {
  i.status = "mfj";
  i.spouse = { first: "Riley", last: "Sample", ssn: "900110002", born: "1982-01-20", validSsn: true, occupation: "Teacher" };
  i.w2 = [w2("a", "Acme Tool & Die", 92450.4, 9000, { stateTax: usd(3500), overtime: usd(3000), box12: [{ code: "D", amount: usd(4000) }, { code: "W", amount: usd(1500) }], careBenefits: usd(2000) }), w2("b", "Anytown Schools", 51000, 4000, { owner: "spouse", stateTax: usd(1900) })];
  i.dependents = [kid("k1", "Ari", "2014-05-01", { careCost: usd(3200) }), kid("k22", "Bo", "2018-02-01", { careCost: usd(4100) }), kid("k333", "Cam", "2005-08-01", { student: true })];
  i.careProviders = [{ name: "Bright Days Care", address: "5 Placeholder Ave, Anytown OH", tin: "00-1234567", paid: usd(7300) }];
  i.int = [{ id: "i", owner: "you", payer: "First Example Bank", interest: usd(1812.33), bondInterest: 0, penalty: usd(12), fedTax: 0, foreignTax: 0, taxExempt: 0, privateActivity: 0, premium: 0, stateTax: 0 }];
  i.div = [{ id: "d", owner: "you", payer: "Example Index Fund", ordinary: usd(2210), qualified: usd(1900), gains: usd(420), sec1250: 0, collectibles: 0, sec1202: 0, fedTax: 0, reit: usd(150), foreignTax: usd(31), exempt: 0, privateActivity: 0, nondividend: 0, stateTax: 0 }];
  const s = { owner: "you" as const, docId: "b", acquired: "03/01/2025", sold: "09/12/2025", onForm: true, digital: false };
  i.sales = [
    { ...s, id: "1", what: "40 sh EXAMPLE CO", long: false, basisReported: true, proceeds: usd(4100), cost: usd(3600), adjust: 0, code: "" },
    { ...s, id: "2", what: "10 sh WASHED INC", long: false, basisReported: true, proceeds: usd(900), cost: usd(1300), adjust: usd(150), code: "W" },
    { ...s, id: "3", what: "25 sh OLD STOCK", acquired: "05/02/2009", long: true, basisReported: false, proceeds: usd(8000), cost: usd(2500), adjust: 0, code: "" },
  ];
  i.studentLoan = usd(900);
  i.educator.spouse = usd(300);
  i.hsa.you = { coverage: "family", months: 12, eligibleInDecember: true, own: usd(1000), withdrawn: usd(600), medical: usd(600), exempt: false };
  i.carLoans = [{ vin: "1HGCM82633A004352", interest: usd(1450) }];
  i.itemized.realEstate = usd(8200);
  i.itemized.mortgages = [{ id: "m", lender: "Example Mortgage", interest: usd(21000), points: 0, balance: usd(380000), before2017: false, on1098: true }];
  i.itemized.cash = usd(2600);
  i.students = [{ id: "s", who: "k333", school: "Anytown State University", schoolEin: "00-7654321", got1098T: true, tuition: usd(8000), books: usd(600), scholarships: usd(1500), halfTime: true, degree: true, finishedFour: false, usedFour: false, felony: false }];
});
export const lowPay = base((i) => { i.status = "hoh"; i.w2 = [w2("a", "Corner Grocery", 21500, 400, { box12: [{ code: "AA", amount: usd(600) }] })]; i.dependents = [kid("k1", "Ari", "2014-05-01"), kid("k22", "Bo", "2005-02-01", { student: true })]; });
export const highPay = base((i) => { i.w2 = [w2("a", "Acme One", 180000, 30000, { medTax: usd(2610) }), w2("b", "Acme Two", 90000, 15000)]; i.int = kitchenSink.int; i.div = [{ ...kitchenSink.div[0], ordinary: usd(9000), qualified: usd(8000) }]; });
