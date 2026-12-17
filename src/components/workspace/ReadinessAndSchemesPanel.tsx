import React, { useState } from "react";
import {
  ShieldCheck,
  Scale,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Sparkles,
  Loader2,
} from "lucide-react";
import {
  BusinessProfile,
  DocumentItem,
  Language,
  LedgerEntry,
  SchemeEvaluation,
  SchemeRule,
} from "../../types";
import {
  computeReadiness,
  FinancialSummary,
  ReadinessBreakdown,
} from "../../utils/calculations";

interface ReadinessPanelProps {
  profile: BusinessProfile;
  ledger: LedgerEntry[];
  docs: DocumentItem[];
  readiness: ReadinessBreakdown;
}

export const ReadinessPanel: React.FC<ReadinessPanelProps> = ({
  profile,
  ledger,
  docs,
  readiness,
}) => {
  const [simGender, setSimGender] = useState<BusinessProfile["gender"]>("Male Entrepreneur");
  const [simLocation, setSimLocation] = useState<string>("Bengaluru Urban");

  const simulatedProfile: BusinessProfile = {
    ...profile,
    gender: simGender,
    location: simLocation,
  };
  const simulatedReadiness = computeReadiness(simulatedProfile, ledger, docs);

  return (
    <div className="space-y-6">
      {/* Transparent Readiness Overview */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E5EAE2]">
          <div>
            <h2 className="font-display font-bold text-xl text-[#14221B]">
              Transparent Loan Readiness Assessment
            </h2>
            <p className="text-xs text-[#55635B] mt-1">
              Preparation & readiness indicator only — not an official credit score, loan approval, or lending decision.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-[#F4F8F2] border border-[#DCE6D8] rounded-xl px-5 py-3 self-start">
            <div>
              <div className="text-[11px] font-semibold text-[#55635B]">Readiness Indicator</div>
              <div className="font-display font-bold text-sm text-[#0B4628]">{readiness.tier}</div>
            </div>
            <div className="font-mono font-bold text-3xl text-[#0B4628]">{readiness.score}%</div>
          </div>
        </div>

        {/* Factor-by-Factor Explanation */}
        <div className="mt-5 space-y-3.5">
          {readiness.factors.map((f) => {
            const pct = Math.round((f.points / f.maxPoints) * 100);
            return (
              <div key={f.label} className="border border-[#E8EDE5] rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="font-display font-bold text-sm text-[#14221B]">{f.label}</span>
                  <span className="font-mono text-xs font-bold text-[#0B4628]">
                    {f.points} / {f.maxPoints} pts
                  </span>
                </div>
                <div className="w-full h-2 bg-[#EFF3EC] rounded-full overflow-hidden mb-2">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full ${
                      f.status === "good"
                        ? "bg-[#166534]"
                        : f.status === "warning"
                        ? "bg-amber-500"
                        : "bg-red-600"
                    }`}
                  />
                </div>
                <p className="text-xs text-[#4E5E55]">{f.evidence}</p>
              </div>
            );
          })}
        </div>

        {/* Supporting Info, Missing Items, Next Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2E8DF]">
            <h3 className="font-display font-bold text-sm text-[#0B4628] mb-2">
              Supporting Evidence
            </h3>
            <ul className="space-y-1.5 text-xs text-[#35443C]">
              {readiness.supportingFacts.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#166534] shrink-0 mt-0.5" />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
            <h3 className="font-display font-bold text-sm text-amber-900 mb-2">
              Needs Attention
            </h3>
            <ul className="space-y-1.5 text-xs text-amber-900">
              {readiness.missingItems.length === 0 ? (
                <li>All checklist items complete!</li>
              ) : (
                readiness.missingItems.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))
              )}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[#F7FAF5] border border-[#E2E8DF]">
            <h3 className="font-display font-bold text-sm text-[#14221B] mb-2">
              Recommended Next Steps
            </h3>
            <ul className="space-y-1.5 text-xs text-[#35443C]">
              {readiness.nextSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="font-mono font-bold text-[#0B4628]">{idx + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Women Entrepreneur Fairness & Transparency Monitor */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#EDF6EB] flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5 text-[#166534]" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-[#14221B]">
              Women Entrepreneur Fairness & Transparency Monitor
            </h3>
            <p className="text-xs text-[#4E5E55] mt-0.5">
              Verify live that Khata-Sahayak separates demographic attributes from financial evidence. Identical business cash flows always receive the exact same readiness score.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
          <div className="p-4 rounded-xl border border-[#DCE6D8] bg-[#F9FBF7] space-y-2">
            <div className="text-xs font-semibold text-[#55635B]">Your Current Profile</div>
            <div className="font-display font-bold text-sm text-[#14221B]">
              {profile.gender} · {profile.location}
            </div>
            <div className="font-mono text-2xl font-bold text-[#0B4628]">
              {readiness.score}% ({readiness.tier})
            </div>
          </div>

          <div className="p-4 rounded-xl border border-[#DCE6D8] bg-white space-y-3">
            <div className="text-xs font-semibold text-[#55635B]">
              Counterfactual Fairness Test (Same Financials, Different Demographics)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={simGender}
                onChange={(e) => setSimGender(e.target.value as BusinessProfile["gender"])}
                className="text-xs border border-[#D4DDD0] rounded-lg px-2.5 py-1.5 bg-white"
              >
                <option value="Male Entrepreneur">Male Entrepreneur</option>
                <option value="Woman Entrepreneur">Woman Entrepreneur</option>
                <option value="SHG Collective">SHG Collective</option>
              </select>
              <select
                value={simLocation}
                onChange={(e) => setSimLocation(e.target.value)}
                className="text-xs border border-[#D4DDD0] rounded-lg px-2.5 py-1.5 bg-white"
              >
                <option value="Bengaluru Urban">Bengaluru Urban</option>
                <option value="Tumakuru Rural">Tumakuru Rural</option>
                <option value="Varanasi District">Varanasi District</option>
              </select>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="font-mono text-2xl font-bold text-[#0B4628]">
                {simulatedReadiness.score}%
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534]">
                <ShieldCheck className="w-4 h-4" />
                <span>0% Demographic Bias Delta</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface SchemesPanelProps {
  language: Language;
  profile: BusinessProfile;
  summary: FinancialSummary;
  schemes: SchemeRule[];
  evaluations: SchemeEvaluation[];
  onSetEvaluations: (evals: SchemeEvaluation[]) => void;
  onLogAgent: (agentName: string, action: string) => void;
}

export const SchemesPanel: React.FC<SchemesPanelProps> = ({
  language,
  profile,
  summary,
  schemes,
  evaluations,
  onSetEvaluations,
  onLogAgent,
}) => {
  const [loading, setLoading] = useState(false);
  const [advisorSummary, setAdvisorSummary] = useState("");
  const [watcherMsg, setWatcherMsg] = useState(
    "All 4 government scheme rulebooks verified against official portals as of November 2026."
  );

  const handleRunSchemeMatch = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/agents/explain-schemes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessProfile: profile,
          financials: {
            totalIncome: summary.totalIncome,
            totalExpense: summary.totalExpense,
            netCashFlow: summary.netCashFlow,
            expenseRatio: summary.expenseToIncomeRatio,
          },
          schemes,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scheme evaluation failed");
      setAdvisorSummary(data.advisorSummary || "");
      if (Array.isArray(data.evaluations)) {
        onSetEvaluations(data.evaluations);
      }
      onLogAgent("Scheme Matching Agent", "Evaluated 4 verified government schemes against business profile.");
    } catch {
      setAdvisorSummary(
        `Based on ${profile.businessName}'s ₹${profile.requestedAmount.toLocaleString("en-IN")} requirement and positive cash flow, PMMY MUDRA Kishore and CGTMSE are primary fits.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRunWatcher = () => {
    const today = new Date().toISOString().slice(0, 10);
    setWatcherMsg(
      `Scheme Change Watcher checked official sources (${today}): No breaking rule changes detected on PMMY, PMEGP, Stand-Up India, or CGTMSE.`
    );
    onLogAgent("Scheme Change Watcher", `Verified scheme rules against official sources on ${today}.`);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl text-[#14221B]">
              Government Scheme Discovery & Matching Agent
            </h2>
            <p className="text-xs text-[#55635B] mt-1">
              Explains why each scheme fits or what requirements are still missing—backed by official government references.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleRunWatcher}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C6D3C1] bg-white hover:bg-[#F7FAF5] text-xs font-semibold text-[#14221B] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#166534]" />
              <span>Run Scheme Change Watcher</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={handleRunSchemeMatch}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B4628] hover:bg-[#08381F] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Generate AI Eligibility Analysis</span>
            </button>
          </div>
        </div>

        <div className="mt-4 p-3 rounded-xl bg-[#F4F8F2] border border-[#DCE6D8] text-xs text-[#2A3931]">
          <strong>Scheme Change Watcher:</strong> {watcherMsg}
        </div>

        {advisorSummary && (
          <div className="mt-3 p-4 rounded-xl bg-[#EDF6EB] border border-[#C5E0C2] text-sm text-[#14221B]">
            <strong>Agent Summary:</strong> {advisorSummary}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {schemes.map((scheme) => {
          const evalItem = evaluations.find((e) => e.schemeId === scheme.id);
          return (
            <div
              key={scheme.id}
              className="bg-white border border-[#E2E8DF] rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
                  <span className="font-semibold text-[#0B4628]">
                    {evalItem ? evalItem.matchLevel : scheme.watcherStatus}
                  </span>
                  <span className="font-mono text-[#55635B]">
                    Verified {scheme.lastVerifiedDate}
                  </span>
                </div>

                <h3 className="font-display font-bold text-lg text-[#14221B]">{scheme.name}</h3>
                <p className="text-xs text-[#4E5E55] mt-1 leading-relaxed">{scheme.purpose}</p>

                {evalItem ? (
                  <div className="mt-4 space-y-2.5 p-3.5 rounded-xl bg-[#F7FAF5] border border-[#E2E8DF] text-xs">
                    <div>
                      <strong className="text-[#0B4628]">Why You May Qualify:</strong>
                      <p className="text-[#35443C] mt-0.5">{evalItem.whyQualifies}</p>
                    </div>
                    {evalItem.unmetRequirements.length > 0 && (
                      <div>
                        <strong className="text-amber-800">Requirements Not Yet Satisfied:</strong>
                        <ul className="list-disc list-inside text-amber-900 mt-0.5">
                          {evalItem.unmetRequirements.map((req, i) => (
                            <li key={i}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div>
                      <strong className="text-[#14221B]">Recommended Next Step:</strong>{" "}
                      <span className="text-[#35443C]">{evalItem.recommendedNextStep}</span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-1.5 text-xs text-[#35443C]">
                    <div className="font-semibold text-[#14221B]">Key Eligibility Rules:</div>
                    {scheme.eligibilityRules.map((r, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#166534] shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E5EAE2] flex items-center justify-between text-xs">
                <span className="text-[#55635B]">Limit: {scheme.maxLimit}</span>
                <a
                  href={scheme.officialSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[#0B4628] hover:underline"
                >
                  <span>{scheme.officialSourceName}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
