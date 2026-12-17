import React, { useState } from "react";
import { Globe, Menu, X, ChevronDown } from "lucide-react";
import { Language } from "../types";
import { TRANSLATIONS } from "../data/translations";

interface NavbarProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  activeView: "landing" | "workspace";
  onNavigateLanding: (sectionId?: string) => void;
  onEnterWorkspace: () => void;
  onOpenLogin: () => void;
  ownerName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  language,
  onChangeLanguage,
  activeView,
  onNavigateLanding,
  onEnterWorkspace,
  onOpenLogin,
  ownerName,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const t = TRANSLATIONS[language];

  const langCodeLabel = language === "en" ? "EN" : language === "kn" ? "KN" : "HI";

  const handleNavClick = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateLanding(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-[#E5EAE2] no-print">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Left: Brand Mark */}
        <button
          type="button"
          onClick={() => handleNavClick()}
          className="flex items-center gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4628] rounded-lg pr-2 shrink-0"
        >
          <div className="w-10 h-10 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none" aria-hidden="true">
              {/* Open Khata book icon in forest green */}
              <path
                d="M6 12C12 10 19 11 24 14C29 11 36 10 42 12V36C36 34 29 35 24 38C19 35 12 34 6 36V12Z"
                fill="#0B4628"
              />
              <path
                d="M9 14.5C14 13 19.5 13.8 23.5 16.5V35C19.5 32.5 14 31.8 9 33V14.5Z"
                fill="#FFFFFF"
              />
              <path
                d="M39 14.5C34 13 28.5 13.8 24.5 16.5V35C28.5 32.5 34 31.8 39 33V14.5Z"
                fill="#FFFFFF"
              />
              <path d="M12 19H20M12 23.5H20M12 28H18" stroke="#166534" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M28 19H36M28 23.5H36M28 28H34" stroke="#166534" strokeWidth="1.8" strokeLinecap="round" />
              <path
                d="M4 36.5C11 35 18 36 24 39C30 36 37 35 44 36.5"
                stroke="#0B4628"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-display font-bold text-[19px] sm:text-[21px] tracking-tight text-[#14221B] whitespace-nowrap">
              Khata-Sahayak
            </span>
            <span className="hidden sm:block text-[11.5px] text-[#55635B] font-medium whitespace-nowrap">
              {t.brandTagline}
            </span>
          </div>
        </button>

        {/* Subtle vertical divider matching design */}
        <div className="hidden lg:block h-7 w-px bg-[#DCE3D8]" aria-hidden="true" />

        {/* Center Navigation Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-2 xl:gap-5 text-[15px] font-medium text-[#2A3931]">
          <button
            type="button"
            onClick={() => handleNavClick()}
            className={`px-4 py-1.5 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === "landing"
                ? "bg-[#DFF0D8] text-[#0B4628] font-semibold"
                : "hover:text-[#0B4628] hover:bg-[#F1F6EE]"
            }`}
          >
            {t.nav.home}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("features")}
            className="px-3 py-1.5 rounded-lg hover:text-[#0B4628] hover:bg-[#F1F6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.features}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("schemes")}
            className="px-3 py-1.5 rounded-lg hover:text-[#0B4628] hover:bg-[#F1F6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.schemes}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("how-it-works")}
            className="px-3 py-1.5 rounded-lg hover:text-[#0B4628] hover:bg-[#F1F6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.howItWorks}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("about")}
            className="px-3 py-1.5 rounded-lg hover:text-[#0B4628] hover:bg-[#F1F6EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.about}
          </button>
        </nav>

        {/* Right Controls: Language Switcher + Login / Workspace */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Language Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-label="Select Language"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4DDD0] bg-white hover:bg-[#F7FAF5] text-sm font-medium text-[#1F2F27] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-4 h-4 text-[#166534]" />
              <span>{langCodeLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#55635B]" />
            </button>

            {langMenuOpen && (
              <div
                onMouseLeave={() => setLangMenuOpen(false)}
                className="absolute right-0 mt-1.5 w-40 bg-white border border-[#DCE3D8] rounded-xl shadow-lg py-1.5 z-50"
              >
                {[
                  { code: "en" as Language, label: "English (EN)" },
                  { code: "kn" as Language, label: "ಕನ್ನಡ (KN)" },
                  { code: "hi" as Language, label: "हिन्दी (HI)" },
                ].map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      onChangeLanguage(opt.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-[#F1F6EE] cursor-pointer ${
                      language === opt.code ? "font-semibold text-[#0B4628] bg-[#F1F6EE]" : "text-[#2A3931]"
                    }`}
                  >
                    <span>{opt.label}</span>
                    {language === opt.code && <span className="text-xs text-[#0B4628]">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Primary Login / Profile Button */}
          {activeView === "landing" ? (
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 sm:px-5 py-2 rounded-lg bg-[#0B4628] hover:bg-[#08381F] text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              {ownerName ? t.nav.workspace : t.nav.login}
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 py-2 rounded-lg border border-[#0B4628] text-[#0B4628] hover:bg-[#F1F6EE] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {ownerName || t.nav.login}
            </button>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg border border-[#D4DDD0] text-[#1F2F27] hover:bg-[#F1F6EE]"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E5EAE2] bg-white px-4 py-3 space-y-1.5 shadow-md">
          <button
            type="button"
            onClick={() => handleNavClick()}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold bg-[#DFF0D8] text-[#0B4628]"
          >
            {t.nav.home}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("features")}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2A3931] hover:bg-[#F1F6EE]"
          >
            {t.nav.features}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("schemes")}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2A3931] hover:bg-[#F1F6EE]"
          >
            {t.nav.schemes}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("how-it-works")}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2A3931] hover:bg-[#F1F6EE]"
          >
            {t.nav.howItWorks}
          </button>
          <button
            type="button"
            onClick={() => handleNavClick("about")}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2A3931] hover:bg-[#F1F6EE]"
          >
            {t.nav.about}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onEnterWorkspace();
            }}
            className="block w-full text-center px-3 py-2.5 rounded-lg text-sm font-semibold bg-[#0B4628] text-white mt-2"
          >
            {t.nav.workspace}
          </button>
        </div>
      )}
    </header>
  );
};
