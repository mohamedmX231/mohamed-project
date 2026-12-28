import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Play, Video, X } from 'lucide-react';
import { AslHandIllustration } from '../components/AslHandIllustration';
import { ScreenHeader } from '../components/ScreenHeader';
import { SignVideoPlayer } from '../components/SignVideoPlayer';
import { ALL_SIGNS, CATEGORY_META } from '../data/aslData';
import { getText } from '../data/translations';
import type {
  Difficulty,
  Language,
  LearningCategory,
  SignEntry,
} from '../types/signbridge';

interface LearningCenterScreenProps {
  language: Language;
  completedLessons: string[];
  onToggleComplete: (signId: string) => void;
  onPracticeSign: (signId: string) => void;
  onBack: () => void;
}

const CATEGORY_ORDER: LearningCategory[] = [
  'alphabet',
  'greetings',
  'common-words',
  'conversations',
  'numbers',
  'phrases',
];

export function LearningCenterScreen({
  language,
  completedLessons,
  onToggleComplete,
  onPracticeSign,
  onBack,
}: LearningCenterScreenProps) {
  const t = getText(language);
  const isRtl = language === 'ar';

  const [category, setCategory] = useState<LearningCategory>('alphabet');
  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [selected, setSelected] = useState<SignEntry | null>(null);

  const filtered = useMemo(() => {
    return ALL_SIGNS.filter(
      (s) => s.category === category && (difficulty === 'all' || s.difficulty === difficulty)
    );
  }, [category, difficulty]);

  const catMeta = CATEGORY_META[category];
  const catAllCount = ALL_SIGNS.filter((s) => s.category === category).length;
  const catDoneCount = ALL_SIGNS.filter(
    (s) => s.category === category && completedLessons.includes(s.id)
  ).length;

  return (
    <div className="relative flex flex-col">
      <ScreenHeader
        title={t.learningTitle}
        subtitle={`${completedLessons.length}/${ALL_SIGNS.length} ${t.lessonsDone}`}
        language={language}
        onBack={onBack}
      />

      <div className="flex flex-col gap-3.5 px-4 pt-3 pb-4">
        {/* Category Horizontal Selector */}
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
          {CATEGORY_ORDER.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-xl px-3 py-2 text-[11.5px] font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/25'
                    : 'border hover:border-blue-500/40'
                }`}
                style={
                  active
                    ? undefined
                    : {
                        backgroundColor: 'var(--p-card)',
                        borderColor: 'var(--p-border)',
                        color: 'var(--p-text-secondary)',
                      }
                }
              >
                {isRtl ? CATEGORY_META[cat].titleAr : CATEGORY_META[cat].titleEn}
              </button>
            );
          })}
        </div>

        {/* Category Summary Header */}
        <div
          className="rounded-2xl border p-3.5"
          style={{
            backgroundColor: 'var(--p-card)',
            borderColor: 'var(--p-border)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-semibold" style={{ color: 'var(--p-text)' }}>
                {isRtl ? catMeta.titleAr : catMeta.titleEn}
              </h2>
              <p className="mt-0.5 text-[11.5px] leading-snug" style={{ color: 'var(--p-text-muted)' }}>
                {isRtl ? catMeta.descAr : catMeta.descEn}
              </p>
            </div>
            <span className="font-mono-data shrink-0 text-[12px] font-semibold text-blue-400">
              {catDoneCount}/{catAllCount}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-500"
              style={{
                width: `${catAllCount > 0 ? Math.round((catDoneCount / catAllCount) * 100) : 0}%`,
              }}
            />
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[10.5px] text-cyan-400">
            <Video className="h-3 w-3 shrink-0" />
            <span>
              {isRtl
                ? 'اضغط على أي حرف أو إشارة لمشاهدة فيديو توضيحي تفاعلي'
                : 'Tap any letter or sign to watch its interactive demo video'}
            </span>
          </div>
        </div>

        {/* Difficulty Filter Tabs */}
        <div
          className="grid grid-cols-4 gap-1 rounded-xl p-1"
          style={{ backgroundColor: 'var(--p-surface-subtle)' }}
        >
          {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => {
            const active = difficulty === lvl;
            const label =
              lvl === 'all'
                ? t.allLevels
                : lvl === 'beginner'
                ? t.beginner
                : lvl === 'intermediate'
                ? t.intermediate
                : t.advanced;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setDifficulty(lvl)}
                className={`truncate rounded-lg px-1.5 py-1.5 text-[10.5px] font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'hover:opacity-100 opacity-75'
                }`}
                style={active ? undefined : { color: 'var(--p-text-secondary)' }}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Lesson Grid */}
        {filtered.length === 0 ? (
          <div
            className="rounded-2xl border p-6 text-center text-[12px]"
            style={{
              backgroundColor: 'var(--p-card)',
              borderColor: 'var(--p-border)',
              color: 'var(--p-text-muted)',
            }}
          >
            {isRtl ? 'لا توجد دروس لهذا المستوى في هذه الفئة.' : 'No lessons in this difficulty level yet.'}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filtered.map((sign) => {
              const done = completedLessons.includes(sign.id);
              return (
                <button
                  key={sign.id}
                  type="button"
                  onClick={() => setSelected(sign)}
                  className="group flex flex-col items-center rounded-2xl border p-3 text-center transition-all hover:-translate-y-0.5 hover:border-blue-500/40 active:scale-95"
                  style={{
                    backgroundColor: 'var(--p-card)',
                    borderColor: done ? 'rgba(52, 211, 153, 0.35)' : 'var(--p-border)',
                  }}
                >
                  <div className="relative flex w-full items-center justify-center">
                    <AslHandIllustration
                      signId={sign.id}
                      pose={sign.pose}
                      label={sign.label}
                      size="md"
                      animated={false}
                    />
                    <span className="absolute bottom-1 left-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/65 text-white opacity-85 backdrop-blur-sm transition-transform group-hover:scale-110">
                      <Play className="h-3 w-3 fill-current" />
                    </span>
                    {done && (
                      <span className="absolute right-0 top-0 text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <div
                    className="mt-2 truncate font-display text-[14px] font-semibold"
                    style={{ color: 'var(--p-text)' }}
                  >
                    {isRtl ? sign.displayAr : sign.label}
                  </div>
                  <div className="text-[10.5px]" style={{ color: 'var(--p-text-muted)' }}>
                    {t.levelLabels[sign.difficulty]}
                    {done ? ` · ${t.completed}` : ''}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lesson Video Demonstration Sheet */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/65 p-2 backdrop-blur-sm sm:items-center"
            onClick={() => setSelected(null)}
          >
            <motion.div
              dir={isRtl ? 'rtl' : 'ltr'}
              initial={{ y: 50, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 40, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] max-h-[90vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0C1327] p-4 text-slate-100 shadow-2xl"
            >
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20" />
              <div className="mb-3 flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-[20px] font-bold leading-tight text-white">
                    {isRtl ? selected.displayAr : selected.label}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {t.levelLabels[selected.difficulty]} ·{' '}
                    {isRtl ? CATEGORY_META[selected.category].titleAr : CATEGORY_META[selected.category].titleEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-slate-300 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Interactive Step-by-Step Video Demonstration Player */}
              <SignVideoPlayer sign={selected} language={language} />

              <div className="mt-3 space-y-2 text-[12px] leading-relaxed text-slate-300">
                <div>
                  <span className="font-semibold text-blue-300">{t.howToSign}: </span>
                  {isRtl ? selected.explanationAr : selected.explanationEn}
                </div>
                <div>
                  <span className="font-semibold text-violet-300">{t.exampleLabel}: </span>
                  {isRtl ? selected.exampleAr : selected.exampleEn}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onToggleComplete(selected.id);
                  }}
                  className={`flex h-10 items-center justify-center gap-1.5 rounded-xl border text-[12px] font-semibold transition-all active:scale-95 ${
                    completedLessons.includes(selected.id)
                      ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                      : 'border-white/15 bg-white/8 text-white hover:bg-white/14'
                  }`}
                >
                  <Check className="h-4 w-4" />
                  <span>
                    {completedLessons.includes(selected.id) ? t.completed : t.markComplete}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const id = selected.id;
                    setSelected(null);
                    onPracticeSign(id);
                  }}
                  className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-[12px] font-semibold text-white transition-all active:scale-95"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{t.practiceNow}</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
