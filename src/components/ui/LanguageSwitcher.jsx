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
  const { i18n } = useTranslation();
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
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs font-bold text-slate-200 hover:border-blue-500/60 hover:text-white shadow-sm transition-all cursor-pointer"
        aria-label="Select Language"
      >
        <span className="text-sm">{currentLang.flag}</span>
        <span className="font-semibold">{currentLang.native}</span>
        <span className="text-[10px] text-slate-400">({currentLang.short})</span>
        <span className="text-[10px] text-slate-500 ml-0.5">▼</span>
      </button>

      {/* Floating Glassmorphic Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-52 bg-slate-900/95 backdrop-blur-2xl border border-slate-700/90 rounded-2xl shadow-2xl p-1.5 z-50 animate-fadeIn">
          <div className="px-3 py-2 text-[10px] uppercase font-extrabold tracking-wider text-slate-400 border-b border-slate-800">
            Select Language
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
                      ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 font-bold shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{lang.flag}</span>
                    <div className="text-left">
                      <div className="font-bold text-slate-100">{lang.native}</div>
                      <div className="text-[10px] text-slate-400">{lang.label}</div>
                    </div>
                  </div>
                  {isSelected && <span className="text-blue-400 font-extrabold">✓</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
}
