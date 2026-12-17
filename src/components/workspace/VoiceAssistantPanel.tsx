import React, { useState } from "react";
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  CheckCircle2,
  Loader2,
  ClipboardList,
} from "lucide-react";
import { BusinessProfile, Language, LedgerCategory, LedgerEntry } from "../../types";
import { FinancialSummary, formatINR } from "../../utils/calculations";

interface VoiceAssistantPanelProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  profile: BusinessProfile;
  summary: FinancialSummary;
  onAddEntry: (entry: LedgerEntry) => void;
  onMarkCustomerPaid: (customerName: string) => void;
  onUpdateProfile: (patch: Partial<BusinessProfile>) => void;
  onLogAgent: (agentName: string, action: string, requiresApproval?: boolean) => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  followUp?: string;
  proposedAction?: {
    actionType: string;
    proposedEntry?: {
      date: string;
      description: string;
      customerName: string;
      amount: number;
      category: LedgerCategory;
    };
    confirmed?: boolean;
  };
}

const INTERVIEW_QUESTIONS = [
  { key: "businessType", q: "What type of business do you operate?" },
  { key: "yearsOperating", q: "How many years have you been running it?" },
  { key: "monthlyAvgIncome", q: "What is your approximate monthly income (₹)?" },
  { key: "monthlyAvgExpense", q: "What are your regular monthly expenses (₹)?" },
  { key: "existingLoansMonthlyEmi", q: "Do you currently pay any monthly loan EMIs (₹)?" },
  { key: "loanPurpose", q: "Why do you need financial assistance?" },
  { key: "requestedAmount", q: "How much loan amount do you need (₹)?" },
];

export const VoiceAssistantPanel: React.FC<VoiceAssistantPanelProps> = ({
  language,
  onChangeLanguage,
  profile,
  summary,
  onAddEntry,
  onMarkCustomerPaid,
  onUpdateProfile,
  onLogAgent,
}) => {
  const [mode, setMode] = useState<"assistant" | "interview">("assistant");
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      text:
        language === "kn"
          ? "ನಮಸ್ಕಾರ! ನಾನು ಖಾತಾ-ಸಹಾಯಕ. ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಆದಾಯ, ಖರ್ಚು ಅಥವಾ ಬಾಕಿ ಪಾವತಿಗಳ ಬಗ್ಗೆ ಕನ್ನಡ, ಹಿಂದಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾತನಾಡಿ."
          : language === "hi"
          ? "नमस्ते! मैं खाता-सहायक हूँ। अपने व्यापार की आय, खर्च या बकाया भुगतान के बारे में कन्नड़, हिंदी या अंग्रेजी में बोलें या लिखें।"
          : `Namaste ${profile.ownerName}! Tell me about today's sales, expenses, or pending payments in English, Kannada, or Hindi—or ask about your cash flow.`,
    },
  ]);

  // Voice Financial Interview State
  const [interviewStep, setInterviewStep] = useState(0);
  const [interviewAnswer, setInterviewAnswer] = useState("");
  const [interviewSavedMsg, setInterviewSavedMsg] = useState("");

  const speakText = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN";
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  };

  const startVoiceRecognition = (target: "assistant" | "interview") => {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessages((prev) => [
        ...prev,
        {
          id: "msg-nospeech-" + Date.now(),
          role: "assistant",
          text: "Browser microphone speech recognition is unavailable here—please type your command or click a quick sample phrase below.",
        },
      ]);
      return;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRecognition as any)();
    recognition.lang = language === "kn" ? "kn-IN" : language === "hi" ? "hi-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      setListening(false);
      if (target === "assistant") {
        setInput(transcript);
        void sendVoicePrompt(transcript);
      } else {
        setInterviewAnswer(transcript);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const sendVoicePrompt = async (promptText?: string) => {
    const textToSend = (promptText ?? input).trim();
    if (!textToSend || loading) return;

    const userMsg: ChatMessage = {
      id: "u-" + Date.now(),
      role: "user",
      text: textToSend,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/agents/voice-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: textToSend,
          language,
          businessProfile: profile,
          recentTotals: {
            totalIncome: summary.totalIncome,
            totalExpense: summary.totalExpense,
            totalPending: summary.totalPending,
            netCashFlow: summary.netCashFlow,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Voice assistant failed");

      const assistantMsg: ChatMessage = {
        id: "a-" + Date.now(),
        role: "assistant",
        text: data.reply || "I processed your request.",
        followUp: data.followUpQuestion,
        proposedAction:
          data.actionType && data.actionType !== "none"
            ? {
                actionType: data.actionType,
                proposedEntry: data.proposedEntry,
                confirmed: false,
              }
            : undefined,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      speakText(assistantMsg.text);
      onLogAgent("Voice Business Assistant", `Processed voice query in ${language.toUpperCase()}.`);
    } catch (err: unknown) {
      setMessages((prev) => [
        ...prev,
        {
          id: "err-" + Date.now(),
          role: "assistant",
          text: err instanceof Error ? err.message : "Could not reach assistant.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmVoiceAction = (msgId: string) => {
    const target = messages.find((m) => m.id === msgId);
    if (!target?.proposedAction) return;

    const { actionType, proposedEntry } = target.proposedAction;
    if (actionType === "add_ledger" && proposedEntry) {
      onAddEntry({
        id: "tx-voice-" + Date.now(),
        date: proposedEntry.date || "2026-11-15",
        description: proposedEntry.description || "Voice recorded transaction",
        customerName: proposedEntry.customerName || "Walk-in Customer",
        amount: Number(proposedEntry.amount) || 0,
        category: proposedEntry.category || "pending",
        confidence: 95,
        provenance: "Confirmed by Entrepreneur",
        sourceDoc: `Voice Entry (${language.toUpperCase()})`,
        dueDate: proposedEntry.category === "pending" ? proposedEntry.date || "2026-11-15" : undefined,
        paid: false,
      });
      onLogAgent(
        "Voice Business Assistant",
        `Confirmed & added voice ledger entry: ${proposedEntry.customerName} (${formatINR(proposedEntry.amount)}).`
      );
    } else if (actionType === "mark_paid" && proposedEntry?.customerName) {
      onMarkCustomerPaid(proposedEntry.customerName);
    }

    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.proposedAction
          ? { ...m, proposedAction: { ...m.proposedAction, confirmed: true } }
          : m
      )
    );
  };

  const handleSaveInterviewStep = () => {
    const q = INTERVIEW_QUESTIONS[interviewStep];
    if (!q) return;
    if (interviewAnswer.trim()) {
      const numeric = Number(interviewAnswer.replace(/[^0-9.]/g, ""));
      if (["yearsOperating", "monthlyAvgIncome", "monthlyAvgExpense", "existingLoansMonthlyEmi", "requestedAmount"].includes(q.key)) {
        if (!Number.isNaN(numeric)) {
          onUpdateProfile({ [q.key]: numeric });
        }
      } else {
        onUpdateProfile({ [q.key]: interviewAnswer.trim() });
      }
      onLogAgent("Voice Financial Interview", `Updated ${q.key} from entrepreneur response.`);
    }
    setInterviewAnswer("");
    if (interviewStep < INTERVIEW_QUESTIONS.length - 1) {
      setInterviewStep((s) => s + 1);
    } else {
      setInterviewSavedMsg("Structured business profile updated from your interview!");
    }
  };

  return (
    <div className="space-y-5">
      {/* Mode & Language Header */}
      <div className="bg-white border border-[#E2E8DF] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-[#F1F5EE] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setMode("assistant")}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              mode === "assistant" ? "bg-white text-[#0B4628] shadow-xs" : "text-[#4E5E55]"
            }`}
          >
            Voice Ledger & Q&A
          </button>
          <button
            type="button"
            onClick={() => setMode("interview")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              mode === "interview" ? "bg-white text-[#0B4628] shadow-xs" : "text-[#4E5E55]"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>Voice Financial Interview</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-[#55635B]">Voice Language:</span>
          {(["en", "kn", "hi"] as Language[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onChangeLanguage(l)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                language === l
                  ? "bg-[#0B4628] text-white border-[#0B4628]"
                  : "bg-white text-[#2A3931] border-[#D4DDD0]"
              }`}
            >
              {l === "en" ? "English" : l === "kn" ? "ಕನ್ನಡ" : "हिन्दी"}
            </button>
          ))}
        </div>
      </div>

      {mode === "assistant" ? (
        <div className="bg-white border border-[#E2E8DF] rounded-2xl overflow-hidden flex flex-col">
          {/* Quick sample prompts */}
          <div className="px-5 py-3 bg-[#F7FAF5] border-b border-[#E5EAE2] flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#55635B]">Try asking:</span>
            {[
              "Ramesh owes me ₹4,000 from last month",
              "Sold 6 silk blouses for ₹5,400 today",
              "ರಮೇಶ್ ನನಗೆ ₹4,000 ಕೊಡಬೇಕಾಗಿದೆ",
              "आज ₹3,200 की सिलाई आय हुई",
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => void sendVoicePrompt(sample)}
                className="text-xs px-3 py-1 rounded-lg bg-white border border-[#D4DDD0] hover:border-[#0B4628] text-[#1F2F27] cursor-pointer"
              >
                "{sample}"
              </button>
            ))}
          </div>

          {/* Conversation Stream */}
          <div className="p-5 space-y-4 max-h-[420px] overflow-y-auto">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#0B4628] text-white"
                      : "bg-[#F4F8F2] text-[#14221B] border border-[#DCE6D8]"
                  }`}
                >
                  <p>{m.text}</p>
                  {m.followUp && <p className="text-xs text-[#415047] mt-1.5 italic">{m.followUp}</p>}

                  {m.role === "assistant" && (
                    <button
                      type="button"
                      onClick={() => speakText(m.text)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B4628] hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Read Aloud</span>
                    </button>
                  )}
                </div>

                {/* Human-Confirmation Action Box */}
                {m.proposedAction?.proposedEntry && (
                  <div className="mt-2 max-w-[85%] bg-white border border-[#1E7A45] rounded-xl p-3.5 shadow-xs space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-[#0B4628]">
                        Proposed Ledger Entry — Confirm to Save
                      </span>
                      <span className="font-mono text-sm font-bold text-[#14221B]">
                        {formatINR(m.proposedAction.proposedEntry.amount)}
                      </span>
                    </div>
                    <p className="text-xs text-[#415047]">
                      {m.proposedAction.proposedEntry.customerName} ·{" "}
                      {m.proposedAction.proposedEntry.description} (
                      <span className="capitalize font-semibold">
                        {m.proposedAction.proposedEntry.category}
                      </span>
                      )
                    </p>
                    {m.proposedAction.confirmed ? (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Confirmed & Saved to Digital Ledger</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleConfirmVoiceAction(m.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-[#0B4628] hover:bg-[#08381F] text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm & Add to Ledger
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#55635B]">
                <Loader2 className="w-4 h-4 animate-spin text-[#0B4628]" />
                <span>Khata-Sahayak Voice Agent thinking...</span>
              </div>
            )}
          </div>

          {/* Voice Mic + Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendVoicePrompt();
            }}
            className="p-4 border-t border-[#E5EAE2] bg-[#FAFBF8] flex items-center gap-2.5"
          >
            <button
              type="button"
              onClick={() => startVoiceRecognition("assistant")}
              className={`p-3 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                listening
                  ? "bg-red-600 text-white border-red-600"
                  : "bg-white text-[#0B4628] border-[#C6D3C1] hover:bg-[#EDF6EB]"
              }`}
              title="Speak in Kannada, Hindi, or English"
            >
              {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                listening
                  ? "Listening... speak now"
                  : "Speak or type in English, ಕನ್ನಡ, or हिन्दी..."
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#D4DDD0] bg-white text-sm focus:outline-none focus:border-[#0B4628]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-[#0B4628] hover:bg-[#08381F] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      ) : (
        /* Voice Financial Interview */
        <div className="bg-white border border-[#E2E8DF] rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-lg text-[#14221B]">
                Conversational Business Profile Interview
              </h3>
              <p className="text-xs text-[#55635B]">
                Answer naturally by voice or text—skip any question and return anytime.
              </p>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0B4628]">
              Question {interviewStep + 1} / {INTERVIEW_QUESTIONS.length}
            </span>
          </div>

          <div className="p-5 rounded-xl bg-[#F4F8F2] border border-[#DCE6D8]">
            <p className="font-display font-bold text-base text-[#14221B]">
              {INTERVIEW_QUESTIONS[interviewStep].q}
            </p>
            <div className="mt-3 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => startVoiceRecognition("interview")}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#C6D3C1] text-xs font-semibold text-[#0B4628] cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                <span>Speak Answer</span>
              </button>
              <input
                type="text"
                value={interviewAnswer}
                onChange={(e) => setInterviewAnswer(e.target.value)}
                placeholder={`Current: ${String(
                  profile[INTERVIEW_QUESTIONS[interviewStep].key as keyof BusinessProfile] ?? ""
                )}`}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#D4DDD0] bg-white text-sm focus:outline-none focus:border-[#0B4628]"
              />
            </div>
          </div>

          {interviewSavedMsg && (
            <div className="p-3 rounded-xl bg-[#EDF6EB] border border-[#C2DFBE] text-xs font-semibold text-[#0B4628]">
              {interviewSavedMsg}
            </div>
          )}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setInterviewStep((s) => (s + 1) % INTERVIEW_QUESTIONS.length)
              }
              className="px-4 py-2 rounded-lg border border-[#D4DDD0] text-xs font-semibold text-[#4E5E55] hover:bg-[#F7FAF5] cursor-pointer"
            >
              Skip Question
            </button>
            <button
              type="button"
              onClick={handleSaveInterviewStep}
              className="px-5 py-2.5 rounded-xl bg-[#0B4628] hover:bg-[#08381F] text-white text-sm font-semibold cursor-pointer"
            >
              Save & Next Question
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
