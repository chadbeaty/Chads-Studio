import { describe, expect, it } from "vitest";
import { changePass, createHeader, newRecoveryKey, open, pack, seal, toBytes, toText, unlock, unpack, weak, type Header } from "@/vault/crypto";

describe("vault", () => {
  const pass = "lantern orbit maple river", rec = newRecoveryKey();
  it("opens with the passphrase or the recovery key, and nothing else", async () => {
    const { header, key } = await createHeader(pass, rec, 1000), s = await seal(key, "state", toBytes("wages 48210.33"));
    expect(toText(await open((await unlock(header, pass))!, "state", s))).toBe("wages 48210.33");
    expect(toText(await open((await unlock(header, rec.toLowerCase().replaceAll("-", " "), "recovery"))!, "state", s))).toBe("wages 48210.33");
    expect(await unlock(header, pass + "x")).toBeNull();
    await expect(open(key, "other", s)).rejects.toThrow();
    expect(new TextDecoder("latin1").decode(s.data)).not.toContain("48210");
  });
  it("changes the passphrase without touching the data", async () => {
    const { header, key } = await createHeader(pass, rec, 1000), s = await seal(key, "a", toBytes("x")), next = (await changePass(header, rec, "recovery", "a brand new phrase"))!;
    expect(await unlock(next, pass)).toBeNull();
    expect(toText(await open((await unlock(next, "a brand new phrase"))!, "a", s))).toBe("x");
  });
  it("survives a backup round trip", async () => {
    const { header } = await createHeader(pass, rec, 1000);
    expect(await unlock(unpack<Header>(pack(header)), pass)).not.toBeNull();
  });
  it("turns away easy passphrases", () => { expect(weak("short")).toBeTruthy(); expect(weak("password12345")).toBeTruthy(); expect(weak(pass)).toBeNull(); expect(rec).toMatch(/^([A-Z2-9]{5}-){4}[A-Z2-9]{5}$/); });
});
