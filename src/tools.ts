import {
  browserRegion,
  calculate,
  currencies,
  makeMoney,
  rememberCurrency,
} from "./money.ts";

const form = document.querySelector<HTMLFormElement>("[data-calculator]")!;
const result = form.querySelector("output")!;
const selector = form.querySelector("select")!;
const fields = Array.from(form.querySelectorAll("input"));
const samples = fields.map((field) => Number(field.defaultValue));
const region = browserRegion();
let money = makeMoney(region);
const hasEdits = () =>
  fields.some((field) => field.value !== field.defaultValue);

function updateResult() {
  const values = fields.map((field) => {
    const value = field.hasAttribute("data-months")
      ? money.months(field.value)
      : money.parse(field.value);
    field.setAttribute("aria-invalid", String(Number.isNaN(value)));
    return value;
  });
  result.textContent = calculate(form.dataset.calculator!, values, money);
}

function showExample() {
  selector.value = money.code;
  fields.forEach((field, i) => {
    const months = field.hasAttribute("data-months");
    field.inputMode = months || money.digits === 0 ? "numeric" : "decimal";
    field.defaultValue = field.value = months
      ? String(samples[i])
      : money.input(samples[i]);
  });
  document.querySelectorAll<HTMLElement>("[data-example]").forEach((el) => {
    const amount = Number(el.dataset.example);
    el.textContent = money.format(
      money.sample(amount),
      Number.isInteger(amount),
    );
  });
  updateResult();
}

selector.replaceChildren(
  ...currencies.map((c) => new Option(c.code + " · " + c.name, c.code)),
);
selector.addEventListener("change", () => {
  if (selector.value === money.code) return;
  if (
    hasEdits() &&
    !window.confirm(
      "Changing currency clears your entries and loads a new example. Continue?",
    )
  ) {
    selector.value = money.code;
    return;
  }
  money = makeMoney({ ...region, code: selector.value });
  rememberCurrency(money.code);
  showExample();
});
// A cached page may predate a currency choice on another tool. Keep any
// unfinished calculations in their original currency when navigating back.
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return;
  const preferred = browserRegion();
  if (!hasEdits() && preferred.code !== money.code) {
    money = makeMoney(preferred);
    showExample();
  } else {
    selector.value = money.code;
    updateResult();
  }
});
form.addEventListener("input", updateResult);
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("reset", (event) => {
  event.preventDefault();
  showExample();
});
showExample();
