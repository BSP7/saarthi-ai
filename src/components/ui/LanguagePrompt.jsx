import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from './LanguageSwitcher';

export default function LanguagePrompt() {
  const { i18n, t } = useTranslation();
  const [open, setOpen] = useState(() => {
    try {
      return !localStorage.getItem('saarthi_language');
    } catch {
      return false;
    }
  });

  if (!open) return null;

  const choose = (code) => {
    i18n.changeLanguage(code);
    try {
      localStorage.setItem('saarthi_language', code);
    } catch {}
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fadeIn">
      <div className="card-gradient max-w-md w-full space-y-5 border border-[#D8D7D2]/20 text-center">
        <div className="space-y-1">
          <div className="text-3xl">🌐</div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display">
            {t('lang_prompt_title', 'Choose Your Preferred Language')}
          </h2>
          <p className="text-xs text-[#D8D7D2]/70">
            {t('lang_prompt_desc', 'Select a language to personalize your Saarthi AI experience. You can change it anytime from the top bar.')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => choose(lang.code)}
              className="flex items-center gap-3 p-3 rounded-xl bg-[#182B30]/90 hover:bg-[#9E2E1E]/25 border border-[#D8D7D2]/15 hover:border-[#9E2E1E] transition-all cursor-pointer"
            >
              <span className="text-2xl">{lang.flag}</span>
              <div>
                <div className="font-bold text-sm text-[#D8D7D2]">{lang.native}</div>
                <div className="text-[11px] text-[#D8D7D2]/60">{lang.label}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
