import { describe, it, expect } from "vitest";
import en_common from "./en/common.json";
import zh_common from "./zh-CN/common.json";
import en_vk from "./en/virtualKeys.json";
import zh_vk from "./zh-CN/virtualKeys.json";

function leafKeys(obj: Record<string, unknown>, prefix = ""): Set<string> {
  const out = new Set<string>();
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object") {
      for (const sub of leafKeys(v as Record<string, unknown>, full)) out.add(sub);
    } else {
      out.add(full.replace(/_(one|other|zero|few|many)$/, ""));
    }
  }
  return out;
}

describe("i18n catalog parity (en vs zh-CN)", () => {
  const cases = [
    { ns: "common", en: en_common, zh: zh_common },
    { ns: "virtualKeys", en: en_vk, zh: zh_vk },
  ];

  for (const { ns, en, zh } of cases) {
    const enKeys = leafKeys(en as Record<string, unknown>);
    const zhKeys = leafKeys(zh as Record<string, unknown>);

    it(`${ns}: every en key has a zh-CN translation`, () => {
      const missing = [...enKeys].filter((k) => !zhKeys.has(k));
      expect(missing, `missing zh-CN keys in ${ns}: ${missing.join(", ")}`).toEqual([]);
    });

    it(`${ns}: no orphan zh-CN keys`, () => {
      const orphan = [...zhKeys].filter((k) => !enKeys.has(k));
      expect(orphan, `orphan zh-CN keys in ${ns}: ${orphan.join(", ")}`).toEqual([]);
    });
  }
});
