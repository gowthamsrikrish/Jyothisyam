import React from 'react';
import { BookOpen } from 'lucide-react';
import { LanguageCode } from '../engine/types';
import { t } from '../i18n/labels';

interface HelpTipBannerProps {
  lang: LanguageCode;
  text: string;
  onOpenGuide: () => void;
}

export const HelpTipBanner: React.FC<HelpTipBannerProps> = ({ lang, text, onOpenGuide }) => (
  <div className="no-print flex flex-wrap items-center justify-between gap-2 px-1 py-0.5 text-[11.5px] text-muted-theme border-b border-theme/70">
    <span className="inline-flex items-center gap-1.5 italic font-display text-[13.5px]">
      <BookOpen className="w-3.5 h-3.5 not-italic opacity-75" style={{ color: 'var(--gold)' }} />
      {text}
    </span>
    <button
      type="button"
      onClick={onOpenGuide}
      className="shrink-0 text-[11px] font-semibold tracking-wide hover:underline cursor-pointer"
      style={{ color: 'var(--saffron)' }}
    >
      {t(lang, 'guide')} →
    </button>
  </div>
);
