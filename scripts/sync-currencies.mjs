// Refresh on macOS alongside the mobile checkout when Purrse adds a currency.
// The generated file is committed so builds never depend on Swift or the app.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { currencyDigits } from "../../purrse/src/domain/money.ts";
import { exampleUnits } from "../../purrse/src/domain/example-amounts.ts";

const names = JSON.parse(
  readFileSync(
    new URL(
      "../../purrse/src/features/region/currency-names.json",
      import.meta.url,
    ),
    "utf8",
  ),
);
const regions = execFileSync(
  "swift",
  [
    "-e",
    `
import Foundation
for region in Locale.Region.isoRegions {
    if let currency = Locale(identifier: "en_" + region.identifier).currency {
        print(region.identifier, currency.identifier)
    }
}
`,
  ],
  { encoding: "utf8" },
)
  .trim()
  .split("\n")
  .sort()
  .map((line) => line.split(" "));

const currencies = Object.entries(names).map(([code, name]) => {
  const digits = currencyDigits(code);
  // Fictional sample scale, not FX. Keep every worked example exact, even for yen.
  const lunch = ["MYR", "USD"].includes(code) ? 12.5 : exampleUnits(12, code);
  const step = digits === 0 ? 20 : 1;
  const ten = Math.max(1, Math.round((lunch * 0.8) / step)) * step;
  return {
    code,
    name,
    digits,
    ten,
    regions: regions.filter(([, c]) => c === code).map(([r]) => r),
  };
});
writeFileSync(
  new URL("../src/currencies.json", import.meta.url),
  "[\n" + currencies.map((c) => "  " + JSON.stringify(c)).join(",\n") + "\n]\n",
);
