import React, { useRef, useState } from "react";
import {
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  FileImage,
  Plus,
  Loader2,
  Edit3,
  Check,
} from "lucide-react";
import { Language, LedgerCategory, LedgerEntry, ProvenanceLabel } from "../../types";
import { formatINR } from "../../utils/calculations";

interface KhataDigitizerPanelProps {
  language: Language;
  ledger: LedgerEntry[];
  offlineMode: boolean;
  onAddEntries: (entries: LedgerEntry[]) => void;
  onUpdateEntry: (id: string, patch: Partial<LedgerEntry>) => void;
  onDeleteEntry: (id: string) => void;
  onLogAgent: (agentName: string, action: string, requiresApproval?: boolean) => void;
}

function createSampleKhataDataUrl(): string {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 420;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.fillStyle = "#FAF4E4";
  ctx.fillRect(0, 0, 640, 420);
  ctx.strokeStyle = "#D4C2A5";
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 608, 388);

  ctx.fillStyle = "#3E2F20";
  ctx.font = "italic bold 26px Georgia, serif";
  ctx.fillText("Khata Register — Nov 2026", 170, 56);

  ctx.strokeStyle = "#B9A07E";
  ctx.beginPath();
  ctx.moveTo(30, 74);
  ctx.lineTo(610, 74);
  ctx.moveTo(30, 114);
  ctx.lineTo(610, 114);
  ctx.moveTo(155, 74);
  ctx.lineTo(155, 380);
  ctx.moveTo(450, 74);
  ctx.lineTo(450, 380);
  ctx.stroke();

  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText("Date", 55, 100);
  ctx.fillText("Details / Customer", 175, 100);
  ctx.fillText("Amount (Rs)", 475, 100);

  const rows = [
    ["11/11", "Saree Stitching - Kavya", "3,200 (Paid)"],
    ["12/11", "Bought Cotton Thread & Lace", "950 (Exp)"],
    ["13/11", "Blouse Order - Suma (Udhaar)", "2,400 (Due)"],
    ["14/11", "Festival Kurta Tailoring", "6,800 (Paid)"],
  ];
  ctx.font = "italic 18px Georgia, serif";
  rows.forEach((row, idx) => {
    const y = 160 + idx * 55;
    ctx.strokeStyle = "#E6D7BE";
    ctx.beginPath();
    ctx.moveTo(30, y + 18);
    ctx.lineTo(610, y + 18);
    ctx.stroke();
    ctx.fillText(row[0], 50, y);
    ctx.fillText(row[1], 175, y);
    ctx.fillText(row[2], 468, y);
  });

  return canvas.toDataURL("image/png");
}

export const KhataDigitizerPanel: React.FC<KhataDigitizerPanelProps> = ({
  language,
  ledger,
  offlineMode,
  onAddEntries,
  onUpdateEntry,
  onDeleteEntry,
  onLogAgent,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [mimeType, setMimeType] = useState<string>("image/png");
  const [rawText, setRawText] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [extractSummary, setExtractSummary] = useState<string>("");
  const [pendingReview, setPendingReview] = useState<
    Array<{
      date: string;
      description: string;
      customerName: string;
      amount: number;
      category: LedgerCategory;
      confidence: number;
      flagUnclear: boolean;
      clarificationQuestion?: string;
    }>
  >([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState<string>("");
  const [editDesc, setEditDesc] = useState<string>("");
  const [filterCat, setFilterCat] = useState<"all" | LedgerCategory>("all");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    const targetMime = file.type && file.type.startsWith("image/") ? file.type : "image/jpeg";
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") return;
      const rawDataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600;
        if (img.width <= maxDim && img.height <= maxDim) {
          setMimeType(targetMime);
          setPreviewUrl(rawDataUrl);
          return;
        }
        const scale = Math.min(maxDim / img.width, maxDim / img.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setMimeType(targetMime);
          setPreviewUrl(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setMimeType("image/jpeg");
        setPreviewUrl(canvas.toDataURL("image/jpeg", 0.88));
      };
      img.onerror = () => {
        setMimeType(targetMime);
        setPreviewUrl(rawDataUrl);
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSampleKhata = () => {
    const dataUrl = createSampleKhataDataUrl();
    setPreviewUrl(dataUrl);
    setMimeType("image/png");
    setError("");
  };

  const handleExtract = async () => {
    if (!previewUrl && !rawText.trim()) {
      setError("Upload a khata photo, load the sample khata page, or type a handwritten note first.");
      return;
    }

    if (offlineMode) {
      // Offline capture fallback: save manual/raw note into local queue
      const offlineEntry: LedgerEntry = {
        id: "tx-off-" + Date.now(),
        date: "2026-11-15",
        description: rawText.trim() || "Queued Khata Photo Entry (Awaiting OCR Sync)",
        customerName: "Walk-in / General",
        amount: 2500,
        category: "income",
        confidence: 80,
        provenance: "User-Reported",
        sourceDoc: "Offline Capture Queue",
        needsConfirmation: true,
        offlinePendingSync: true,
      };
      onAddEntries([offlineEntry]);
      onLogAgent("Document Intelligence Agent", "Saved offline khata capture locally for later sync.");
      setRawText("");
      setPreviewUrl("");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/agents/extract-khata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: previewUrl || undefined,
          mimeType: previewUrl ? mimeType : undefined,
          rawText: rawText.trim() || undefined,
          language,
        }),
      });
      const rawTextBody = await res.text();
      let data: { error?: string; summary?: string; entries?: Array<Record<string, unknown>> } = {};
      try {
        data = rawTextBody ? JSON.parse(rawTextBody) : {};
      } catch {
        data = { error: rawTextBody || "Unexpected server response" };
      }

      if (!res.ok) {
        let msg = data.error || "Extraction failed";
        try {
          if (msg.trim().startsWith("{")) {
            const inner = JSON.parse(msg);
            if (inner?.error?.message) msg = inner.error.message;
          }
        } catch {
          /* ignore */
        }
        if (res.status === 503 || /503|UNAVAILABLE|high demand/i.test(msg)) {
          msg =
            "The AI model is temporarily busy due to high demand (503). Please wait a few seconds and click Retry.";
        }
        throw new Error(msg);
      }

      const entries = (data.entries || []).map((item: Record<string, unknown>) => ({
        date: String(item.date || "2026-11-15"),
        description: String(item.description || "Business entry"),
        customerName: String(item.customerName || "Walk-in"),
        amount: Number(item.amount) || 0,
        category: (["income", "expense", "pending"].includes(String(item.category))
          ? String(item.category)
          : "income") as LedgerCategory,
        confidence: Number(item.confidence) || 85,
        flagUnclear: Boolean(item.flagUnclear),
        clarificationQuestion: item.clarificationQuestion ? String(item.clarificationQuestion) : undefined,
      }));

      setPendingReview(entries);
      setExtractSummary(data.summary || `Extracted ${entries.length} entries for your review.`);
      onLogAgent(
        "Document Intelligence Agent",
        `Extracted ${entries.length} entries from uploaded record. Waiting for entrepreneur confirmation.`,
        true
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not extract khata image.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPending = () => {
    const newEntries: LedgerEntry[] = pendingReview.map((item, idx) => ({
      id: `tx-${Date.now()}-${idx}`,
      date: item.date,
      description: item.description,
      customerName: item.customerName,
      amount: item.amount,
      category: item.category,
      confidence: item.confidence,
      provenance: "Confirmed by Entrepreneur" as ProvenanceLabel,
      sourceDoc: previewUrl ? "Uploaded Khata Photo (AI OCR)" : "Informal Text Note",
      needsConfirmation: false,
      dueDate: item.category === "pending" ? item.date : undefined,
      paid: false,
    }));
    onAddEntries(newEntries);
    onLogAgent("Document Intelligence Agent", `Entrepreneur confirmed and saved ${newEntries.length} ledger entries.`);
    setPendingReview([]);
    setExtractSummary("");
    setPreviewUrl("");
    setRawText("");
  };

  const filteredLedger =
    filterCat === "all" ? ledger : ledger.filter((entry) => entry.category === filterCat);

  return (
    <div className="space-y-6">
      {/* Top Upload & Extraction Card */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display font-bold text-xl text-[#14221B]">
              Smart Khata Digitisation & Financial Proof Builder
            </h2>
            <p className="text-sm text-[#4E5E55] mt-0.5">
              Upload a photo of your handwritten notebook, bill, or receipt—AI extracts entries with confidence scores for your confirmation.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSampleKhata}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#C6D3C1] bg-[#F7FAF5] hover:bg-[#EAF3E7] text-xs font-semibold text-[#0B4628] cursor-pointer whitespace-nowrap self-start"
          >
            <FileImage className="w-4 h-4" />
            <span>Load Sample Handwritten Khata</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Upload Dropzone */}
          <div className="lg:col-span-6">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            {previewUrl ? (
              <div className="relative border border-[#D4DDD0] rounded-xl overflow-hidden bg-[#FAF8F1] p-3">
                <img
                  src={previewUrl}
                  alt="Uploaded handwritten khata page preview"
                  referrerPolicy="no-referrer"
                  className="w-full max-h-60 object-contain rounded-lg"
                />
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-xs text-[#4E5E55]">Ready for AI OCR extraction</span>
                  <button
                    type="button"
                    onClick={() => setPreviewUrl("")}
                    className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                  >
                    Remove Image
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-52 border-2 border-dashed border-[#C6D3C1] hover:border-[#0B4628] rounded-xl bg-[#F9FBF7] hover:bg-[#F2F7EF] flex flex-col items-center justify-center gap-2.5 p-6 transition-colors cursor-pointer"
              >
                <div className="w-11 h-11 rounded-full bg-[#E3F0DF] flex items-center justify-center">
                  <Upload className="w-5 h-5 text-[#0B4628]" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-[#14221B]">
                    Upload Khata Book Photo, Bill, or Receipt
                  </p>
                  <p className="text-xs text-[#55635B] mt-0.5">
                    Supports handwritten English, Kannada, or Hindi notebooks (JPG, PNG)
                  </p>
                </div>
              </button>
            )}
          </div>

          {/* Optional Informal Text Note + Extract Action */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2A3931] mb-1.5">
                Or Paste / Type Informal Notebook Entries
              </label>
              <textarea
                rows={5}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Example: 12/11 Bridal blouse stitching Savita Rs 3800 paid. 13/11 Bought silk lining Rs 1150. 14/11 Mohan Tailors balance Rs 2500 pending."
                className="w-full p-3 rounded-xl border border-[#D4DDD0] text-sm focus:outline-none focus:border-[#0B4628] bg-[#FCFDFB]"
              />
            </div>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => void handleExtract()}
                  className="px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white font-semibold whitespace-nowrap self-start sm:self-center cursor-pointer"
                >
                  Retry Extraction
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleExtract}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0B4628] hover:bg-[#08381F] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Document Intelligence Agent Extracting...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{offlineMode ? "Queue Entry Offline" : "Extract Structured Transactions"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Pending Human Confirmation Table */}
        {pendingReview.length > 0 && (
          <div className="mt-6 pt-5 border-t border-[#E5EAE2]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="font-display font-bold text-base text-[#14221B]">
                  Review & Confirm Extracted Entries
                </h3>
                <p className="text-xs text-[#4E5E55]">{extractSummary}</p>
              </div>
              <button
                type="button"
                onClick={handleConfirmPending}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#166534] hover:bg-[#0B4628] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm & Save to Digital Ledger</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-[#DCE3D8] rounded-xl">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#F4F8F2] text-[#2A3931] border-b border-[#DCE3D8]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Date</th>
                    <th className="py-2.5 px-3 font-semibold">Description</th>
                    <th className="py-2.5 px-3 font-semibold">Customer</th>
                    <th className="py-2.5 px-3 font-semibold">Category</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EC]">
                  {pendingReview.map((item, idx) => (
                    <tr key={idx} className={item.flagUnclear ? "bg-amber-50/70" : "bg-white"}>
                      <td className="py-2.5 px-3 font-mono text-xs">{item.date}</td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => {
                            const copy = [...pendingReview];
                            copy[idx].description = e.target.value;
                            setPendingReview(copy);
                          }}
                          className="w-full bg-transparent border-b border-transparent focus:border-[#0B4628] focus:outline-none"
                        />
                        {item.flagUnclear && (
                          <p className="text-[11px] text-amber-800 mt-0.5 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{item.clarificationQuestion || "Needs verification"}</span>
                          </p>
                        )}
                      </td>
                      <td className="py-2.5 px-3">{item.customerName}</td>
                      <td className="py-2.5 px-3">
                        <select
                          value={item.category}
                          onChange={(e) => {
                            const copy = [...pendingReview];
                            copy[idx].category = e.target.value as LedgerCategory;
                            setPendingReview(copy);
                          }}
                          className="text-xs border border-[#D4DDD0] rounded px-2 py-1 bg-white"
                        >
                          <option value="income">Income</option>
                          <option value="expense">Expense</option>
                          <option value="pending">Pending</option>
                        </select>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        <input
                          type="number"
                          value={item.amount}
                          onChange={(e) => {
                            const copy = [...pendingReview];
                            copy[idx].amount = Number(e.target.value);
                            setPendingReview(copy);
                          }}
                          className="w-24 text-right bg-transparent border-b border-[#D4DDD0] focus:border-[#0B4628] focus:outline-none"
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs">
                        {item.confidence}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Verified Digital Ledger & Provenance Table */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display font-bold text-lg text-[#14221B]">
              Digital Financial Ledger ({filteredLedger.length} entries)
            </h3>
            <p className="text-xs text-[#55635B]">
              Every figure maintains full source provenance so lenders can distinguish confirmed vs. self-reported records.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F1F5EE] rounded-lg self-start">
            {(["all", "income", "expense", "pending"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                  filterCat === cat ? "bg-white text-[#0B4628] shadow-xs" : "text-[#4E5E55] hover:text-[#14221B]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto border border-[#E5EAE2] rounded-xl">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#F7FAF5] text-[#2A3931] border-b border-[#E5EAE2]">
              <tr>
                <th className="py-3 px-3 font-semibold">Date</th>
                <th className="py-3 px-3 font-semibold">Description & Customer</th>
                <th className="py-3 px-3 font-semibold">Category</th>
                <th className="py-3 px-3 font-semibold">Proof Provenance</th>
                <th className="py-3 px-3 font-semibold text-right">Amount</th>
                <th className="py-3 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2EC]">
              {filteredLedger.map((entry) => {
                const isEditing = editingId === entry.id;
                return (
                  <tr key={entry.id} className="hover:bg-[#FAFBF8]">
                    <td className="py-3 px-3 font-mono text-xs text-[#4E5E55] whitespace-nowrap">
                      {entry.date}
                    </td>
                    <td className="py-3 px-3">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="w-full border border-[#0B4628] rounded px-2 py-1 text-xs"
                        />
                      ) : (
                        <>
                          <div className="font-medium text-[#14221B]">{entry.description}</div>
                          <div className="text-xs text-[#55635B]">
                            {entry.customerName} · {entry.sourceDoc}
                            {entry.offlinePendingSync ? " · Offline Queued" : ""}
                          </div>
                        </>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold capitalize ${
                          entry.category === "income"
                            ? "text-[#166534]"
                            : entry.category === "expense"
                            ? "text-[#4E5E55]"
                            : entry.paid
                            ? "text-[#166534]"
                            : "text-amber-700"
                        }`}
                      >
                        {entry.category === "pending" && entry.paid ? "Collected" : entry.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-xs text-[#415047]">
                      <span>{entry.provenance}</span>
                      <span className="text-[#7A867F] ml-1.5 font-mono">({entry.confidence}%)</span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-[#14221B] whitespace-nowrap">
                      {isEditing ? (
                        <input
                          type="number"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          className="w-24 text-right border border-[#0B4628] rounded px-2 py-1 text-xs"
                        />
                      ) : (
                        formatINR(entry.amount)
                      )}
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      {isEditing ? (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateEntry(entry.id, {
                              description: editDesc,
                              amount: Number(editAmount) || entry.amount,
                              provenance: "Confirmed by Entrepreneur",
                            });
                            setEditingId(null);
                          }}
                          className="p-1.5 text-[#166534] hover:bg-[#EAF3E7] rounded cursor-pointer"
                          title="Save"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(entry.id);
                              setEditDesc(entry.description);
                              setEditAmount(String(entry.amount));
                            }}
                            className="p-1.5 text-[#55635B] hover:text-[#0B4628] hover:bg-[#F1F6EE] rounded cursor-pointer"
                            title="Edit entry"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteEntry(entry.id)}
                            className="p-1.5 text-[#55635B] hover:text-red-700 hover:bg-red-50 rounded cursor-pointer"
                            title="Delete entry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Quick manual add */}
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() =>
              onAddEntries([
                {
                  id: "tx-manual-" + Date.now(),
                  date: "2026-11-15",
                  description: "Walk-in Stitching Receipt",
                  customerName: "Walk-in Customer",
                  amount: 1200,
                  category: "income",
                  confidence: 100,
                  provenance: "User-Reported",
                  sourceDoc: "Manual Quick Entry",
                },
              ])
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4628] hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Quick-Add Today's Cash Sale (₹1,200)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
