// All amounts stay in the browser. Work in whole sen, including rounding up instalments.
const form = document.querySelector<HTMLFormElement>("[data-calculator]")!;
const result = form.querySelector("output")!;
const fields = Array.from(form.querySelectorAll("input"));
const money = new Intl.NumberFormat("en-MY", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
function calculate() {
  const values = fields.map((field) => {
    const value = field.value.trim();
    const months = field.name === "months";
    const valid = months
      ? /^[1-9]\d{0,2}$/.test(value)
      : /^(?:\d{1,9}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{1,2})?$/.test(value);
    field.setAttribute("aria-invalid", String(!valid));
    return valid
      ? Math.round(Number(value.replaceAll(",", "")) * (months ? 1 : 100))
      : NaN;
  });
  const [first, second, third] = values;
  if (values.some(Number.isNaN)) {
    result.textContent =
      "Use amounts like 12.50 or 1,200. Enter 0 for unused amounts." +
      (form.dataset.calculator === "save" ? " Months must be 1 to 999." : "");
    return;
  }
  const rm = (sen: number) => "RM " + money.format(Math.abs(sen) / 100);
  const balance = first - values.slice(1).reduce((total, v) => total + v, 0);
  switch (form.dataset.calculator) {
    case "save":
      result.textContent =
        second >= first
          ? "Goal reached!"
          : rm(Math.ceil((first - second) / third)) + " to save each month";
      break;
    case "spend":
      result.textContent =
        rm(first - balance) +
        " spent · " +
        rm(balance) +
        (balance < 0 ? " over budget" : " left today");
      break;
    default:
      result.textContent =
        rm(balance) + (balance < 0 ? " over budget" : " left this month");
  }
}
form.addEventListener("input", calculate);
form.addEventListener("submit", (event) => event.preventDefault());
form.addEventListener("reset", () => requestAnimationFrame(calculate));
calculate();
