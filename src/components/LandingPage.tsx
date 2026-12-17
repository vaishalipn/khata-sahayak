import React from "react";
import {
  ArrowRight,
  PlayCircle,
  ScanText,
  Mic,
  BarChart3,
  MessageCircle,
  ShieldCheck,
  Landmark,
  FileText,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  Lock,
  Scale,
  WifiOff,
} from "lucide-react";
import { Language, WorkspaceTab } from "../types";
import { TRANSLATIONS } from "../data/translations";
import { VERIFIED_SCHEMES } from "../data/initialData";
import { HeroIllustration } from "./HeroIllustration";

interface LandingPageProps {
  language: Language;
  readinessScore: number;
  onOpenWorkspace: (tab?: WorkspaceTab) => void;
  onOpenHowItWorks: () => void;
  onScrollToSection: (sectionId: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  readinessScore,
  onOpenWorkspace,
  onOpenHowItWorks,
  onScrollToSection,
}) => {
  const t = TRANSLATIONS[language];

  const featureIcons: Record<string, React.ReactNode> = {
    khata: <ScanText className="w-7 h-7 text-[#166534]" strokeWidth={1.9} />,
    voice: <Mic className="w-7 h-7 text-[#166534]" strokeWidth={1.9} />,
    analysis: <BarChart3 className="w-7 h-7 text-[#166534]" strokeWidth={1.9} />,
    "analysis-overdue": <MessageCircle className="w-7 h-7 text-[#166534]" strokeWidth={1.9} />,
    readiness: <ShieldCheck className="w-7 h-7 text-[#166534]" strokeWidth={1.9} />,
    schemes: <Landmark className="w-7 h-7 text-[#166534]" strokeWidth={1.9} />,
    "gap-closer": <FileText className="w-7 h-7 text-[#166534]" strokeWidth={1.9} />,
    recovery: <RefreshCw className="w-7 h-7 text-[#166534]" strokeWidth={1.9} />,
  };

  const mapFeatureToTab = (id: string): WorkspaceTab => {
    if (id === "analysis-overdue") return "analysis";
    return id as WorkspaceTab;
  };

  const journeySteps = [
    { step: "01", title: "Handwritten Records", desc: "Snap photos of khata pages, bills, or speak in Kannada, Hindi, or English." },
    { step: "02", title: "Verified Digital Ledger", desc: "AI extracts amounts & dates with confidence scores; you confirm before saving." },
    { step: "03", title: "Financial Understanding", desc: "Automatic monthly income, expenses, cash flow, and overdue customer detection." },
    { step: "04", title: "Scheme Discovery", desc: "Matched against verified PMMY MUDRA, PMEGP, Stand-Up India & CGTMSE rules." },
    { step: "05", title: "Document Gap Closure", desc: "Spots missing Udyam, KYC, or bank periods and gives step-by-step fix guides." },
    { step: "06", title: "Loan-Ready File", desc: "Generates a clean, provenance-labeled PDF dossier ready for bank review." },
    { step: "07", title: "Application Follow-up", desc: "10-stage journey tracker lets you pause and resume anytime, even offline." },
    { step: "08", title: "Rejection Recovery", desc: "Upload bank hold or rejection letters to diagnose issues and prepare v2." },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F4]">
      {/* Above-the-Fold Hero + Key Features Band */}
      <section className="relative overflow-hidden">
        {/* Soft warm-sage top gradient backdrop */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 80% 30%, rgba(216, 236, 209, 0.45) 0%, rgba(246, 248, 244, 0) 60%)",
          }}
          aria-hidden="true"
        />

        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-8 pt-8 sm:pt-12 lg:pt-14 pb-8">
          {/* Hero 2-Column Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Copy & Primary CTAs */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="relative inline-block">
                {/* Hand-drawn spark strokes matching mockup */}
                <svg
                  viewBox="0 0 42 42"
                  className="hidden sm:block absolute -top-5 -right-9 w-9 h-9 text-[#2E7D4A]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M8 26 L18 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  <path d="M18 30 L32 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  <path d="M22 36 L38 33" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>

                <h1 className="font-display font-extrabold text-[clamp(2rem,4vw,3.35rem)] leading-[1.12] tracking-tight text-[#14221B] text-balance">
                  {t.hero.headlinePart1}
                  <span className="relative inline-block text-[#0B4628]">
                    {t.hero.headlineHighlight}
                    {/* Hand-drawn brush underline */}
                    <svg
                      viewBox="0 0 220 16"
                      className="absolute left-0 -bottom-1.5 w-full h-3.5 text-[#58A866]"
                      preserveAspectRatio="none"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 10 C60 4, 150 4, 217 9"
                        stroke="currentColor"
                        strokeWidth="5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  {t.hero.headlinePart2}
                </h1>
              </div>

              <p className="text-[16px] sm:text-[18px] leading-[1.6] text-[#35443C] max-w-[540px]">
                {t.hero.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenWorkspace("overview")}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#0B4628] hover:bg-[#08381F] text-white font-semibold text-[15px] shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenHowItWorks}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white border border-[#C6D3C1] hover:border-[#0B4628] text-[#14221B] font-semibold text-[15px] transition-colors shadow-xs cursor-pointer whitespace-nowrap"
                >
                  <PlayCircle className="w-4 h-4 text-[#166534]" />
                  <span>{t.hero.ctaSecondary}</span>
                </button>
              </div>
            </div>

            {/* Right Illustration */}
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <HeroIllustration readinessScore={readinessScore} />
            </div>
          </div>

          {/* Key Features Grid (matching 4x2 cards in attached UI) */}
          <div id="features" className="mt-10 sm:mt-12 scroll-mt-24">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div className="relative inline-block">
                <h2 className="font-display font-bold text-[24px] sm:text-[28px] text-[#14221B] tracking-tight">
                  {t.featuresSection.title}
                </h2>
                <svg
                  viewBox="0 0 160 12"
                  className="w-36 h-2.5 text-[#7DC085] mt-0.5"
                  preserveAspectRatio="none"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 7 C48 3, 112 3, 158 7"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <button
                type="button"
                onClick={() => onOpenWorkspace("overview")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14221B] hover:text-[#0B4628] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.featuresSection.viewAll}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {t.featuresSection.cards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onOpenWorkspace(mapFeatureToTab(card.id))}
                  className="group bg-white hover:bg-[#FAFDF9] border border-[#E4EAE0] hover:border-[#1E7A45] rounded-2xl p-4 sm:p-5 text-left transition-all shadow-[0_2px_10px_rgba(20,34,27,0.03)] hover:shadow-[0_6px_18px_rgba(11,70,40,0.08)] flex items-start gap-3.5 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#EDF6EB] group-hover:bg-[#DCF0D9] flex items-center justify-center shrink-0 transition-colors">
                    {featureIcons[card.id]}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-[15px] text-[#14221B] leading-snug group-hover:text-[#0B4628]">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-[#4E5E55] leading-relaxed mt-1">
                      {card.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Organic Rolling Green Hills Wave Accent (bottom of hero fold) */}
        <div className="w-full overflow-hidden leading-none mt-4" aria-hidden="true">
          <svg viewBox="0 0 1440 76" className="w-full h-10 sm:h-14" preserveAspectRatio="none">
            <path
              d="M0,48 C280,82 540,12 880,38 C1160,58 1320,24 1440,36 L1440,76 L0,76 Z"
              fill="#BFE0C1"
              opacity="0.7"
            />
            <path
              d="M0,58 C340,22 680,74 1040,38 C1220,20 1350,42 1440,52 L1440,76 L0,76 Z"
              fill="#0B4628"
            />
          </svg>
        </div>
      </section>

      {/* How It Works — Complete 8-Step Journey */}
      <section id="how-it-works" className="bg-[#0B4628] text-white py-14 sm:py-16 scroll-mt-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight">
                Complete Credit Preparation Journey
              </h2>
              <p className="text-[#D4E7D7] text-sm sm:text-base mt-2 leading-relaxed">
                Every action is executed by specialized AI agents coordinated by a central orchestrator—and paused for your confirmation before saving records or sending reminders.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenHowItWorks}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#0B4628] hover:bg-[#EAF3E7] text-sm font-semibold transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Interactive Step Guide</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {journeySteps.map((item) => (
              <div
                key={item.step}
                className="bg-[#115432] border border-[#246E48] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#9ED9AE]">
                    Step {item.step}
                  </span>
                  <h3 className="font-display font-bold text-base mt-1.5 text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#D7EAD9] leading-relaxed mt-2">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Government Schemes Directory */}
      <section id="schemes" className="py-14 sm:py-16 bg-white border-b border-[#E5EAE2] scroll-mt-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#14221B] tracking-tight">
                Verified Government Credit Schemes
              </h2>
              <p className="text-sm sm:text-base text-[#4E5E55] mt-1.5 max-w-2xl">
                Our curated rules engine checks your actual business profile and cash flow against official guidelines—explaining why you qualify and what is still missing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenWorkspace("schemes")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4628] hover:bg-[#08381F] text-white text-sm font-semibold transition-colors cursor-pointer self-start md:self-auto whitespace-nowrap"
            >
              <span>Check My Scheme Match</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {VERIFIED_SCHEMES.map((scheme) => (
              <div
                key={scheme.id}
                className="border border-[#E2E8DF] rounded-2xl p-6 bg-[#FAFBF8] flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#55635B] mb-2">
                    <span className="font-semibold text-[#0B4628]">{scheme.shortName}</span>
                    <span>
                      Limit: <strong className="font-mono text-[#14221B]">{scheme.maxLimit}</strong> · Verified{" "}
                      <span className="font-mono">{scheme.lastVerifiedDate}</span>
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg text-[#14221B]">{scheme.name}</h3>
                  <p className="text-sm text-[#415047] mt-1.5 leading-relaxed">{scheme.purpose}</p>

                  <ul className="mt-4 space-y-1.5">
                    {scheme.eligibilityRules.map((rule, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs sm:text-[13px] text-[#35443C]">
                        <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#E5EAE2] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <a
                    href={scheme.officialSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#0B4628] hover:underline"
                  >
                    <span>{scheme.officialSourceName}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenWorkspace("schemes")}
                    className="font-semibold text-[#14221B] hover:text-[#0B4628] cursor-pointer"
                  >
                    Evaluate Eligibility →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About, Privacy & Women Entrepreneur Fairness */}
      <section id="about" className="py-14 sm:py-16 bg-[#F6F8F4] scroll-mt-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
          <div className="max-w-3xl mb-10">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#14221B] tracking-tight">
              Built for Trust, Privacy & Fair Access
            </h2>
            <p className="text-sm sm:text-base text-[#4E5E55] mt-2 leading-relaxed">
              Every small business may not have an accountant, but every entrepreneur deserves clear financial guidance and an unbiased path to formal credit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E4EAE0] rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-[#EDF6EB] flex items-center justify-center mb-4">
                <Scale className="w-5 h-5 text-[#166534]" />
              </div>
              <h3 className="font-display font-bold text-base text-[#14221B]">
                Gender & Region-Blind Readiness
              </h3>
              <p className="text-sm text-[#4E5E55] mt-2 leading-relaxed">
                Demographic fields are strictly separated from financial readiness math. Identical cash flow and records always yield the same transparent score.
              </p>
            </div>

            <div className="bg-white border border-[#E4EAE0] rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-[#EDF6EB] flex items-center justify-center mb-4">
                <Lock className="w-5 h-5 text-[#166534]" />
              </div>
              <h3 className="font-display font-bold text-base text-[#14221B]">
                Explicit Consent & Provenance
              </h3>
              <p className="text-sm text-[#4E5E55] mt-2 leading-relaxed">
                Every figure in your loan pack clearly states whether it was user-reported, extracted from a photo, confirmed by you, or bank-verified.
              </p>
            </div>

            <div className="bg-white border border-[#E4EAE0] rounded-2xl p-6">
              <div className="w-10 h-10 rounded-xl bg-[#EDF6EB] flex items-center justify-center mb-4">
                <WifiOff className="w-5 h-5 text-[#166534]" />
              </div>
              <h3 className="font-display font-bold text-base text-[#14221B]">
                Offline Capture & Sync Ready
              </h3>
              <p className="text-sm text-[#4E5E55] mt-2 leading-relaxed">
                Record daily khata entries and queue uploads even in low-connectivity rural areas, then synchronize smoothly when connectivity returns.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-[#E5EAE2] py-8 mt-auto">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-display font-bold text-base text-[#14221B]">Khata-Sahayak</p>
            <p className="text-xs text-[#55635B] mt-0.5">
              Preparation & readiness indicator only — not an official credit score, loan approval, or lending decision.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#4E5E55]">
            <button type="button" onClick={() => onScrollToSection("features")} className="hover:text-[#0B4628] cursor-pointer">
              Features
            </button>
            <button type="button" onClick={() => onScrollToSection("schemes")} className="hover:text-[#0B4628] cursor-pointer">
              Schemes
            </button>
            <button type="button" onClick={onOpenHowItWorks} className="hover:text-[#0B4628] cursor-pointer">
              How it Works
            </button>
            <button
              type="button"
              onClick={() => onOpenWorkspace("loan-pack")}
              className="text-[#0B4628] font-semibold hover:underline cursor-pointer"
            >
              Open Loan Pack →
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
