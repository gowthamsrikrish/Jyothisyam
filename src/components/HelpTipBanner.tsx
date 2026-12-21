import React from 'react';
import { HelpCircle } from 'lucide-react';
import { LanguageCode } from '../engine/types';
import { t } from '../i18n/labels';

interface HelpTipBannerProps {
  lang: LanguageCode;
  text: string;
  onOpenGuide: () => void;
}

export const HelpTipBanner: React.FC<HelpTipBannerProps> = ({ lang, text, onOpenGuide }) => (
  <div className="no-print surface-muted rounded-xl px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
    <div className="flex items-start gap-2 text-muted-theme flex-1 min-w-[200px]">
      <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--saffron)' }} />
      <span>{text}</span>
    </div>
    <button
      type="button"
      onClick={onOpenGuide}
      className="shrink-0 text-[11px] font-bold underline cursor-pointer"
      style={{ color: 'var(--saffron)' }}
    >
      {t(lang, 'guide')} →
    </button>
  </div>
);
