import React, { useState } from "react";
import {
  LayoutDashboard,
  ScanText,
  Mic,
  BarChart3,
  ShieldCheck,
  Landmark,
  FileCheck,
  RefreshCw,
  FileText,
  ArrowLeft,
  Wifi,
  WifiOff,
  CheckCircle2,
  Circle,
  Trash2,
} from "lucide-react";
import {
  AgentLogEntry,
  BusinessProfile,
  DocumentItem,
  JourneyStage,
  Language,
  LedgerEntry,
  SchemeEvaluation,
  SchemeRule,
  WorkspaceTab,
} from "../types";
import { FinancialSummary, formatINR, ReadinessBreakdown } from "../utils/calculations";
import { KhataDigitizerPanel } from "./workspace/KhataDigitizerPanel";
import { VoiceAssistantPanel } from "./workspace/VoiceAssistantPanel";
import { FinancialAnalysisPanel } from "./workspace/FinancialAnalysisPanel";
import { ReadinessPanel, SchemesPanel } from "./workspace/ReadinessAndSchemesPanel";
import {
  GapCloserPanel,
  LoanPackPanel,
  RejectionRecoveryPanel,
} from "./workspace/GapAndRecoveryPanel";

interface WorkspaceProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onBackHome: () => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  profile: BusinessProfile;
  onUpdateProfile: (patch: Partial<BusinessProfile>) => void;
  ledger: LedgerEntry[];
  onAddEntries: (entries: LedgerEntry[]) => void;
  onUpdateEntry: (id: string, patch: Partial<LedgerEntry>) => void;
  onDeleteEntry: (id: string) => void;
  onMarkPaid: (entryId: string) => void;
  onMarkCustomerPaid: (customerName: string) => void;
  docs: DocumentItem[];
  onUploadDoc: (docId: string, fileName: string) => void;
  schemes: SchemeRule[];
  schemeEvaluations: SchemeEvaluation[];
  onSetSchemeEvaluations: (evals: SchemeEvaluation[]) => void;
  journey: JourneyStage[];
  onToggleJourneyStage: (step: number) => void;
  agentLogs: AgentLogEntry[];
  onLogAgent: (agentName: string, action: string, requiresApproval?: boolean) => void;
  summary: FinancialSummary;
  readiness: ReadinessBreakdown;
  offlineMode: boolean;
  onToggleOffline: () => void;
  onSyncOffline: () => void;
  fileApproved: boolean;
  onApproveFile: (approved: boolean) => void;
  onResetRecords: () => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  activeTab,
  onSelectTab,
  onBackHome,
  language,
  onChangeLanguage,
  profile,
  onUpdateProfile,
  ledger,
  onAddEntries,
  onUpdateEntry,
  onDeleteEntry,
  onMarkPaid,
  onMarkCustomerPaid,
  docs,
  onUploadDoc,
  schemes,
  schemeEvaluations,
  onSetSchemeEvaluations,
  journey,
  onToggleJourneyStage,
  agentLogs,
  onLogAgent,
  summary,
  readiness,
  offlineMode,
  onToggleOffline,
  onSyncOffline,
  fileApproved,
  onApproveFile,
  onResetRecords,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const offlinePendingCount = ledger.filter((l) => l.offlinePendingSync).length;

  const navItems: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview & Journey", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "khata", label: "Smart Khata OCR", icon: <ScanText className="w-4 h-4" /> },
    { id: "voice", label: "Voice Assistant", icon: <Mic className="w-4 h-4" /> },
    { id: "analysis", label: "Finances & Recovery", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "readiness", label: "Readiness & Fairness", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "schemes", label: "Gov. Schemes", icon: <Landmark className="w-4 h-4" /> },
    { id: "gap-closer", label: "Gap-Closer Agent", icon: <FileCheck className="w-4 h-4" /> },
    { id: "recovery", label: "Rejection Recovery", icon: <RefreshCw className="w-4 h-4" /> },
    { id: "loan-pack", label: "Loan PDF Dossier", icon: <FileText className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-[calc(100vh-72px)] bg-[#F6F8F4]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row gap-6">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white border border-[#E2E8DF] rounded-2xl p-4 self-start sticky top-24 no-print">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-[#4E5E55] hover:text-[#0B4628] hover:bg-[#F1F6EE] mb-3 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          <div className="px-3 py-2.5 mb-3 rounded-xl bg-[#F4F8F2] border border-[#DCE6D8]">
            <div className="font-display font-bold text-sm text-[#14221B] truncate">
              {profile.businessName}
            </div>
            <div className="text-[11px] text-[#55635B] truncate">
              {profile.ownerName} · {profile.location}
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer text-left ${
                    active
                      ? "bg-[#0B4628] text-white"
                      : "text-[#2A3931] hover:bg-[#F1F6EE] hover:text-[#0B4628]"
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Privacy: Delete / Reset Option */}
          <div className="mt-6 pt-4 border-t border-[#E5EAE2]">
            {confirmReset ? (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 space-y-2">
                <p className="text-[11px] text-red-900 font-medium">
                  Clear local business records?
                </p>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onResetRecords();
                      setConfirmReset(false);
                    }}
                    className="px-2.5 py-1 rounded bg-red-700 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 rounded border border-red-200 bg-white text-[11px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#55635B] hover:text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete / Reset Records</span>
              </button>
            )}
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 space-y-5">
          {/* Mobile / Tablet Horizontal Tab Scroller */}
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 no-print">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white border border-[#D4DDD0] text-xs font-semibold text-[#14221B] shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 border ${
                  activeTab === item.id
                    ? "bg-[#0B4628] text-white border-[#0B4628]"
                    : "bg-white text-[#2A3931] border-[#DCE3D8]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Contextual Workspace Toolbar */}
          <div className="bg-white border border-[#E2E8DF] rounded-2xl px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="text-xs sm:text-sm text-[#4E5E55]">
              Workspace /{" "}
              <strong className="text-[#14221B]">
                {navItems.find((i) => i.id === activeTab)?.label}
              </strong>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {offlinePendingCount > 0 && !offlineMode && (
                <button
                  type="button"
                  onClick={onSyncOffline}
                  className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-semibold hover:bg-amber-200 cursor-pointer"
                >
                  Sync {offlinePendingCount} Offline Records
                </button>
              )}

              <button
                type="button"
                onClick={onToggleOffline}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                  offlineMode
                    ? "bg-amber-50 border-amber-300 text-amber-900"
                    : "bg-[#F7FAF5] border-[#DCE6D8] text-[#166534]"
                }`}
              >
                {offlineMode ? (
                  <>
                    <WifiOff className="w-3.5 h-3.5" />
                    <span>Offline Capture Mode</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5" />
                    <span>Online & Synced</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Active Workspace Panel */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Top 4 Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-white border border-[#E2E8DF] rounded-2xl p-4">
                  <div className="text-xs font-medium text-[#55635B]">Net Cash Flow</div>
                  <div className="font-mono font-bold text-2xl text-[#0B4628] mt-1">
                    {formatINR(summary.netCashFlow)}
                  </div>
                  <div className="text-xs text-[#4E5E55] mt-1">
                    From {ledger.length} digitized records
                  </div>
                </div>

                <div className="bg-white border border-[#E2E8DF] rounded-2xl p-4">
                  <div className="text-xs font-medium text-[#55635B]">Loan Readiness</div>
                  <div className="font-mono font-bold text-2xl text-[#14221B] mt-1">
                    {readiness.score}%
                  </div>
                  <div className="text-xs text-[#166534] font-medium mt-1">{readiness.tier}</div>
                </div>

                <div className="bg-white border border-[#E2E8DF] rounded-2xl p-4">
                  <div className="text-xs font-medium text-[#55635B]">Overdue Receivables</div>
                  <div className="font-mono font-bold text-2xl text-amber-700 mt-1">
                    {formatINR(summary.totalPending)}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTab("analysis")}
                    className="text-xs font-semibold text-[#0B4628] hover:underline mt-1 cursor-pointer"
                  >
                    Recover via WhatsApp →
                  </button>
                </div>

                <div className="bg-white border border-[#E2E8DF] rounded-2xl p-4">
                  <div className="text-xs font-medium text-[#55635B]">Document Checklist</div>
                  <div className="font-mono font-bold text-2xl text-[#14221B] mt-1">
                    {docs.filter((d) => d.status === "uploaded").length} / {docs.length}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTab("gap-closer")}
                    className="text-xs font-semibold text-[#0B4628] hover:underline mt-1 cursor-pointer"
                  >
                    Close Missing Gap →
                  </button>
                </div>
              </div>

              {/* 10-Stage Loan Journey Tracker + Agent Orchestrator Log */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-display font-bold text-lg text-[#14221B]">
                        Loan Application Journey Tracker
                      </h2>
                      <p className="text-xs text-[#55635B]">
                        Resume from your last incomplete step. Submission & approval require your explicit confirmation.
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#0B4628]">
                      {journey.filter((j) => j.completed).length}/10 Done
                    </span>
                  </div>

                  <div className="space-y-2">
                    {journey.map((stage) => (
                      <button
                        key={stage.step}
                        type="button"
                        onClick={() => onToggleJourneyStage(stage.step)}
                        className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                          stage.completed
                            ? "bg-[#F4F8F2] border-[#DCE6D8]"
                            : "bg-white border-[#EAEFEA] hover:border-[#C6D3C1]"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {stage.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#9AA69F] shrink-0" />
                          )}
                          <span
                            className={`text-xs sm:text-sm truncate ${
                              stage.completed ? "font-semibold text-[#14221B]" : "text-[#4E5E55]"
                            }`}
                          >
                            {stage.step}. {stage.title}
                          </span>
                        </div>
                        {stage.requiresExplicitConfirmation && !stage.completed && (
                          <span className="text-[11px] font-semibold text-[#0B4628] shrink-0">
                            Confirm
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-5 bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6 flex flex-col">
                  <h2 className="font-display font-bold text-lg text-[#14221B]">
                    Central Agent Orchestrator Trace
                  </h2>
                  <p className="text-xs text-[#55635B] mt-0.5 mb-4">
                    Transparent log of every specialized agent action and human confirmation gate.
                  </p>

                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[420px]">
                    {agentLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#E5EAE2] space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#0B4628]">{log.agentName}</span>
                          <span className="font-mono text-[#7A867F]">{log.timestamp}</span>
                        </div>
                        <p className="text-xs text-[#35443C] leading-relaxed">{log.action}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "khata" && (
            <KhataDigitizerPanel
              language={language}
              ledger={ledger}
              offlineMode={offlineMode}
              onAddEntries={onAddEntries}
              onUpdateEntry={onUpdateEntry}
              onDeleteEntry={onDeleteEntry}
              onLogAgent={onLogAgent}
            />
          )}

          {activeTab === "voice" && (
            <VoiceAssistantPanel
              language={language}
              onChangeLanguage={onChangeLanguage}
              profile={profile}
              summary={summary}
              onAddEntry={(entry) => onAddEntries([entry])}
              onMarkCustomerPaid={onMarkCustomerPaid}
              onUpdateProfile={onUpdateProfile}
              onLogAgent={onLogAgent}
            />
          )}

          {activeTab === "analysis" && (
            <FinancialAnalysisPanel
              language={language}
              profile={profile}
              summary={summary}
              onMarkPaid={onMarkPaid}
              onLogAgent={onLogAgent}
            />
          )}

          {activeTab === "readiness" && (
            <ReadinessPanel
              profile={profile}
              ledger={ledger}
              docs={docs}
              readiness={readiness}
            />
          )}

          {activeTab === "schemes" && (
            <SchemesPanel
              language={language}
              profile={profile}
              summary={summary}
              schemes={schemes}
              evaluations={schemeEvaluations}
              onSetEvaluations={onSetSchemeEvaluations}
              onLogAgent={onLogAgent}
            />
          )}

          {activeTab === "gap-closer" && (
            <GapCloserPanel
              profile={profile}
              ledger={ledger}
              docs={docs}
              onUploadDoc={onUploadDoc}
              onLogAgent={onLogAgent}
            />
          )}

          {activeTab === "recovery" && (
            <RejectionRecoveryPanel
              language={language}
              docs={docs}
              onLogAgent={onLogAgent}
              onJumpToLoanPack={() => onSelectTab("loan-pack")}
            />
          )}

          {activeTab === "loan-pack" && (
            <LoanPackPanel
              profile={profile}
              summary={summary}
              readiness={readiness}
              ledger={ledger}
              docs={docs}
              schemes={schemes}
              fileApproved={fileApproved}
              onApproveFile={onApproveFile}
              onLogAgent={onLogAgent}
            />
          )}
        </main>
      </div>
    </div>
  );
};
