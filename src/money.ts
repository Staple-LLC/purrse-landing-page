import currencies from "./currencies.json" with { type: "json" };

export { currencies };
const byCode = new Map(currencies.map((c) => [c.code, c]));
const storageKey = "purrse.exampleCurrency";

export function chooseRegion(
  language: string,
  selection: string | null = null,
) {
  let locale = "en-US";
  let detected;
  try {
    const browser = new Intl.Locale(language);
    locale = browser.toString();
    const region = browser.region || browser.maximize().region;
    detected = currencies.find((c) => region && c.regions.includes(region));
  } catch {
    // Keep the same usable fallback as the pre-rendered example.
  }
  const code =
    selection && byCode.has(selection) ? selection : (detected?.code ?? "USD");
  return { code, locale };
}

export function browserRegion() {
  let selection = null;
  try {
    selection = sessionStorage.getItem(storageKey);
  } catch {
    // Storage can be disabled in private browsing.
  }
  return chooseRegion(navigator.language, selection);
}

export function rememberCurrency(code: string) {
  if (!byCode.has(code)) return;
  try {
    sessionStorage.setItem(storageKey, code);
  } catch {
    // The selection still works for the current page.
  }
}

export function makeMoney({ code, locale }: ReturnType<typeof chooseRegion>) {
  const { digits, ten } = byCode.get(code)!;
  const factor = 10 ** digits;
  const number = new Intl.NumberFormat(locale);
  const parts = number.formatToParts(12345.6);
  const decimal = parts.find((p) => p.type === "decimal")!.value;
  const group = parts.find((p) => p.type === "group")?.value;
  const numerals = Array.from({ length: 10 }, (_, i) => number.format(i));
  const latin = (value: string) =>
    Array.from(value.trim(), (d) => {
      const i = numerals.indexOf(d);
      return i < 0 ? d : String(i);
    }).join("");
  const editable = new Intl.NumberFormat(locale, {
    useGrouping: false,
    maximumFractionDigits: digits,
  });
  const currency = (min: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: min,
      maximumFractionDigits: digits,
    });
  const precise = currency(digits);
  const compact = currency(0);
  const format = (minor: number, short = false) => {
    const value = (short ? compact : precise).format(minor / factor);
    return code === "MYR" ? value.replace(/^RM\s*(?=\d)/, "RM ") : value;
  };
  // Scale illustrative amounts only. Values typed into the tools never pass through this.
  const sample = (value: number) => Math.round((value * ten * factor) / 10);
  const input = (value: number) => editable.format(sample(value) / factor);

  function parse(text: string): number {
    let value = latin(text);
    if (group && !group.trim())
      value = value.replace(/[ \u00a0\u202f]/g, group);
    const [whole, fraction, extra] = value.split(decimal);
    if (
      extra !== undefined ||
      (fraction !== undefined &&
        (!/^\d+$/.test(fraction) || fraction.length > digits))
    )
      return NaN;
    let units = whole || (fraction ? "0" : "");
    // Only accept grouping that round-trips in this locale. Never turn 12,50 into 1250.
    if (group && units.includes(group)) {
      const raw = units.split(group).join("");
      if (
        !/^\d{1,10}$/.test(raw) ||
        latin(number.format(Number(raw))) !== units
      )
        return NaN;
      units = raw;
    }
    if (!/^\d{1,10}$/.test(units)) return NaN;
    return Number(units + (fraction ?? "").padEnd(digits, "0"));
  }

  function months(text: string) {
    const value = latin(text);
    return /^[1-9]\d{0,2}$/.test(value) ? Number(value) : NaN;
  }
  return { code, digits, format, sample, input, parse, months };
}

export function calculate(
  tool: string,
  values: number[],
  money: ReturnType<typeof makeMoney>,
) {
  const [first, second, third] = values;
  if (values.some(Number.isNaN)) {
    return (
      "Use amounts like " +
      money.input(12.5) +
      ". Enter 0 for unused amounts." +
      (tool === "save" ? " Months must be 1 to 999." : "")
    );
  }
  if (tool === "save") {
    return second >= first
      ? "Goal reached!"
      : money.format(Math.ceil((first - second) / third)) +
          " to save each month";
  }
  const spent = values.slice(1).reduce((total, v) => total + v, 0);
  const remaining = first - spent;
  return (
    (tool === "spend" ? money.format(spent) + " spent · " : "") +
    money.format(Math.abs(remaining)) +
    (remaining < 0
      ? " over budget"
      : tool === "spend"
        ? " left today"
        : " left this month")
  );
}
