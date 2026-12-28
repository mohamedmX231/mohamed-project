import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Globe, Lock, Mail, User } from 'lucide-react';
import type { AuthProvider, Gender, Language } from '../types/signbridge';
import { getProfileAvatar } from '../utils/avatars';

interface AuthOnboardingScreenProps {
  language: Language;
  initialName?: string;
  initialGender?: Gender;
  onToggleLanguage: () => void;
  onCompleteAuth: (payload: {
    email: string;
    name: string;
    gender: Gender;
    provider: AuthProvider;
  }) => void;
}

export function AuthOnboardingScreen({
  language,
  initialName = '',
  initialGender = 'male',
  onToggleLanguage,
  onCompleteAuth,
}: AuthOnboardingScreenProps) {
  const isRtl = language === 'ar';
  const [step, setStep] = useState<'auth' | 'profile'>('auth');
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [provider, setProvider] = useState<AuthProvider>('email');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [name, setName] = useState(initialName);
  const [gender, setGender] = useState<Gender>(initialGender);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setErrorMsg(isRtl ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setErrorMsg(
        isRtl
          ? 'كلمة المرور يجب أن تكون 4 أحرف على الأقل.'
          : 'Password must be at least 4 characters.'
      );
      return;
    }
    setProvider('email');
    if (!name.trim()) {
      const guess = trimmedEmail.split('@')[0]?.replace(/[._-]+/g, ' ') || '';
      setName(guess ? guess.charAt(0).toUpperCase() + guess.slice(1) : '');
    }
    setStep('profile');
  };

  const handleSocialAuth = (kind: 'google' | 'apple') => {
    setErrorMsg(null);
    setProvider(kind);
    if (!email.trim()) {
      setEmail(kind === 'google' ? 'user@gmail.com' : 'user@icloud.com');
    }
    setStep('profile');
  };

  const handleFinishProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim();
    if (!finalName) {
      setErrorMsg(isRtl ? 'يرجى إدخال الاسم للمتابعة.' : 'Please enter your name to continue.');
      return;
    }
    onCompleteAuth({
      email: email.trim() || (provider === 'google' ? 'user@gmail.com' : 'user@icloud.com'),
      name: finalName,
      gender,
      provider,
    });
  };

  return (
    <div className="flex min-h-full flex-col justify-between px-5 pb-6 pt-3">
      {/* Top Bar: Brand & Language toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {step === 'profile' && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setStep('auth');
              }}
              aria-label={isRtl ? 'رجوع' : 'Back'}
              className="flex h-8 w-8 items-center justify-center rounded-xl border transition-transform active:scale-95"
              style={{
                backgroundColor: 'var(--p-surface-subtle)',
                borderColor: 'var(--p-border)',
                color: 'var(--p-text)',
              }}
            >
              {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
            </button>
          )}
          <span className="font-display text-[20px] font-bold tracking-tight bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">
            VYSA
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleLanguage}
          className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors hover:border-blue-400/50"
          style={{
            backgroundColor: 'var(--p-surface-subtle)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text-secondary)',
          }}
        >
          <Globe className="h-3.5 w-3.5 text-cyan-400" />
          <span>{isRtl ? 'EN' : 'عربي'}</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {step === 'auth' ? (
          <motion.div
            key="step-auth"
            initial={{ opacity: 0, x: isRtl ? -14 : 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isRtl ? 14 : -14 }}
            transition={{ duration: 0.22 }}
            className="my-auto flex flex-col gap-4 py-4"
          >
            {/* Hero Welcome Preview */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-3 flex -space-x-3 rtl:space-x-reverse">
                <img
                  src={getProfileAvatar('male')}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full border-2 border-blue-500/70 object-cover shadow-lg"
                />
                <img
                  src={getProfileAvatar('female')}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded-full border-2 border-violet-500/70 object-cover shadow-lg"
                />
              </div>
              <h1
                className="font-display text-[22px] font-bold leading-tight"
                style={{ color: 'var(--p-text)' }}
              >
                {authTab === 'signin'
                  ? isRtl
                    ? 'مرحباً بك في VYSA'
                    : 'Welcome to VYSA'
                  : isRtl
                  ? 'إنشاء حساب جديد'
                  : 'Create your account'}
              </h1>
              <p className="mt-1 text-[12px]" style={{ color: 'var(--p-text-muted)' }}>
                {isRtl
                  ? 'تواصل. تعلّم. تفاهم بلغة الإشارة.'
                  : 'Connect. Learn. Communicate seamlessly.'}
              </p>
            </div>

            {/* Sign In / Create Account Tabs */}
            <div
              className="grid grid-cols-2 gap-1 rounded-xl p-1"
              style={{ backgroundColor: 'var(--p-surface-subtle)' }}
            >
              {(['signin', 'signup'] as const).map((tab) => {
                const active = authTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      setAuthTab(tab);
                      setErrorMsg(null);
                    }}
                    className={`h-8 rounded-lg text-[11.5px] font-semibold transition-all ${
                      active ? 'bg-blue-600 text-white shadow-sm' : 'opacity-75'
                    }`}
                    style={active ? undefined : { color: 'var(--p-text-secondary)' }}
                  >
                    {tab === 'signin'
                      ? isRtl
                        ? 'تسجيل الدخول'
                        : 'Sign In'
                      : isRtl
                      ? 'حساب جديد'
                      : 'Sign Up'}
                  </button>
                );
              })}
            </div>

            {/* Email & Password Form */}
            <form onSubmit={handleEmailSubmit} className="flex flex-col gap-2.5">
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ltr:left-3 rtl:right-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isRtl ? 'البريد الإلكتروني' : 'Email address'}
                  autoComplete="email"
                  className="h-11 w-full rounded-xl border text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-500 ltr:pl-9 ltr:pr-3 rtl:pr-9 rtl:pl-3"
                  style={{
                    backgroundColor: 'var(--p-input-bg)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
              </div>

              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ltr:left-3 rtl:right-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isRtl ? 'كلمة المرور' : 'Password'}
                  autoComplete={authTab === 'signin' ? 'current-password' : 'new-password'}
                  className="h-11 w-full rounded-xl border text-[12.5px] focus:outline-none focus:ring-2 focus:ring-blue-500 ltr:pl-9 ltr:pr-10 rtl:pr-9 rtl:pl-10"
                  style={{
                    backgroundColor: 'var(--p-input-bg)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={isRtl ? 'إظهار كلمة المرور' : 'Toggle password visibility'}
                  className="absolute top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 ltr:right-3 rtl:left-3"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {errorMsg && (
                <p className="text-[11px] font-medium text-rose-400">{errorMsg}</p>
              )}

              <button
                type="submit"
                className="mt-1 flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-[13px] font-semibold text-white shadow-lg shadow-blue-600/25 transition-transform active:scale-95"
              >
                {authTab === 'signin'
                  ? isRtl
                    ? 'متابعة'
                    : 'Continue'
                  : isRtl
                  ? 'إنشاء الحساب والمتابعة'
                  : 'Create Account'}
              </button>
            </form>

            {/* Hairline Divider */}
            <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--p-text-muted)' }}>
              <span className="h-px flex-1" style={{ backgroundColor: 'var(--p-border)' }} />
              <span>{isRtl ? 'أو سجّل عبر' : 'or continue with'}</span>
              <span className="h-px flex-1" style={{ backgroundColor: 'var(--p-border)' }} />
            </div>

            {/* Social Sign-In Buttons: Google (Gmail) & Apple */}
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleSocialAuth('google')}
                className="flex h-11 items-center justify-center gap-2.5 rounded-xl border text-[12.5px] font-semibold transition-all hover:border-blue-400/50 active:scale-95"
                style={{
                  backgroundColor: 'var(--p-card)',
                  borderColor: 'var(--p-border-strong)',
                  color: 'var(--p-text)',
                }}
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
                  />
                </svg>
                <span>{isRtl ? 'المتابعة عبر Gmail' : 'Continue with Google'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSocialAuth('apple')}
                className="flex h-11 items-center justify-center gap-2.5 rounded-xl bg-white text-[12.5px] font-semibold text-slate-950 shadow-sm transition-transform hover:bg-slate-100 active:scale-95"
              >
                <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.7 12.6c0-2.1 1.7-3.2 1.8-3.3-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.6 0-1.6-.7-2.7-.7-1.4 0-2.7.8-3.4 2-1.5 2.5-.4 6.3 1 8.3.7 1 1.5 2.1 2.6 2 1 0 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3-.1 0-2.2-.8-2.2-3.1zM14.6 6.2c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" />
                </svg>
                <span>{isRtl ? 'المتابعة عبر Apple' : 'Continue with Apple'}</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="step-profile"
            onSubmit={handleFinishProfile}
            initial={{ opacity: 0, x: isRtl ? -14 : 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isRtl ? 14 : -14 }}
            transition={{ duration: 0.22 }}
            className="my-auto flex flex-col gap-4 py-4"
          >
            <div className="text-center">
              <div className="text-[11px] font-medium text-blue-400">
                {isRtl ? 'الخطوة 2 من 2' : 'Step 2 of 2'}
              </div>
              <h1
                className="mt-0.5 font-display text-[21px] font-bold"
                style={{ color: 'var(--p-text)' }}
              >
                {isRtl ? 'أكمل ملفك الشخصي' : 'Personalize your profile'}
              </h1>
              <p className="mt-0.5 text-[11.5px]" style={{ color: 'var(--p-text-muted)' }}>
                {isRtl
                  ? 'اختر اسمك وجنسك لتخصيص الشخصية داخل التطبيق.'
                  : 'Enter your name and choose your avatar preference.'}
              </p>
            </div>

            {/* Live Selected Portrait Preview */}
            <div className="flex justify-center">
              <motion.div
                key={gender}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className={`h-24 w-24 overflow-hidden rounded-full border-2 shadow-xl ${
                  gender === 'male' ? 'border-blue-500' : 'border-violet-500'
                }`}
              >
                <img
                  src={getProfileAvatar(gender)}
                  alt={gender === 'male' ? 'Male avatar' : 'Female avatar'}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </motion.div>
            </div>

            {/* Name Input */}
            <div>
              <label
                htmlFor="onboard-name"
                className="mb-1.5 block text-[11.5px] font-medium"
                style={{ color: 'var(--p-text-secondary)' }}
              >
                {isRtl ? 'الاسم' : 'Your name'}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ltr:left-3 rtl:right-3" />
                <input
                  id="onboard-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isRtl ? 'مثال: محمد / سارة' : 'e.g. Rashid / Sara'}
                  className="h-11 w-full rounded-xl border text-[13px] focus:outline-none focus:ring-2 focus:ring-blue-500 ltr:pl-9 ltr:pr-3 rtl:pr-9 rtl:pl-3"
                  style={{
                    backgroundColor: 'var(--p-input-bg)',
                    borderColor: 'var(--p-border)',
                    color: 'var(--p-text)',
                  }}
                />
              </div>
            </div>

            {/* Gender Selector Cards with Live Avatar Previews */}
            <div>
              <div
                className="mb-1.5 text-[11.5px] font-medium"
                style={{ color: 'var(--p-text-secondary)' }}
              >
                {isRtl ? 'الجنس' : 'Gender'}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {(['male', 'female'] as Gender[]).map((g) => {
                  const active = gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border p-3 transition-all active:scale-95 ${
                        active
                          ? g === 'male'
                            ? 'border-blue-500 bg-blue-500/15 shadow-md shadow-blue-500/15'
                            : 'border-violet-500 bg-violet-500/15 shadow-md shadow-violet-500/15'
                          : 'hover:border-white/25'
                      }`}
                      style={
                        active
                          ? undefined
                          : {
                              backgroundColor: 'var(--p-card)',
                              borderColor: 'var(--p-border)',
                            }
                      }
                    >
                      <img
                        src={getProfileAvatar(g)}
                        alt={g === 'male' ? 'Male' : 'Female'}
                        referrerPolicy="no-referrer"
                        className="h-14 w-14 rounded-full object-cover ring-1 ring-white/15"
                      />
                      <span
                        className="font-display text-[13px] font-semibold"
                        style={{ color: 'var(--p-text)' }}
                      >
                        {g === 'male'
                          ? isRtl
                            ? 'ذكر'
                            : 'Male'
                          : isRtl
                          ? 'أنثى'
                          : 'Female'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <p className="text-center text-[11px] font-medium text-rose-400">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="mt-1 flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-[13px] font-semibold text-white shadow-lg shadow-blue-600/25 transition-transform active:scale-95"
            >
              {isRtl ? 'ابدأ استخدام VYSA' : 'Start using VYSA'}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Honest Prototype Notice */}
      <p
        className="text-center text-[10px] leading-snug"
        style={{ color: 'var(--p-text-muted)' }}
      >
        {isRtl
          ? 'تسجيل دخول تجريبي · يُحفظ محلياً على جهازك دون إرسال بيانات خارجية.'
          : 'Prototype sign-in · Stored locally on this device.'}
      </p>
    </div>
  );
}
