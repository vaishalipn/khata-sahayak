import { useEffect, useMemo, useState } from "react";
import {
  AgentLogEntry,
  BusinessProfile,
  DocumentItem,
  JourneyStage,
  Language,
  LedgerEntry,
  SchemeEvaluation,
  WorkspaceTab,
} from "./types";
import {
  INITIAL_AGENT_LOGS,
  INITIAL_DOCUMENTS,
  INITIAL_JOURNEY_STAGES,
  INITIAL_LEDGER,
  INITIAL_PROFILE,
  VERIFIED_SCHEMES,
} from "./data/initialData";
import { computeFinancialSummary, computeReadiness } from "./utils/calculations";
import { Navbar } from "./components/Navbar";
import { LandingPage } from "./components/LandingPage";
import { Workspace } from "./components/Workspace";
import { AuthModal } from "./components/AuthModal";
import { HowItWorksModal } from "./components/HowItWorksModal";

const STORAGE_KEY = "khata_sahayak_state_v1";

export default function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [activeView, setActiveView] = useState<"landing" | "workspace">("landing");
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [loginOpen, setLoginOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [pendingSection, setPendingSection] = useState<string | null>(null);

  const [profile, setProfile] = useState<BusinessProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).profile || INITIAL_PROFILE;
    } catch {
      /* ignore */
    }
    return INITIAL_PROFILE;
  });

  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).ledger || INITIAL_LEDGER;
    } catch {
      /* ignore */
    }
    return INITIAL_LEDGER;
  });

  const [docs, setDocs] = useState<DocumentItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved).docs || INITIAL_DOCUMENTS;
    } catch {
      /* ignore */
    }
    return INITIAL_DOCUMENTS;
  });

  const [journey, setJourney] = useState<JourneyStage[]>(INITIAL_JOURNEY_STAGES);
  const [agentLogs, setAgentLogs] = useState<AgentLogEntry[]>(INITIAL_AGENT_LOGS);
  const [schemeEvaluations, setSchemeEvaluations] = useState<SchemeEvaluation[]>([]);
  const [offlineMode, setOfflineMode] = useState(false);
  const [fileApproved, setFileApproved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ profile, ledger, docs }));
    } catch {
      /* ignore quota errors */
    }
  }, [profile, ledger, docs]);

  const summary = useMemo(() => computeFinancialSummary(ledger), [ledger]);
  const readiness = useMemo(
    () => computeReadiness(profile, ledger, docs),
    [profile, ledger, docs]
  );

  const handleLogAgent = (agentName: string, action: string, requiresApproval = false) => {
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setAgentLogs((prev) => [
      {
        id: "log-" + Date.now(),
        timestamp: now,
        agentName,
        action,
        requiresApproval,
        approved: !requiresApproval,
      },
      ...prev,
    ]);
  };

  const scrollToSectionElement = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  useEffect(() => {
    if (activeView === "landing" && pendingSection) {
      const id = pendingSection;
      setPendingSection(null);
      requestAnimationFrame(() => {
        scrollToSectionElement(id);
      });
    }
  }, [activeView, pendingSection]);

  const handleNavigateLanding = (sectionId?: string) => {
    setActiveView("landing");
    if (sectionId === "how-it-works") {
      setPendingSection("how-it-works");
      setHowItWorksOpen(true);
      return;
    }
    if (sectionId) {
      if (activeView === "landing") {
        scrollToSectionElement(sectionId);
      } else {
        setPendingSection(sectionId);
      }
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleOpenWorkspace = (tab: WorkspaceTab = "overview") => {
    setActiveTab(tab);
    setActiveView("workspace");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAddEntries = (entries: LedgerEntry[]) => {
    setLedger((prev) => [...entries, ...prev]);
  };

  const handleUpdateEntry = (id: string, patch: Partial<LedgerEntry>) => {
    setLedger((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  const handleDeleteEntry = (id: string) => {
    setLedger((prev) => prev.filter((e) => e.id !== id));
  };

  const handleMarkPaid = (entryId: string) => {
    setLedger((prev) =>
      prev.map((e) =>
        e.id === entryId
          ? { ...e, paid: true, category: "income", provenance: "Confirmed by Entrepreneur" }
          : e
      )
    );
    handleLogAgent("Payment Recovery Agent", "Marked pending customer receivable as received.");
  };

  const handleMarkCustomerPaid = (customerName: string) => {
    setLedger((prev) =>
      prev.map((e) =>
        e.category === "pending" &&
        !e.paid &&
        e.customerName.toLowerCase().includes(customerName.toLowerCase())
          ? { ...e, paid: true, category: "income", provenance: "Confirmed by Entrepreneur" }
          : e
      )
    );
    handleLogAgent("Payment Recovery Agent", `Updated payment status for ${customerName}.`);
  };

  const handleUploadDoc = (docId: string, fileName: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setDocs((prev) => {
      const updated = prev.map((d) =>
        d.id === docId
          ? { ...d, status: "uploaded" as const, fileName, uploadedAt: today, issueNote: undefined }
          : d
      );
      const allReady = updated.every((d) => d.status === "uploaded");
      if (allReady) {
        setJourney((j) =>
          j.map((st) =>
            st.step === 3 ? { ...st, title: "Documents collected (5/5 ready)", completed: true } : st
          )
        );
      }
      return updated;
    });
  };

  const handleToggleJourneyStage = (step: number) => {
    setJourney((prev) =>
      prev.map((st) => (st.step === step ? { ...st, completed: !st.completed } : st))
    );
  };

  const handleApproveFile = (approved: boolean) => {
    setFileApproved(approved);
    setJourney((prev) =>
      prev.map((st) =>
        st.step === 5 || st.step === 6 ? { ...st, completed: approved } : st
      )
    );
  };

  const handleSyncOffline = () => {
    setLedger((prev) => prev.map((e) => ({ ...e, offlinePendingSync: false })));
    handleLogAgent("Central Agent Orchestrator", "Synced queued offline khata entries.");
  };

  const handleResetRecords = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(INITIAL_PROFILE);
    setLedger(INITIAL_LEDGER);
    setDocs(INITIAL_DOCUMENTS);
    setJourney(INITIAL_JOURNEY_STAGES);
    setAgentLogs(INITIAL_AGENT_LOGS);
    setFileApproved(false);
    handleLogAgent("Privacy Controller", "Reset business workspace records to initial demo state.");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F4] text-[#14221B]">
      <Navbar
        language={language}
        onChangeLanguage={setLanguage}
        activeView={activeView}
        onNavigateLanding={handleNavigateLanding}
        onEnterWorkspace={() => handleOpenWorkspace("overview")}
        onOpenLogin={() => setLoginOpen(true)}
        ownerName={activeView === "workspace" ? profile.ownerName : undefined}
      />

      {activeView === "landing" ? (
        <LandingPage
          language={language}
          readinessScore={readiness.score}
          onOpenWorkspace={handleOpenWorkspace}
          onOpenHowItWorks={() => setHowItWorksOpen(true)}
          onScrollToSection={(sectionId) => scrollToSectionElement(sectionId)}
        />
      ) : (
        <Workspace
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onBackHome={() => handleNavigateLanding()}
          language={language}
          onChangeLanguage={setLanguage}
          profile={profile}
          onUpdateProfile={(patch) => setProfile((prev) => ({ ...prev, ...patch }))}
          ledger={ledger}
          onAddEntries={handleAddEntries}
          onUpdateEntry={handleUpdateEntry}
          onDeleteEntry={handleDeleteEntry}
          onMarkPaid={handleMarkPaid}
          onMarkCustomerPaid={handleMarkCustomerPaid}
          docs={docs}
          onUploadDoc={handleUploadDoc}
          schemes={VERIFIED_SCHEMES}
          schemeEvaluations={schemeEvaluations}
          onSetSchemeEvaluations={setSchemeEvaluations}
          journey={journey}
          onToggleJourneyStage={handleToggleJourneyStage}
          agentLogs={agentLogs}
          onLogAgent={handleLogAgent}
          summary={summary}
          readiness={readiness}
          offlineMode={offlineMode}
          onToggleOffline={() => setOfflineMode((o) => !o)}
          onSyncOffline={handleSyncOffline}
          fileApproved={fileApproved}
          onApproveFile={handleApproveFile}
          onResetRecords={handleResetRecords}
        />
      )}

      <AuthModal
        isOpen={loginOpen}
        onClose={() => setLoginOpen(false)}
        profile={profile}
        language={language}
        onSaveProfile={(updated, lang) => {
          setProfile(updated);
          setLanguage(lang);
          handleOpenWorkspace("overview");
        }}
      />

      <HowItWorksModal
        isOpen={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
        onOpenWorkspace={(tab) => handleOpenWorkspace(tab)}
        onScrollToSection={() => {
          setActiveView("landing");
          setPendingSection("how-it-works");
        }}
      />
    </div>
  );
}
