import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Language } from '../types/signbridge';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  language: Language;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}

export function ScreenHeader({
  title,
  subtitle,
  language,
  onBack,
  rightSlot,
}: ScreenHeaderProps) {
  const isRtl = language === 'ar';

  return (
    <header
      className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b px-4 py-2.5 backdrop-blur-xl"
      style={{
        backgroundColor: 'var(--p-nav-bg)',
        borderColor: 'var(--p-border)',
      }}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label={isRtl ? 'رجوع' : 'Back'}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          style={{
            backgroundColor: 'var(--p-surface-subtle)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text)',
          }}
        >
          {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
        </button>

        <div className="min-w-0">
          <h1
            className="truncate font-display text-[15px] font-semibold leading-tight"
            style={{ color: 'var(--p-text)' }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              className="truncate text-[10.5px]"
              style={{ color: 'var(--p-text-muted)' }}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {rightSlot && <div className="shrink-0">{rightSlot}</div>}
    </header>
  );
}
