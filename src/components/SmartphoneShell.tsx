import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BatteryCharging,
  Box,
  Compass,
  Globe,
  Home,
  LineChart,
  Smartphone,
  User,
  Wifi,
  BookOpen,
} from 'lucide-react';
import { getText } from '../data/translations';
import type { AppRoute, DynamicIslandEvent, Language } from '../types/signbridge';

const STAGE_BACKDROP = '/src/assets/images/desktop_stage_backdrop_1798478555150.jpg';

interface SmartphoneShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  language: Language;
  onToggleLanguage: () => void;
  darkMode: boolean;
  largeText: boolean;
  hideBottomNav?: boolean;
  islandEvent: DynamicIslandEvent | null;
  children: React.ReactNode;
}

export function SmartphoneShell({
  route,
  onNavigate,
  language,
  onToggleLanguage,
  darkMode,
  largeText,
  hideBottomNav = false,
  islandEvent,
  children,
}: SmartphoneShellProps) {
  const t = getText(language);
  const isRtl = language === 'ar';

  const [timeStr, setTimeStr] = useState('9:41');
  const [mode3D, setMode3D] = useState(true);
  const [tilt, setTilt] = useState({ rx: 3, ry: -5 });

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(
        now.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
          timeZone: 'Asia/Dubai',
        })
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 20000);
    return () => window.clearInterval(id);
  }, []);

  // Flatten slightly automatically when user uses camera/practice so interactions feel razor-sharp
  const isCameraScreen = route === 'sign-translator' || route === 'practice';
  const activeRx = mode3D && !isCameraScreen ? tilt.rx : 0;
  const activeRy = mode3D && !isCameraScreen ? tilt.ry : 0;

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mode3D || isCameraScreen) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.max(-7, Math.min(7, -py * 10)),
      ry: Math.max(-10, Math.min(10, px * 13)),
    });
  };

  const resetTilt = () => setTilt({ rx: 3, ry: -5 });

  const navItems: Array<{ id: AppRoute; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: t.home, icon: <Home className="h-[19px] w-[19px]" /> },
    { id: 'learning', label: t.learning, icon: <BookOpen className="h-[19px] w-[19px]" /> },
    { id: 'progress', label: t.progress, icon: <LineChart className="h-[19px] w-[19px]" /> },
    { id: 'profile', label: t.profile, icon: <User className="h-[19px] w-[19px]" /> },
  ];

  const activeTab: AppRoute =
    route === 'home' || route === 'learning' || route === 'progress' || route === 'profile'
      ? route
      : route === 'practice'
      ? 'learning'
      : route === 'settings'
      ? 'profile'
      : 'home';

  return (
    <div
      onMouseMove={handleStageMouseMove}
      onMouseLeave={resetTilt}
      className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#040712] px-4 py-6 sm:px-6 lg:py-5"
    >
      {/* Cinematic wide desktop studio backdrop */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <img
          src={STAGE_BACKDROP}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#040712]/80 via-[#070D1F]/70 to-[#050814]/88" />
        <div className="animate-stage-a absolute -left-32 top-1/4 h-[520px] w-[520px] rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="animate-stage-b absolute -right-24 bottom-10 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/10 blur-[110px]" />
      </div>

      {/* Subtle desktop presentation controls on outer corners (keeps smartphone as sole focal hero) */}
      <div className="fixed left-6 top-6 z-20 hidden flex-col gap-0.5 lg:flex">
        <span className="font-display text-lg font-semibold tracking-tight text-white">
          VYSA
        </span>
        <span className="text-xs text-slate-400">{t.stageSubtitle}</span>
      </div>

      <div className="fixed right-6 top-6 z-20 hidden items-center gap-2 lg:flex">
        <button
          type="button"
          onClick={() => setMode3D((v) => !v)}
          className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap shrink-0"
        >
          {mode3D ? <Box className="h-3.5 w-3.5 text-blue-400" /> : <Smartphone className="h-3.5 w-3.5 text-violet-400" />}
          <span>{mode3D ? t.view3D : t.viewFront}</span>
        </button>
        <button
          type="button"
          onClick={onToggleLanguage}
          className="flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/6 px-3 py-1.5 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:bg-white/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap shrink-0"
        >
          <Globe className="h-3.5 w-3.5 text-cyan-300" />
          <span>{language === 'en' ? 'العربية' : 'English'}</span>
        </button>
      </div>

      {/* Subtle quiet bottom-left hint on desktop */}
      <div className="fixed bottom-5 left-6 z-20 hidden items-center gap-2 text-[11px] text-slate-500 xl:flex">
        <Compass className="h-3.5 w-3.5" />
        <span>Python Random Forest Spec · 86.82% acc · Ready for API Bridge</span>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="relative z-10 flex w-full max-w-[420px] items-center justify-center"
        style={{ perspective: '1600px' }}
      >
        <motion.div
          animate={{
            rotateX: activeRx,
            rotateY: activeRy,
          }}
          transition={{ type: 'spring', stiffness: 120, damping: 20, mass: 0.9 }}
          className="relative w-full max-w-[392px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Ambient back rim halo */}
          <div className="pointer-events-none absolute -inset-3 rounded-[58px] bg-gradient-to-tr from-blue-600/20 via-transparent to-violet-600/25 blur-2xl" />

          {/* Metallic Chassis Side Hardware Buttons */}
          <span className="pointer-events-none absolute -left-[3px] top-[128px] h-7 w-[3px] rounded-l-sm bg-gradient-to-b from-slate-300 via-slate-500 to-slate-700 shadow-sm" />
          <span className="pointer-events-none absolute -left-[3px] top-[174px] h-12 w-[3px] rounded-l-sm bg-gradient-to-b from-slate-300 via-slate-500 to-slate-700 shadow-sm" />
          <span className="pointer-events-none absolute -left-[3px] top-[234px] h-12 w-[3px] rounded-l-sm bg-gradient-to-b from-slate-300 via-slate-500 to-slate-700 shadow-sm" />
          <span className="pointer-events-none absolute -right-[3px] top-[198px] h-16 w-[3px] rounded-r-sm bg-gradient-to-b from-slate-300 via-slate-500 to-slate-700 shadow-sm" />

          {/* Main Metallic 3D Smartphone Body */}
          <div className="phone-chassis relative rounded-[52px] p-[11px]">
            {/* Inner black display bezel */}
            <div className="relative overflow-hidden rounded-[42px] bg-black p-[4px] shadow-inner">
              {/* Interactive Screen Container */}
              <div
                dir={isRtl ? 'rtl' : 'ltr'}
                className={`relative flex h-[min(812px,calc(100vh-56px))] min-h-[640px] w-full flex-col overflow-hidden rounded-[38px] transition-colors duration-300 ${
                  darkMode ? 'phone-theme-dark' : 'phone-theme-light'
                } ${largeText ? 'text-[15px]' : 'text-[13.5px]'}`}
              >
                {/* Realistic glass reflection sheen */}
                <div className="phone-glass-glare absolute inset-0 z-40 rounded-[38px]" />

                {/* Smartphone Status Bar + Dynamic Island */}
                <div
                  className="relative z-30 flex h-[48px] shrink-0 items-center justify-between px-6 pt-1 select-none"
                  style={{ color: 'var(--p-text)' }}
                >
                  <span className="font-mono-data text-[12px] font-semibold tracking-tight">
                    {timeStr}
                  </span>

                  {/* Dynamic Island */}
                  <motion.div
                    layout
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className={`absolute left-1/2 top-2.5 flex -translate-x-1/2 items-center justify-center rounded-full bg-[#02040A] text-white shadow-md ${
                      islandEvent
                        ? 'h-[30px] min-w-[168px] max-w-[235px] gap-2 px-3'
                        : 'h-[26px] w-[104px]'
                    }`}
                  >
                    {islandEvent ? (
                      <>
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            islandEvent.kind === 'camera'
                              ? 'bg-emerald-400'
                              : islandEvent.kind === 'mic'
                              ? 'bg-blue-400'
                              : islandEvent.kind === 'success'
                              ? 'bg-emerald-400'
                              : islandEvent.kind === 'warning'
                              ? 'bg-amber-400'
                              : 'bg-cyan-400'
                          }`}
                        />
                        <span className="truncate text-[10.5px] font-medium text-white">
                          {islandEvent.title}
                        </span>
                      </>
                    ) : (
                      <div className="flex w-full items-center justify-end pr-2.5">
                        <span className="h-2.5 w-2.5 rounded-full bg-[#0E172A] ring-1 ring-white/10" />
                      </div>
                    )}
                  </motion.div>

                  {/* Signal / Wi-Fi / Battery */}
                  <div className="flex items-center gap-1.5 opacity-90">
                    <div className="flex items-end gap-[1.5px]" aria-hidden="true">
                      <span className="h-[4px] w-[2px] rounded-xs bg-current" />
                      <span className="h-[6px] w-[2px] rounded-xs bg-current" />
                      <span className="h-[8px] w-[2px] rounded-xs bg-current" />
                      <span className="h-[10px] w-[2px] rounded-xs bg-current" />
                    </div>
                    <Wifi className="h-3.5 w-3.5" />
                    <BatteryCharging className="h-4 w-4" />
                  </div>
                </div>

                {/* Screen Content Viewport with smooth app open/close transitions */}
                <div className="relative flex-1 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={route}
                      initial={{ opacity: 0, scale: 0.96, y: 14 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97, y: -10 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className={`phone-scroll h-full w-full ${hideBottomNav ? 'pb-4' : 'pb-20'}`}
                    >
                      {children}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Smartphone Persistent Bottom Navigation Bar */}
                {!hideBottomNav && (
                  <nav
                    aria-label="Primary phone navigation"
                    className="absolute bottom-0 left-0 right-0 z-30 border-t px-2 pb-4 pt-2 backdrop-blur-xl"
                    style={{
                      backgroundColor: 'var(--p-nav-bg)',
                      borderColor: 'var(--p-border)',
                    }}
                  >
                    <div className="grid grid-cols-4 items-center gap-1">
                      {navItems.map((item) => {
                        const isActive = activeTab === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onNavigate(item.id)}
                            className={`group flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl px-1 py-1 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                              isActive
                                ? 'text-blue-500'
                                : darkMode
                                ? 'text-slate-400 hover:text-slate-200'
                                : 'text-slate-500 hover:text-slate-900'
                            }`}
                          >
                            <span className="transition-transform duration-150 group-hover:-translate-y-0.5">
                              {item.icon}
                            </span>
                            <span className="truncate text-[10.5px] font-medium whitespace-nowrap">
                              {item.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Realistic Home Indicator Bar */}
                    <button
                      type="button"
                      onClick={() => onNavigate('home')}
                      aria-label="Go to home screen"
                      className={`mx-auto mt-1.5 block h-[4px] w-[112px] rounded-full transition-opacity hover:opacity-100 ${
                        darkMode ? 'bg-white/45 opacity-60' : 'bg-slate-900/35 opacity-55'
                      }`}
                    />
                  </nav>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
