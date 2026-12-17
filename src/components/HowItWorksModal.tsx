import React, { useEffect, useState } from "react";
import {
  X,
  ArrowRight,
  ScanText,
  Mic,
  BarChart3,
  Landmark,
  FileCheck,
  FileText,
  RefreshCw,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { WorkspaceTab } from "../types";

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenWorkspace: (tab: WorkspaceTab) => void;
  onScrollToSection: () => void;
}

const STEPS: Array<{
  step: string;
  title: string;
  subtitle: string;
  desc: string;
  bullets: string[];
  tab: WorkspaceTab;
  ctaLabel: string;
  icon: React.ReactNode;
}> = [
  {
    step: "01",
    title: "Capture Handwritten Records",
    subtitle: "Keep using your paper khata book — no manual data entry needed",
    desc: "Snap a photo of your handwritten khata register, bills, or receipts—or paste rough notes. Our Document Intelligence Agent reads English, Kannada, and Hindi entries.",
    bullets: [
      "Extracts date, customer name, description, and INR amount",
      "Flags unclear handwriting with confidence scores",
      "Works offline by queueing entries for later sync",
    ],
    tab: "khata",
    ctaLabel: "Try Smart Khata OCR",
    icon: <ScanText className="w-6 h-6 text-[#0B4628]" />,
  },
  {
    step: "02",
    title: "Speak in Kannada, Hindi, or English",
    subtitle: "Voice-first assistant with human confirmation gates",
    desc: "Explain daily sales, expenses, or customer credit (udhaar) naturally by voice or text. Khata-Sahayak structures your entry and asks your confirmation before saving.",
    bullets: [
      "Multilingual voice input and read-aloud responses",
      "Detects customer pending payments like 'Ramesh owes ₹4,000'",
      "Guided 7-question Voice Financial Interview for profile setup",
    ],
    tab: "voice",
    ctaLabel: "Try Voice Assistant",
    icon: <Mic className="w-6 h-6 text-[#0B4628]" />,
  },
  {
    step: "03",
    title: "Analyse Cash Flow & Recover Dues",
    subtitle: "Turn raw records into monthly trends and polite reminders",
    desc: "View automatic monthly income vs. expense summaries, receivables ageing buckets, and generate polite WhatsApp payment reminders for overdue customers.",
    bullets: [
      "Automatic income regularity & expense-to-income ratios",
      "Ageing breakdown: 0–15 days, 16–30 days, and 30+ days overdue",
      "One-click polite reminder drafts in EN, KN, or HI",
    ],
    tab: "analysis",
    ctaLabel: "Open Finances & Recovery",
    icon: <BarChart3 className="w-6 h-6 text-[#0B4628]" />,
  },
  {
    step: "04",
    title: "Check Readiness & Match Schemes",
    subtitle: "Transparent, bias-free readiness + official scheme rules",
    desc: "See your transparent Loan Readiness Indicator (separated from gender and location) and match against verified PMMY MUDRA, PMEGP, Stand-Up India, and CGTMSE rules.",
    bullets: [
      "Live counterfactual fairness check proves 0% demographic bias",
      "Shows exactly why you qualify and any missing requirements",
      "Backed by official government portal references",
    ],
    tab: "schemes",
    ctaLabel: "Explore Gov. Schemes",
    icon: <Landmark className="w-6 h-6 text-[#0B4628]" />,
  },
  {
    step: "05",
    title: "Close Document Gaps & Export Loan Pack",
    subtitle: "Bank-ready PDF dossier + rejection recovery support",
    desc: "Spot missing KYC/Udyam documents, audit duplicates, and download a provenance-labeled Loan Preparation PDF. If a bank paused your file, upload the letter for a v2 fix plan.",
    bullets: [
      "Application Quality Checker spots duplicates & missing files",
      "Explicit entrepreneur approval gate before generating PDF",
      "Rejection Recovery Agent translates bank jargon into action steps",
    ],
    tab: "gap-closer",
    ctaLabel: "Open Gap-Closer Agent",
    icon: <FileCheck className="w-6 h-6 text-[#0B4628]" />,
  },
];

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({
  isOpen,
  onClose,
  onOpenWorkspace,
  onScrollToSection,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const current = STEPS[activeIndex];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="how-it-works-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white border border-[#DCE3D8] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#0B4628] text-white flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#9ED9AE]">
              Interactive Walkthrough · 5-Stage Journey
            </p>
            <h2 id="how-it-works-modal-title" className="font-display font-bold text-lg sm:text-xl">
              How Khata-Sahayak Works
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close How It Works Guide"
            className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Pills */}
        <div className="px-6 py-3 bg-[#F6F8F4] border-b border-[#E5EAE2] flex items-center gap-2 overflow-x-auto">
          {STEPS.map((item, idx) => (
            <button
              key={item.step}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                idx === activeIndex
                  ? "bg-[#0B4628] text-white"
                  : "bg-white border border-[#DCE3D8] text-[#2A3931] hover:border-[#0B4628]"
              }`}
            >
              {item.step}. {item.title.split(" ").slice(0, 2).join(" ")}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#EDF6EB] flex items-center justify-center shrink-0">
              {current.icon}
            </div>
            <div>
              <span className="font-mono text-xs font-bold text-[#166534]">
                STAGE {current.step} OF 05
              </span>
              <h3 className="font-display font-bold text-xl text-[#14221B] mt-0.5">
                {current.title}
              </h3>
              <p className="text-xs font-medium text-[#4E5E55]">{current.subtitle}</p>
            </div>
          </div>

          <p className="text-sm text-[#2A3931] leading-relaxed">{current.desc}</p>

          <div className="bg-[#F7FAF5] border border-[#DCE6D8] rounded-xl p-4 space-y-2">
            {current.bullets.map((bullet, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1F2F27]">
                <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWorkspace(current.tab);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B4628] hover:bg-[#08381F] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>{current.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onScrollToSection();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DDD0] text-xs font-semibold text-[#2A3931] hover:bg-[#F7FAF5] cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#166534]" />
                <span>View Full 8-Step Roadmap</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWorkspace("recovery");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DDD0] text-xs font-semibold text-[#2A3931] hover:bg-[#F7FAF5] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#166534]" />
                <span>Rejection Recovery</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="px-6 py-3.5 bg-[#FAFBF8] border-t border-[#E5EAE2] flex items-center justify-between">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D4DDD0] bg-white text-xs font-semibold text-[#2A3931] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="font-mono text-xs text-[#55635B]">
            {activeIndex + 1} / {STEPS.length}
          </span>

          {activeIndex < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setActiveIndex((i) => Math.min(STEPS.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#166534] hover:bg-[#0B4628] text-white text-xs font-semibold cursor-pointer"
            >
              <span>Next Step</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenWorkspace("overview");
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#0B4628] hover:bg-[#08381F] text-white text-xs font-semibold cursor-pointer"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
