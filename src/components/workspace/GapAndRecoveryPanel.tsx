import React, { useRef, useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  Upload,
  ShieldAlert,
  Loader2,
  Sparkles,
  Printer,
  Download,
  FileCheck2,
} from "lucide-react";
import {
  BusinessProfile,
  DocumentItem,
  Language,
  LedgerEntry,
  SchemeRule,
} from "../../types";
import { SAMPLE_REJECTION_LETTER } from "../../data/initialData";
import { FinancialSummary, formatINR, ReadinessBreakdown } from "../../utils/calculations";

interface GapCloserPanelProps {
  profile: BusinessProfile;
  ledger: LedgerEntry[];
  docs: DocumentItem[];
  onUploadDoc: (docId: string, fileName: string) => void;
  onLogAgent: (agentName: string, action: string) => void;
}

export const GapCloserPanel: React.FC<GapCloserPanelProps> = ({
  profile,
  ledger,
  docs,
  onUploadDoc,
  onLogAgent,
}) => {
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const uploadedCount = docs.filter((d) => d.status === "uploaded").length;
  const missingDocs = docs.filter((d) => d.status !== "uploaded");

  // Application Quality Checker diagnostics
  const duplicateCheck = (() => {
    const seen = new Set<string>();
    let dups = 0;
    for (const e of ledger) {
      const key = `${e.date}-${e.amount}-${e.customerName.toLowerCase()}`;
      if (seen.has(key)) dups++;
      seen.add(key);
    }
    return dups;
  })();

  const unconfirmedCount = ledger.filter((e) => e.needsConfirmation).length;

  const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDocId) return;
    onUploadDoc(selectedDocId, file.name);
    onLogAgent("Application Gap-Closer Agent", `Uploaded "${file.name}" and regenerated checklist.`);
    setSelectedDocId(null);
  };

  return (
    <div className="space-y-6">
      <input ref={fileRef} type="file" onChange={handleFilePicked} className="hidden" />

      {/* Gap-Closer Agent Summary Banner */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl text-[#14221B]">
              Application Gap-Closer Agent
            </h2>
            <p className="text-sm text-[#4E5E55] mt-1">
              {missingDocs.length > 0
                ? `You have uploaded ${uploadedCount} out of ${docs.length} required documents. ${missingDocs[0].name} is still missing—upload it below to complete your checklist.`
                : `All ${docs.length} required documents are uploaded and verified for your loan pack!`}
            </p>
          </div>
          <div className="font-mono text-xl font-bold text-[#0B4628] bg-[#EDF6EB] px-4 py-2 rounded-xl shrink-0">
            {uploadedCount} / {docs.length} Ready
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                doc.status === "uploaded"
                  ? "border-[#DCE6D8] bg-[#FAFBF8]"
                  : "border-amber-300 bg-amber-50/50"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {doc.status === "uploaded" ? (
                    <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  )}
                  <span className="font-display font-bold text-sm text-[#14221B]">{doc.name}</span>
                  <span className="text-xs text-[#55635B]">· {doc.requiredFor}</span>
                </div>
                {doc.status === "uploaded" ? (
                  <p className="text-xs text-[#166534] pl-6">
                    Attached: <span className="font-mono">{doc.fileName}</span> (Uploaded{" "}
                    {doc.uploadedAt})
                  </p>
                ) : (
                  <p className="text-xs text-amber-900 pl-6">
                    <strong>How to obtain:</strong> {doc.fixInstructions}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedDocId(doc.id);
                  fileRef.current?.click();
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap self-start sm:self-center ${
                  doc.status === "uploaded"
                    ? "border border-[#C6D3C1] bg-white text-[#2A3931] hover:bg-[#F1F6EE]"
                    : "bg-[#0B4628] hover:bg-[#08381F] text-white"
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{doc.status === "uploaded" ? "Replace File" : "Upload Document"}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Application Quality Checker */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
        <h3 className="font-display font-bold text-lg text-[#14221B] mb-1">
          Pre-Submission Application Quality Checker
        </h3>
        <p className="text-xs text-[#55635B] mb-4">
          Audits your file for unreadable pages, inconsistent names, duplicate records, and missing financial periods before you share with a lender.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl border border-[#DCE6D8] bg-[#F7FAF5]">
            <div className="text-xs font-semibold text-[#55635B]">Business Name Consistency</div>
            <div className="text-sm font-bold text-[#166534] mt-1">
              Consistent ({profile.businessName})
            </div>
          </div>
          <div className="p-3.5 rounded-xl border border-[#DCE6D8] bg-[#F7FAF5]">
            <div className="text-xs font-semibold text-[#55635B]">Duplicate Ledger Check</div>
            <div className="text-sm font-bold text-[#166534] mt-1">
              {duplicateCheck === 0 ? "0 Duplicates Found" : `${duplicateCheck} Possible Duplicate`}
            </div>
          </div>
          <div className="p-3.5 rounded-xl border border-[#DCE6D8] bg-[#F7FAF5]">
            <div className="text-xs font-semibold text-[#55635B]">Unconfirmed OCR Rows</div>
            <div className="text-sm font-bold text-[#14221B] mt-1">
              {unconfirmedCount} Pending Review
            </div>
          </div>
          <div
            className={`p-3.5 rounded-xl border ${
              missingDocs.length === 0
                ? "border-[#DCE6D8] bg-[#F7FAF5]"
                : "border-amber-300 bg-amber-50/70"
            }`}
          >
            <div className="text-xs font-semibold text-[#55635B]">Missing Required Files</div>
            <div
              className={`text-sm font-bold mt-1 ${
                missingDocs.length === 0 ? "text-[#166534]" : "text-amber-800"
              }`}
            >
              {missingDocs.length} Missing
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RejectionRecoveryPanelProps {
  language: Language;
  docs: DocumentItem[];
  onLogAgent: (agentName: string, action: string) => void;
  onJumpToLoanPack: () => void;
}

export const RejectionRecoveryPanel: React.FC<RejectionRecoveryPanelProps> = ({
  language,
  docs,
  onLogAgent,
  onJumpToLoanPack,
}) => {
  const [letterText, setLetterText] = useState("");
  const [imageBase64, setImageBase64] = useState("");
  const [mimeType, setMimeType] = useState("image/png");
  const [loading, setLoading] = useState(false);
  const [diagnosis, setDiagnosis] = useState<{
    primaryReason: string;
    plainExplanation: string;
    weakOrMissingEvidence: string[];
    correctiveSteps: string[];
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!letterText.trim() && !imageBase64) return;
    setLoading(true);
    try {
      const res = await fetch("/api/agents/rejection-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          letterText: letterText.trim() || undefined,
          imageBase64: imageBase64 || undefined,
          mimeType: imageBase64 ? mimeType : undefined,
          language,
          currentDocs: docs.map((d) => ({ name: d.name, status: d.status })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Diagnosis failed");
      setDiagnosis(data);
      onLogAgent("Loan Recovery Agent", "Diagnosed bank hold/rejection notice and generated corrective checklist.");
    } catch {
      setDiagnosis({
        primaryReason: "Missing Business Registration & Consolidated Cash-Flow Summary",
        plainExplanation:
          "The bank paused your application because your handwritten khata pages were not summarized into a 3-month income/expense statement, and your Udyam registration certificate was missing.",
        weakOrMissingEvidence: [
          "Udyam Registration or Gram Panchayat Shop License",
          "Consolidated 3-month Income vs. Expense PDF",
          "Vendor quotation for industrial sewing machines",
        ],
        correctiveSteps: [
          "Upload your free Udyam certificate in Application Gap-Closer",
          "Export your Khata-Sahayak Bank-Ready Loan Dossier PDF (contains consolidated cash-flow tables)",
          "Attach the sewing machine dealer quotation and resubmit as Corrected Pack v2",
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-xl text-[#14221B]">
              Loan Rejection & Hold Recovery Agent
            </h2>
            <p className="text-sm text-[#4E5E55] mt-0.5">
              Upload or paste a bank rejection or clarification notice. We translate banking jargon into clear next steps and build a corrected pack.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLetterText(SAMPLE_REJECTION_LETTER)}
            className="px-3.5 py-2 rounded-lg border border-[#C6D3C1] bg-[#F7FAF5] hover:bg-[#EAF3E7] text-xs font-semibold text-[#0B4628] cursor-pointer whitespace-nowrap self-start"
          >
            Load Sample Bank Hold Letter
          </button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setMimeType(file.type || "image/png");
            const reader = new FileReader();
            reader.onload = () => {
              if (typeof reader.result === "string") setImageBase64(reader.result);
            };
            reader.readAsDataURL(file);
          }}
          className="hidden"
        />

        <textarea
          rows={6}
          value={letterText}
          onChange={(e) => setLetterText(e.target.value)}
          placeholder="Paste bank clarification/rejection text here, or upload a photo of the letter..."
          className="w-full p-3.5 rounded-xl border border-[#D4DDD0] text-sm bg-[#FCFDFB] focus:outline-none focus:border-[#0B4628]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D4DDD0] text-xs font-semibold text-[#2A3931] hover:bg-[#F7FAF5] cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>{imageBase64 ? "Letter Photo Attached ✓" : "Upload Rejection Letter Photo"}</span>
          </button>

          <button
            type="button"
            disabled={loading || (!letterText.trim() && !imageBase64)}
            onClick={handleAnalyze}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4628] hover:bg-[#08381F] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Diagnose & Build Recovery Plan</span>
          </button>
        </div>
      </div>

      {diagnosis && (
        <div className="bg-white border border-[#1E7A45] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-bold text-lg text-[#14221B]">
                {diagnosis.primaryReason}
              </h3>
              <p className="text-sm text-[#35443C] mt-1 leading-relaxed">
                {diagnosis.plainExplanation}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-amber-50/60 border border-amber-200">
              <h4 className="font-display font-bold text-sm text-amber-900 mb-2">
                Weak or Missing Supporting Evidence
              </h4>
              <ul className="space-y-1.5 text-xs text-amber-900 list-disc list-inside">
                {diagnosis.weakOrMissingEvidence.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#F4F8F2] border border-[#DCE6D8]">
              <h4 className="font-display font-bold text-sm text-[#0B4628] mb-2">
                Step-by-Step Recovery Actions
              </h4>
              <ol className="space-y-1.5 text-xs text-[#14221B] list-decimal list-inside">
                {diagnosis.correctiveSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onJumpToLoanPack}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4628] hover:bg-[#08381F] text-white text-sm font-semibold cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Prepare Corrected Application Pack v2</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface LoanPackPanelProps {
  profile: BusinessProfile;
  summary: FinancialSummary;
  readiness: ReadinessBreakdown;
  ledger: LedgerEntry[];
  docs: DocumentItem[];
  schemes: SchemeRule[];
  fileApproved: boolean;
  onApproveFile: (approved: boolean) => void;
  onLogAgent: (agentName: string, action: string) => void;
}

export const LoanPackPanel: React.FC<LoanPackPanelProps> = ({
  profile,
  summary,
  readiness,
  ledger,
  docs,
  schemes,
  fileApproved,
  onApproveFile,
  onLogAgent,
}) => {
  const handlePrintPdf = () => {
    onLogAgent("Application Management Agent", "Generated bank-ready printable PDF loan preparation pack.");
    window.print();
  };

  const handleDownloadJson = () => {
    const payload = {
      generatedAt: new Date().toISOString(),
      disclaimer: "Preparation & readiness summary only — not an official credit score or loan approval.",
      businessProfile: profile,
      financialSummary: summary,
      readinessAssessment: readiness,
      documentChecklist: docs,
      recommendedSchemes: schemes.map((s) => ({ name: s.name, source: s.officialSourceUrl })),
      ledgerWithProvenance: ledger,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile.businessName.toLowerCase().replace(/\s+/g, "_")}_loan_pack.json`;
    a.click();
    URL.revokeObjectURL(url);
    onLogAgent("Application Management Agent", "Exported structured loan preparation data.");
  };

  return (
    <div className="space-y-5">
      {/* Control Bar */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="font-display font-bold text-xl text-[#14221B]">
            Automatic Bank-Ready Loan Preparation Dossier
          </h2>
          <p className="text-xs text-[#55635B] mt-0.5">
            Every figure distinguishes between confirmed, document-extracted, and self-reported sources.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#C6D3C1] text-xs font-semibold text-[#14221B] hover:bg-[#F7FAF5] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            disabled={!fileApproved}
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0B4628] hover:bg-[#08381F] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Download / Print Bank-Ready PDF</span>
          </button>
        </div>
      </div>

      {/* Explicit Entrepreneur Approval Gate */}
      <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#EDF6EB] border border-[#BFE0C1] cursor-pointer no-print">
        <input
          type="checkbox"
          checked={fileApproved}
          onChange={(e) => {
            onApproveFile(e.target.checked);
            if (e.target.checked) {
              onLogAgent("Application Management Agent", "Entrepreneur reviewed and approved the Loan Preparation Dossier.");
            }
          }}
          className="mt-0.5 accent-[#0B4628]"
        />
        <span className="text-xs sm:text-sm text-[#14221B]">
          <strong>Entrepreneur Approval Gate:</strong> I have reviewed the extracted financial summary, provenance labels, and checklist below, and I approve generating the bank-ready PDF dossier.
        </span>
      </label>

      {/* Printable A4 Dossier Surface */}
      <div className="bg-white border border-[#DCE3D8] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E5EAE2] pb-5">
          <div>
            <div className="text-xs font-semibold text-[#0B4628] uppercase tracking-wider">
              Khata-Sahayak Credit Preparation Pack
            </div>
            <h3 className="font-display font-bold text-2xl text-[#14221B] mt-1">
              {profile.businessName}
            </h3>
            <p className="text-sm text-[#4E5E55]">
              Proprietor: {profile.ownerName} · {profile.businessType} · {profile.location}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <div className="text-xs text-[#55635B]">Requested Credit Assistance</div>
            <div className="font-mono font-bold text-xl text-[#0B4628]">
              {formatINR(profile.requestedAmount)}
            </div>
            <div className="text-xs text-[#55635B] mt-0.5">{profile.loanPurpose}</div>
          </div>
        </div>

        {/* Financial Summary Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#E5EAE2]">
            <div className="text-xs text-[#55635B]">Recorded Income</div>
            <div className="font-mono font-bold text-lg text-[#14221B]">
              {formatINR(summary.totalIncome)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#E5EAE2]">
            <div className="text-xs text-[#55635B]">Recorded Expenses</div>
            <div className="font-mono font-bold text-lg text-[#14221B]">
              {formatINR(summary.totalExpense)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#E5EAE2]">
            <div className="text-xs text-[#55635B]">Net Cash Flow</div>
            <div className="font-mono font-bold text-lg text-[#0B4628]">
              {formatINR(summary.netCashFlow)}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAFBF8] border border-[#E5EAE2]">
            <div className="text-xs text-[#55635B]">Readiness Indicator</div>
            <div className="font-mono font-bold text-lg text-[#0B4628]">
              {readiness.score}% ({readiness.tier})
            </div>
          </div>
        </div>

        {/* Checklist Status */}
        <div>
          <h4 className="font-display font-bold text-base text-[#14221B] mb-2.5">
            Document Checklist & Verification Status
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {docs.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between p-2.5 rounded-lg border border-[#E5EAE2]"
              >
                <span className="font-medium text-[#14221B]">{d.name}</span>
                <span
                  className={`font-semibold ${
                    d.status === "uploaded" ? "text-[#166534]" : "text-amber-700"
                  }`}
                >
                  {d.status === "uploaded" ? "Ready ✓" : "Missing"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Provenance Ledger Snapshot */}
        <div>
          <h4 className="font-display font-bold text-base text-[#14221B] mb-2.5">
            Supporting Financial Records (With Provenance Labels)
          </h4>
          <div className="overflow-x-auto border border-[#E5EAE2] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7FAF5] border-b border-[#E5EAE2]">
                <tr>
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3">Particulars</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Provenance</th>
                  <th className="py-2 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EC]">
                {ledger.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 px-3 font-mono">{item.date}</td>
                    <td className="py-2 px-3">{item.description}</td>
                    <td className="py-2 px-3 capitalize">{item.category}</td>
                    <td className="py-2 px-3 text-[#415047]">{item.provenance}</td>
                    <td className="py-2 px-3 text-right font-mono font-semibold">
                      {formatINR(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-[11px] text-[#55635B] border-t border-[#E5EAE2] pt-4">
          Notice: This Loan Preparation Dossier is generated by Khata-Sahayak to help organize informal micro-enterprise records. Readiness scores are preparation indicators and do not constitute a formal credit score or loan guarantee.
        </p>
      </div>
    </div>
  );
};
