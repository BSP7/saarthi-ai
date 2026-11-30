import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', flag: '🇺🇸', short: 'EN' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', flag: '🇮🇳', short: 'HI' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', flag: '🇮🇳', short: 'KN' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', flag: '🇮🇳', short: 'TE' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', flag: '🇮🇳', short: 'TA' }
];

export default function LanguageSwitcher({ className = '' }) {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const currentLang = LANGUAGES.find(l => l.code === i18n.language) || LANGUAGES[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (code) => {
    i18n.changeLanguage(code);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#164346]/90 border border-[#D8D7D2]/25/80 text-xs font-bold text-[#D8D7D2] hover:border-[#9E2E1E]/60 hover:text-white shadow-sm transition-all cursor-pointer"
        aria-label="Select Language"
      >
        <span className="text-sm">{currentLang.flag}</span>
        <span className="font-semibold">{currentLang.native}</span>
        <span className="text-[10px] text-[#D8D7D2]/70">({currentLang.short})</span>
        <span className="text-[10px] text-[#D8D7D2]/50 ml-0.5">▼</span>
      </button>

      {/* Floating Glassmorphic Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-52 bg-[#164346]/95 backdrop-blur-2xl border border-[#D8D7D2]/25/90 rounded-2xl shadow-2xl p-1.5 z-50 animate-fadeIn">
          <div className="px-3 py-2 text-[10px] uppercase font-extrabold tracking-wider text-[#D8D7D2]/70 border-b border-[#D8D7D2]/15">
            {t('select_language', 'Select Language')}
          </div>
          <div className="space-y-1 mt-1">
            {LANGUAGES.map((lang) => {
              const isSelected = i18n.language === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-[#9E2E1E]/20 text-[#D8D7D2] border border-[#9E2E1E]/40 font-bold shadow-sm'
                      : 'text-[#D8D7D2]/85 hover:bg-[#164346]/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{lang.flag}</span>
                    <div className="text-left">
                      <div className="font-bold text-[#D8D7D2]">{lang.native}</div>
                      <div className="text-[10px] text-[#D8D7D2]/70">{lang.label}</div>
                    </div>
                  </div>
                  {isSelected && <span className="text-[#D8D7D2] font-extrabold">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
