import React, { useState } from "react";
import { X, ShieldCheck } from "lucide-react";
import { BusinessProfile, Language } from "../types";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: BusinessProfile;
  language: Language;
  onSaveProfile: (updated: BusinessProfile, lang: Language) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  profile,
  language,
  onSaveProfile,
}) => {
  const [form, setForm] = useState<BusinessProfile>(profile);
  const [selectedLang, setSelectedLang] = useState<Language>(language);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.ownerName.trim() || !form.businessName.trim()) {
      setError("Please enter both your name and business name.");
      return;
    }
    if (!form.consentGiven) {
      setError("Explicit consent is required before processing your financial records.");
      return;
    }
    setError("");
    onSaveProfile(form, selectedLang);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1F15]/50 backdrop-blur-xs">
      <div className="bg-white border border-[#DCE3D8] rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5EAE2] flex items-center justify-between bg-[#F7FAF5]">
          <div>
            <h2 className="font-display font-bold text-lg text-[#14221B]">
              Business Registration & Profile
            </h2>
            <p className="text-xs text-[#55635B]">
              Sign in or update your micro-enterprise details to personalize scheme matching
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#55635B] hover:bg-[#E7F0E4] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2A3931] mb-1">
                Entrepreneur Name
              </label>
              <input
                type="text"
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm focus:outline-none focus:border-[#0B4628]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2A3931] mb-1">
                Preferred Language
              </label>
              <select
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value as Language)}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm bg-white focus:outline-none focus:border-[#0B4628]"
              >
                <option value="en">English (EN)</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2A3931] mb-1">
              Business / Enterprise Name
            </label>
            <input
              type="text"
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm focus:outline-none focus:border-[#0B4628]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2A3931] mb-1">
                Business Category
              </label>
              <input
                type="text"
                value={form.businessType}
                onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm focus:outline-none focus:border-[#0B4628]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2A3931] mb-1">
                Location (City / District)
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm focus:outline-none focus:border-[#0B4628]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2A3931] mb-1">
                Years Running
              </label>
              <input
                type="number"
                min={0}
                max={60}
                value={form.yearsOperating}
                onChange={(e) => setForm({ ...form, yearsOperating: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm font-mono focus:outline-none focus:border-[#0B4628]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2A3931] mb-1">
                Loan Needed (₹)
              </label>
              <input
                type="number"
                min={10000}
                step={5000}
                value={form.requestedAmount}
                onChange={(e) => setForm({ ...form, requestedAmount: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm font-mono focus:outline-none focus:border-[#0B4628]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2A3931] mb-1">
                Ownership Profile
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as BusinessProfile["gender"] })}
                className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm bg-white focus:outline-none focus:border-[#0B4628]"
              >
                <option value="Woman Entrepreneur">Woman Entrepreneur</option>
                <option value="SHG Collective">SHG Collective</option>
                <option value="Male Entrepreneur">Male Entrepreneur</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2A3931] mb-1">
              Purpose of Financial Assistance
            </label>
            <input
              type="text"
              value={form.loanPurpose}
              onChange={(e) => setForm({ ...form, loanPurpose: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#D4DDD0] text-sm focus:outline-none focus:border-[#0B4628]"
            />
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F4F8F2] border border-[#DCE6D8] cursor-pointer">
            <input
              type="checkbox"
              checked={form.consentGiven}
              onChange={(e) => setForm({ ...form, consentGiven: e.target.checked })}
              className="mt-0.5 accent-[#0B4628]"
            />
            <span className="text-xs text-[#38473E] leading-relaxed">
              <strong className="text-[#14221B] inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#166534]" /> Explicit Consent:
              </strong>{" "}
              I authorize Khata-Sahayak to analyze my uploaded khata photos and voice entries solely to prepare my financial dossier. No data is shared externally without my approval.
            </span>
          </label>

          {error && <p className="text-xs text-red-700 font-medium">{error}</p>}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#D4DDD0] text-sm font-medium text-[#2A3931] hover:bg-[#F7FAF5] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#0B4628] hover:bg-[#08381F] text-white text-sm font-semibold cursor-pointer"
            >
              Save & Enter Workspace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
