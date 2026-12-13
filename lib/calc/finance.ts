export type Currency = "GBP" | "USD" | "EUR";

export const CURRENCY_OPTIONS: { value: Currency; label: string }[] = [
  { value: "GBP", label: "GBP" },
  { value: "USD", label: "USD" },
  { value: "EUR", label: "EUR" },
];

export function money(value: number, currency: Currency): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function loanPayment(principal: number, annualRate: number, months: number): number {
  if (months <= 0) return 0;
  const rate = annualRate / 100 / 12;
  if (rate <= 0) return principal / months;
  return (principal * rate) / (1 - Math.pow(1 + rate, -months));
}

export type LoanYear = {
  year: number;
  principal: number;
  interest: number;
  balance: number;
};

export type LoanSchedule = {
  payment: number;
  months: number;
  totalInterest: number;
  totalPaid: number;
  years: LoanYear[];
};

export function loanSchedule(
  principal: number,
  annualRate: number,
  months: number,
  extra = 0,
): LoanSchedule {
  const payment = loanPayment(principal, annualRate, months);
  const monthlyRate = annualRate / 100 / 12;
  let balance = principal;
  let totalInterest = 0;
  let paid = 0;
  let yearInterest = 0;
  let yearPrincipal = 0;
  const years: LoanYear[] = [];

  for (let month = 1; balance > 0.005 && month <= 1200; month += 1) {
    const interest = balance * monthlyRate;
    const principalPart = Math.min(balance, payment + extra - interest);
    if (principalPart <= 0) break;
    balance -= principalPart;
    totalInterest += interest;
    yearInterest += interest;
    yearPrincipal += principalPart;
    paid = month;

    if (month % 12 === 0 || balance <= 0.005) {
      years.push({
        year: Math.ceil(month / 12),
        principal: yearPrincipal,
        interest: yearInterest,
        balance,
      });
      yearInterest = 0;
      yearPrincipal = 0;
    }
  }

  return {
    payment,
    months: paid,
    totalInterest,
    totalPaid: principal + totalInterest,
    years,
  };
}

export type GrowthRow = {
  year: number;
  balance: number;
  contributed: number;
  interest: number;
};

export type Growth = {
  final: number;
  contributed: number;
  interest: number;
  rows: GrowthRow[];
};

export function compoundGrowth(
  principal: number,
  annualRate: number,
  years: number,
  perYear: number,
  monthlyDeposit = 0,
): Growth {
  if (years <= 0) return { final: principal, contributed: principal, interest: 0, rows: [] };

  const periods = Math.max(1, Math.round(years * perYear));
  const rate = annualRate / 100 / perYear;
  const deposit = (monthlyDeposit * 12) / perYear;
  let balance = principal;
  let contributed = principal;
  const rows: GrowthRow[] = [];

  for (let period = 1; period <= periods; period += 1) {
    balance = balance * (1 + rate) + deposit;
    contributed += deposit;
    if (period % perYear === 0 || period === periods) {
      rows.push({
        year: Math.ceil(period / perYear),
        balance,
        contributed,
        interest: balance - contributed,
      });
    }
  }

  return { final: balance, contributed, interest: balance - contributed, rows };
}
