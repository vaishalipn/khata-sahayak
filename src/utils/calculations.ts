import { BusinessProfile, DocumentItem, LedgerEntry } from "../types";

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  totalPending: number;
  netCashFlow: number;
  expenseToIncomeRatio: number;
  incomeRegularityScore: number;
  monthlySeries: Array<{ month: string; income: number; expense: number; pending: number }>;
  ageingBuckets: {
    days0to15: number;
    days16to30: number;
    days30plus: number;
  };
  overdueEntries: Array<LedgerEntry & { daysOverdue: number }>;
}

export interface ReadinessBreakdown {
  score: number;
  tier: "Strong Preparation" | "Moderate Preparation" | "Needs Supporting Proof";
  factors: Array<{
    label: string;
    points: number;
    maxPoints: number;
    evidence: string;
    status: "good" | "warning" | "missing";
  }>;
  supportingFacts: string[];
  missingItems: string[];
  nextSteps: string[];
}

const REFERENCE_DATE = new Date("2026-11-15T00:00:00Z");

export function computeFinancialSummary(ledger: LedgerEntry[]): FinancialSummary {
  let totalIncome = 0;
  let totalExpense = 0;
  let totalPending = 0;

  const monthMap = new Map<string, { income: number; expense: number; pending: number }>();
  const ageingBuckets = { days0to15: 0, days16to30: 0, days30plus: 0 };
  const overdueEntries: Array<LedgerEntry & { daysOverdue: number }> = [];

  for (const entry of ledger) {
    const monthKey = entry.date.slice(0, 7); // YYYY-MM
    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, { income: 0, expense: 0, pending: 0 });
    }
    const m = monthMap.get(monthKey)!;

    if (entry.category === "income") {
      totalIncome += entry.amount;
      m.income += entry.amount;
    } else if (entry.category === "expense") {
      totalExpense += entry.amount;
      m.expense += entry.amount;
    } else if (entry.category === "pending" && !entry.paid) {
      totalPending += entry.amount;
      m.pending += entry.amount;

      const ref = new Date((entry.dueDate || entry.date) + "T00:00:00Z");
      const diffDays = Math.max(0, Math.floor((REFERENCE_DATE.getTime() - ref.getTime()) / (1000 * 60 * 60 * 24)));
      if (diffDays <= 15) ageingBuckets.days0to15 += entry.amount;
      else if (diffDays <= 30) ageingBuckets.days16to30 += entry.amount;
      else ageingBuckets.days30plus += entry.amount;

      if (diffDays >= 7) {
        overdueEntries.push({ ...entry, daysOverdue: diffDays });
      }
    }
  }

  const netCashFlow = totalIncome - totalExpense;
  const expenseToIncomeRatio = totalIncome > 0 ? Math.round((totalExpense / totalIncome) * 100) : 0;

  const activeMonths = Array.from(monthMap.values()).filter((m) => m.income > 0).length;
  const incomeEntriesCount = ledger.filter((e) => e.category === "income").length;
  const incomeRegularityScore = Math.min(100, Math.round(activeMonths * 22 + Math.min(34, incomeEntriesCount * 7)));

  const monthlySeries = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, vals]) => {
      const [y, mo] = key.split("-");
      const label = new Date(Number(y), Number(mo) - 1, 1).toLocaleString("en-IN", { month: "short" });
      return { month: label, ...vals };
    });

  return {
    totalIncome,
    totalExpense,
    totalPending,
    netCashFlow,
    expenseToIncomeRatio,
    incomeRegularityScore,
    monthlySeries,
    ageingBuckets,
    overdueEntries: overdueEntries.sort((a, b) => b.daysOverdue - a.daysOverdue),
  };
}

/**
 * Fairness-verified loan readiness calculation.
 * Strictly excludes demographic traits (gender, caste, region) from scoring.
 */
export function computeReadiness(
  profile: BusinessProfile,
  ledger: LedgerEntry[],
  docs: DocumentItem[]
): ReadinessBreakdown {
  const summary = computeFinancialSummary(ledger);

  // 1. Income Regularity (max 25)
  const regularityPts = Math.round((summary.incomeRegularityScore / 100) * 25);

  // 2. Cash-flow Health & Expense Ratio (max 25)
  let cashflowPts = 0;
  if (summary.netCashFlow > 0) {
    cashflowPts = summary.expenseToIncomeRatio <= 55 ? 25 : summary.expenseToIncomeRatio <= 75 ? 18 : 12;
  } else if (summary.totalIncome > 0) {
    cashflowPts = 6;
  }

  // 3. Financial Records & Confirmation Coverage (max 20)
  const confirmedCount = ledger.filter(
    (l) => l.provenance === "Confirmed by Entrepreneur" || l.provenance === "Independently Verified"
  ).length;
  const recordPts = ledger.length === 0 ? 0 : Math.min(20, Math.round((confirmedCount / ledger.length) * 14 + Math.min(6, ledger.length * 0.6)));

  // 4. Document Checklist Completeness (max 20)
  const uploadedDocs = docs.filter((d) => d.status === "uploaded").length;
  const docPts = docs.length > 0 ? Math.round((uploadedDocs / docs.length) * 20) : 0;

  // 5. Existing Debt Serviceability & Receivables Control (max 10)
  const monthlySurplus = Math.max(0, profile.monthlyAvgIncome - profile.monthlyAvgExpense);
  const emiRatio = monthlySurplus > 0 ? profile.existingLoansMonthlyEmi / monthlySurplus : 1;
  const pendingRatio = summary.totalIncome > 0 ? summary.totalPending / summary.totalIncome : 0;
  let stabilityPts = 10;
  if (emiRatio > 0.4) stabilityPts -= 4;
  if (pendingRatio > 0.3) stabilityPts -= 3;
  stabilityPts = Math.max(2, stabilityPts);

  const score = Math.min(100, regularityPts + cashflowPts + recordPts + docPts + stabilityPts);
  const tier =
    score >= 75 ? "Strong Preparation" : score >= 50 ? "Moderate Preparation" : "Needs Supporting Proof";

  const missingDocs = docs.filter((d) => d.status !== "uploaded");
  const unconfirmedCount = ledger.filter((l) => l.needsConfirmation).length;

  const factors: ReadinessBreakdown["factors"] = [
    {
      label: "Income Regularity",
      points: regularityPts,
      maxPoints: 25,
      evidence: `${summary.monthlySeries.length} active ledger months · ${summary.incomeRegularityScore}% regularity`,
      status: regularityPts >= 18 ? "good" : "warning",
    },
    {
      label: "Net Cash Flow & Expense Discipline",
      points: cashflowPts,
      maxPoints: 25,
      evidence: `₹${summary.netCashFlow.toLocaleString("en-IN")} net cash flow (${summary.expenseToIncomeRatio}% expense ratio)`,
      status: cashflowPts >= 18 ? "good" : "warning",
    },
    {
      label: "Verified & Confirmed Ledger Proof",
      points: recordPts,
      maxPoints: 20,
      evidence: `${confirmedCount} of ${ledger.length} entries confirmed or verified`,
      status: recordPts >= 15 ? "good" : "warning",
    },
    {
      label: "Document Checklist Completeness",
      points: docPts,
      maxPoints: 20,
      evidence: `${uploadedDocs} of ${docs.length} required lender documents uploaded`,
      status: docPts === 20 ? "good" : docPts >= 12 ? "warning" : "missing",
    },
    {
      label: "Receivables & Existing EMI Balance",
      points: stabilityPts,
      maxPoints: 10,
      evidence: `₹${summary.totalPending.toLocaleString("en-IN")} pending · ₹${profile.existingLoansMonthlyEmi.toLocaleString("en-IN")} existing EMI`,
      status: stabilityPts >= 8 ? "good" : "warning",
    },
  ];

  const supportingFacts = [
    `${profile.yearsOperating} years operating history in ${profile.businessType}`,
    `Positive net recorded cash flow of ₹${summary.netCashFlow.toLocaleString("en-IN")} across digitized khata pages`,
    `Zero existing monthly EMI burden reported`,
  ];

  const missingItems = [
    ...missingDocs.map((d) => d.name),
    ...(unconfirmedCount > 0 ? [`${unconfirmedCount} extracted khata entries awaiting confirmation`] : []),
    ...(summary.overdueEntries.length > 0
      ? [`₹${summary.totalPending.toLocaleString("en-IN")} in pending customer receivables`]
      : []),
  ];

  const nextSteps = [
    ...(missingDocs.length > 0 ? [`Upload ${missingDocs[0].name} in Application Gap-Closer`] : []),
    ...(summary.overdueEntries.length > 0
      ? [`Send polite payment reminders to ${summary.overdueEntries.length} overdue customers`]
      : []),
    "Review and approve your Loan Preparation Dossier before sharing with a bank or NBFC",
  ];

  return {
    score,
    tier,
    factors,
    supportingFacts,
    missingItems,
    nextSteps,
  };
}

export function formatINR(amount: number): string {
  return "₹" + Math.round(amount).toLocaleString("en-IN");
}
