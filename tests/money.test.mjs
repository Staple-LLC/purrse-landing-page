import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculate,
  chooseRegion,
  currencies,
  makeMoney,
  browserRegion,
  rememberCurrency,
} from "../src/money.ts";

test("region defaults cover different markets and keep currency separate from number formatting", () => {
  for (const [language, expected] of Object.entries({
    "en-US": "USD",
    "en-GB": "GBP",
    "ms-MY": "MYR",
    "en-SG": "SGD",
    "ja-JP": "JPY",
    "ar-KW": "KWD",
    "de-DE": "EUR",
    "hi-IN": "INR",
    "zh-Hant-TW": "TWD",
    "fr-CA": "CAD",
    "en-AU": "AUD",
    "pt-BR": "BRL",
    ko: "KRW",
    "en-AQ": "USD",
    invalid_input: "USD",
  }))
    assert.equal(chooseRegion(language).code, expected, language);
  assert.deepEqual(chooseRegion("de-DE", "JPY"), {
    code: "JPY",
    locale: "de-DE",
  });
  assert.equal(chooseRegion("en-GB", "xyz").code, "GBP");
});

test("the only remembered value is a valid currency, and disabling tab storage still permits calculations", () => {
  const entries = new Map();
  const original = Object.getOwnPropertyDescriptor(
    globalThis,
    "sessionStorage",
  );
  try {
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: {
        getItem: (key) => entries.get(key),
        setItem: (key, val) => entries.set(key, val),
      },
    });
    rememberCurrency("JPY");
    rememberCurrency("1234.56");
    assert.deepEqual([...entries.values()], ["JPY"]);
    assert.equal(browserRegion().code, "JPY");
    Object.defineProperty(globalThis, "sessionStorage", {
      get() {
        throw Error("Blocked");
      },
    });
    rememberCurrency("GBP");
    assert.deepEqual(browserRegion(), chooseRegion(navigator.language));
  } finally {
    if (original) Object.defineProperty(globalThis, "sessionStorage", original);
    else delete globalThis.sessionStorage;
  }
});

test("all mobile currencies round-trip every worked example down to the smallest unit", () => {
  assert.equal(currencies.length, 155);
  assert.equal(new Set(currencies.map((c) => c.code)).size, currencies.length);
  const regions = currencies.flatMap((c) => c.regions);
  assert.equal(new Set(regions).size, regions.length);
  for (const { code, digits } of currencies) {
    const m = makeMoney({ code, locale: "en-US" });
    const amounts = [
      0, 1.5, 6, 8, 12.5, 15, 18.5, 20, 38.5, 41.5, 50, 60, 100, 150, 180, 300,
      350, 400, 450, 600, 650, 900, 950, 1200, 1350, 2650, 3500,
    ];
    for (const n of amounts)
      assert.equal(m.parse(m.input(n)), m.sample(n), code);
    assert.equal(
      m.sample(18.5) + m.sample(8) + m.sample(15),
      m.sample(41.5),
      code,
    );
    assert.equal(
      m.sample(3500) - m.sample(2650) - m.sample(400),
      m.sample(450),
      code,
    );
    assert.equal((m.sample(1200) - m.sample(300)) / 6, m.sample(150), code);
    assert.equal(m.parse("1"), 10 ** digits, code);
    assert.equal(m.parse("1." + "1".repeat(digits + 1)), NaN, code);
  }
});

test("input follows the local decimal key, thousands groups and numerals", () => {
  const euro = makeMoney(chooseRegion("de-DE"));
  assert.equal(euro.parse("1.250,80"), 125080);
  assert.equal(euro.parse("3.50"), NaN);
  assert.equal(makeMoney(chooseRegion("fr-FR")).parse("1 234,50"), 123450);
  assert.equal(
    makeMoney(chooseRegion("en-IN")).parse("12,34,567.89"),
    123456789,
  );
  const kwd = makeMoney(chooseRegion("ar-KW-u-nu-arab"));
  assert.equal(kwd.parse("١٢٫٠٠٥"), 12005);
  assert.equal(kwd.months("١٢"), 12);
  const usd = makeMoney(chooseRegion("en-US"));
  for (const invalid of [
    "",
    "-10",
    "1e3",
    "1,00",
    "12,50",
    "1,23,456",
    "1.000",
    "abc",
    "3..2",
    "12345678901",
  ])
    assert.equal(usd.parse(invalid), NaN, invalid);
  for (const invalid of ["0", "2.5", "-1", "1000", ""])
    assert.equal(usd.months(invalid), NaN, invalid);
});

test("lunch example retains the ringgit price and the USD launch demo", () => {
  const ringgit = makeMoney(chooseRegion("en-MY"));
  const usd = makeMoney(chooseRegion("en-US"));
  assert.equal(ringgit.format(ringgit.sample(12.5)), "RM 12.50");
  assert.equal(usd.format(usd.sample(12.5)), "$12.50");
});

test("budgets and spending totals use integer minor units, even over budget", () => {
  const usd = makeMoney(chooseRegion("en-US"));
  assert.equal(calculate("budget", [30, 10, 20], usd), "$0.00 left this month");
  assert.equal(
    calculate("spend", [6000, 1850, 800, 1500, 0], usd),
    "$41.50 spent · $18.50 left today",
  );
  assert.equal(
    calculate("spend", [6000, 3850, 800, 1500, 0], usd),
    "$61.50 spent · $1.50 over budget",
  );
  assert.equal(calculate("budget", [1200, 1600], usd), "$4.00 over budget");
  assert.match(
    calculate("save", [500, 0, NaN], usd),
    /Months must be 1 to 999/,
  );
});

test("savings instalments round up for zero, two and three decimal places", () => {
  for (const code of ["JPY", "USD", "KWD"]) {
    const m = makeMoney({ code, locale: "en-US" });
    const one = m.parse("1");
    assert.equal(
      calculate("save", [one, 0, 3], m),
      m.format(Math.ceil(one / 3)) + " to save each month",
    );
    assert.equal(calculate("save", [one, one, 3], m), "Goal reached!");
  }
});
