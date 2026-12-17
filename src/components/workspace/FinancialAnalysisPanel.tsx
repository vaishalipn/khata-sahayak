import React, { useState } from "react";
import { MessageCircle, CheckCircle2, Loader2, ExternalLink, TrendingUp } from "lucide-react";
import { BusinessProfile, Language, LedgerEntry } from "../../types";
import { FinancialSummary, formatINR } from "../../utils/calculations";

interface FinancialAnalysisPanelProps {
  language: Language;
  profile: BusinessProfile;
  summary: FinancialSummary;
  onMarkPaid: (entryId: string) => void;
  onLogAgent: (agentName: string, action: string, requiresApproval?: boolean) => void;
}

export const FinancialAnalysisPanel: React.FC<FinancialAnalysisPanelProps> = ({
  language,
  profile,
  summary,
  onMarkPaid,
  onLogAgent,
}) => {
  const [selectedOverdue, setSelectedOverdue] = useState<(LedgerEntry & { daysOverdue: number }) | null>(null);
  const [reminderLang, setReminderLang] = useState<Language>(language);
  const [reminderDraft, setReminderDraft] = useState<string>("");
  const [loadingReminder, setLoadingReminder] = useState(false);

  const maxChartValue = Math.max(
    1000,
    ...summary.monthlySeries.flatMap((m) => [m.income, m.expense])
  );

  const handleDraftReminder = async (entry: LedgerEntry & { daysOverdue: number }) => {
    setSelectedOverdue(entry);
    setLoadingReminder(true);
    setReminderDraft("");
    try {
      const res = await fetch("/api/agents/payment-reminder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: entry.customerName,
          amount: entry.amount,
          daysOverdue: entry.daysOverdue,
          businessName: profile.businessName,
          language: reminderLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to draft reminder");
      setReminderDraft(data.message);
      onLogAgent(
        "Payment Recovery Agent",
        `Prepared polite ${reminderLang.toUpperCase()} WhatsApp reminder for ${entry.customerName} (${formatINR(entry.amount)}). Awaiting user approval.`,
        true
      );
    } catch {
      setReminderDraft(
        `Namaste ${entry.customerName}, gentle reminder from ${profile.businessName} regarding your pending balance of ${formatINR(entry.amount)} (${entry.daysOverdue} days). Kindly settle at your convenience. Thank you!`
      );
    } finally {
      setLoadingReminder(false);
    }
  };

  const whatsappUrl = reminderDraft
    ? `https://wa.me/?text=${encodeURIComponent(reminderDraft)}`
    : "#";

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E2E8DF] rounded-2xl p-4">
          <p className="text-xs font-medium text-[#55635B]">Recorded Income</p>
          <p className="font-mono font-bold text-2xl text-[#0B4628] mt-1">
            {formatINR(summary.totalIncome)}
          </p>
          <p className="text-xs text-[#4E5E55] mt-1">
            Regularity score: <strong className="font-mono">{summary.incomeRegularityScore}%</strong>
          </p>
        </div>

        <div className="bg-white border border-[#E2E8DF] rounded-2xl p-4">
          <p className="text-xs font-medium text-[#55635B]">Recorded Expenses</p>
          <p className="font-mono font-bold text-2xl text-[#14221B] mt-1">
            {formatINR(summary.totalExpense)}
          </p>
          <p className="text-xs text-[#4E5E55] mt-1">
            Expense-to-income: <strong className="font-mono">{summary.expenseToIncomeRatio}%</strong>
          </p>
        </div>

        <div className="bg-white border border-[#E2E8DF] rounded-2xl p-4">
          <p className="text-xs font-medium text-[#55635B]">Estimated Net Cash Flow</p>
          <p className="font-mono font-bold text-2xl text-[#166534] mt-1">
            {formatINR(summary.netCashFlow)}
          </p>
          <p className="text-xs text-[#4E5E55] mt-1">Surplus from digitized khata</p>
        </div>

        <div className="bg-white border border-[#E2E8DF] rounded-2xl p-4">
          <p className="text-xs font-medium text-[#55635B]">Pending Customer Dues</p>
          <p className="font-mono font-bold text-2xl text-amber-700 mt-1">
            {formatINR(summary.totalPending)}
          </p>
          <p className="text-xs text-[#4E5E55] mt-1">
            {summary.overdueEntries.length} overdue accounts detected
          </p>
        </div>
      </div>

      {/* Monthly Income vs Expense Chart + Receivables Ageing */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-bold text-lg text-[#14221B]">
                Monthly Income vs. Expense Trend
              </h3>
              <p className="text-xs text-[#55635B]">
                Automatically computed from your confirmed digital ledger
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#0B4628]" /> Income
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#A7C9AA]" /> Expense
              </span>
            </div>
          </div>

          <div className="h-52 flex items-end justify-around gap-4 pt-4 border-b border-[#E5EAE2]">
            {summary.monthlySeries.map((m) => {
              const incHeight = Math.max(8, Math.round((m.income / maxChartValue) * 160));
              const expHeight = Math.max(8, Math.round((m.expense / maxChartValue) * 160));
              return (
                <div key={m.month} className="flex flex-col items-center gap-2 flex-1">
                  <div className="flex items-end gap-2 h-44">
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-mono text-[11px] text-[#0B4628] font-semibold">
                        {formatINR(m.income)}
                      </span>
                      <div
                        style={{ height: `${incHeight}px` }}
                        className="w-7 sm:w-10 rounded-t-md bg-[#0B4628] transition-all"
                      />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-mono text-[11px] text-[#4E5E55]">
                        {formatINR(m.expense)}
                      </span>
                      <div
                        style={{ height: `${expHeight}px` }}
                        className="w-7 sm:w-10 rounded-t-md bg-[#A7C9AA] transition-all"
                      />
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#2A3931] pb-2">{m.month}</span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-[#415047] mt-3 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[#166534]" />
            <span>
              Your business maintains healthy positive cash flow with a {summary.expenseToIncomeRatio}% expense ratio.
            </span>
          </p>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-lg text-[#14221B]">
              Receivables Ageing Breakdown
            </h3>
            <p className="text-xs text-[#55635B] mt-0.5">
              Shows how long customer payments have remained pending
            </p>

            <div className="mt-5 space-y-4">
              {[
                { label: "0 – 15 Days (Recent)", amt: summary.ageingBuckets.days0to15, color: "bg-[#58A866]" },
                { label: "16 – 30 Days (Follow-up Recommended)", amt: summary.ageingBuckets.days16to30, color: "bg-amber-500" },
                { label: "30+ Days (Overdue Priority)", amt: summary.ageingBuckets.days30plus, color: "bg-red-600" },
              ].map((b) => {
                const pct =
                  summary.totalPending > 0 ? Math.round((b.amt / summary.totalPending) * 100) : 0;
                return (
                  <div key={b.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-[#2A3931]">{b.label}</span>
                      <span className="font-mono font-semibold text-[#14221B]">
                        {formatINR(b.amt)} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-[#EFF3EC] rounded-full overflow-hidden">
                      <div style={{ width: `${pct}%` }} className={`h-full ${b.color}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-6 p-3.5 rounded-xl bg-[#F4F8F2] border border-[#DCE6D8] text-xs text-[#35443C]">
            Recovering pending receivables directly strengthens your monthly cash flow before submitting your loan pack.
          </div>
        </div>
      </div>

      {/* Overdue Payment Recovery Agent */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display font-bold text-lg text-[#14221B]">
              Overdue Payment Detection & Recovery Agent
            </h3>
            <p className="text-xs text-[#55635B]">
              Prepare polite multilingual reminders in Kannada, Hindi, or English and send via WhatsApp only after your approval.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-[#55635B]">Reminder Language:</span>
            {(["en", "kn", "hi"] as Language[]).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setReminderLang(l)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold border cursor-pointer ${
                  reminderLang === l
                    ? "bg-[#0B4628] text-white border-[#0B4628]"
                    : "bg-white text-[#2A3931] border-[#D4DDD0]"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {summary.overdueEntries.length === 0 ? (
          <div className="p-6 text-center rounded-xl bg-[#F7FAF5] border border-[#E5EAE2] text-sm text-[#166534] font-medium">
            All customer receivables are settled! Zero overdue payments pending.
          </div>
        ) : (
          <div className="space-y-3">
            {summary.overdueEntries.map((item) => (
              <div
                key={item.id}
                className="border border-[#E5EAE2] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-sm text-[#14221B]">
                      {item.customerName}
                    </span>
                    <span className="text-xs font-mono text-amber-800 font-semibold">
                      · {item.daysOverdue} days overdue
                    </span>
                  </div>
                  <p className="text-xs text-[#55635B] mt-0.5">{item.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono font-bold text-base text-[#14221B] mr-2">
                    {formatINR(item.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleDraftReminder(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B4628] hover:bg-[#08381F] text-white text-xs font-semibold cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Draft Polite Reminder</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onMarkPaid(item.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C6D3C1] hover:bg-[#EDF6EB] text-[#166534] text-xs font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Received</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* User Approval Preview Box for WhatsApp Reminder */}
        {selectedOverdue && (
          <div className="mt-5 p-4 rounded-xl bg-[#F4F8F2] border border-[#1E7A45] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0B4628]">
                Reminder Draft for {selectedOverdue.customerName} — Review & Approve
              </span>
              {loadingReminder && <Loader2 className="w-4 h-4 animate-spin text-[#0B4628]" />}
            </div>
            <textarea
              rows={3}
              value={reminderDraft}
              onChange={(e) => setReminderDraft(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#C6D3C1] bg-white text-sm text-[#14221B] focus:outline-none focus:border-[#0B4628]"
            />
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedOverdue(null)}
                className="px-3.5 py-2 rounded-lg border border-[#D4DDD0] bg-white text-xs font-semibold text-[#4E5E55] cursor-pointer"
              >
                Cancel
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  onLogAgent(
                    "Payment Recovery Agent",
                    `User approved & opened WhatsApp reminder link for ${selectedOverdue.customerName}.`
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#166534] hover:bg-[#0B4628] text-white text-xs font-semibold"
              >
                <span>Approve & Send via WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
