import './App.css';
import { useState, useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight, CalendarDays, Check, ChevronDown, CircleDollarSign, ClipboardList, Clock3,
  Crown, Gift, Globe2, Heart, LayoutDashboard, LogOut, Menu, MapPin, MoreHorizontal,
  Search, Settings, Sparkles, Table2, Users, UserRound, UsersRound, UtensilsCrossed, X,
  Loader2, FileDown, FileSpreadsheet, HelpCircle,
} from 'lucide-react';
import { exportToExcel, exportToPDF } from '@/lib/export';
import OnboardingTour, { TOUR_STORAGE_KEY } from '@/components/OnboardingTour';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/AuthContext';
import { useWedding } from '@/contexts/WeddingContext';
import { useGuests, useUpdateRSVP } from '@/hooks/useGuests';
import { useTasks, useToggleTask } from '@/hooks/useTasks';
import { useBudgetItems } from '@/hooks/useBudget';
import type { Guest } from '@/types/guest';
import VendorsPage from '@/pages/VendorsPage';
import BudgetPage from '@/pages/BudgetPage';
import SeatingPage from '@/pages/SeatingPage';
import GiftsPage from '@/pages/GiftsPage';
import DayOfPage from '@/pages/DayOfPage';
import SettingsPage from '@/pages/SettingsPage';
import MesaPage from '@/pages/MesaPage';
import SplashScreen from '@/components/SplashScreen';

const navItems = [
  { key: 'dashboard', path: '/app', icon: LayoutDashboard },
  { key: 'guests', path: '/app/guests', icon: Users },
  { key: 'rsvp', path: '/app/rsvp', icon: ClipboardList },
  { key: 'vendors', path: '/app/vendors', icon: UsersRound },
  { key: 'budget', path: '/app/budget', icon: CircleDollarSign },
  { key: 'todo', path: '/app/todo', icon: Check },
  { key: 'seating', path: '/app/seating', icon: Table2 },
  { key: 'gifts', path: '/app/gifts', icon: Gift },
  { key: 'dayOf', path: '/app/day-of', icon: Clock3 },
  { key: 'settings', path: '/app/settings', icon: Settings },
] as const;

function LanguageToggle() {
  const { i18n } = useTranslation();
  const language = i18n.language.startsWith('en') ? 'en' : 'pt';
  return (
    <button
      onClick={() => { const next = language === 'pt' ? 'en' : 'pt'; i18n.changeLanguage(next); localStorage.setItem('vestal-lang', next); }}
      className="flex items-center gap-2 rounded-full border border-border bg-white/70 px-3 py-2 text-xs font-medium text-foreground transition hover:bg-white"
      aria-label="Change language"
    >
      <Globe2 className="h-4 w-4 text-primary" />
      {language.toUpperCase()}
    </button>
  );
}

function FloralOrnament({ className = '' }: { className?: string }) {
  return <div className={`pointer-events-none select-none font-serif text-3xl tracking-[0.35em] text-primary/30 ${className}`}>✧ ❧ ✧</div>;
}

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 320 320"
      className="absolute left-1/2 top-[8%] w-[78%] -translate-x-1/2"
      fill="none"
      aria-hidden="true"
    >
      {/* Laurel sprig — left */}
      <g stroke="#8a9a72" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
        <path d="M60 250c30-6 55-24 66-52" />
        <ellipse cx="66" cy="244" rx="10" ry="5" transform="rotate(-32 66 244)" fill="#8a9a72" fillOpacity="0.55" stroke="none" />
        <ellipse cx="82" cy="228" rx="10" ry="5" transform="rotate(-24 82 228)" fill="#8a9a72" fillOpacity="0.55" stroke="none" />
        <ellipse cx="97" cy="211" rx="10" ry="5" transform="rotate(-16 97 211)" fill="#8a9a72" fillOpacity="0.55" stroke="none" />
        <ellipse cx="110" cy="192" rx="9" ry="4.5" transform="rotate(-8 110 192)" fill="#8a9a72" fillOpacity="0.55" stroke="none" />
      </g>
      {/* Laurel sprig — right (mirrored) */}
      <g stroke="#8a9a72" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
        <path d="M260 250c-30-6-55-24-66-52" />
        <ellipse cx="254" cy="244" rx="10" ry="5" transform="rotate(32 254 244)" fill="#8a9a72" fillOpacity="0.55" stroke="none" />
        <ellipse cx="238" cy="228" rx="10" ry="5" transform="rotate(24 238 228)" fill="#8a9a72" fillOpacity="0.55" stroke="none" />
        <ellipse cx="223" cy="211" rx="10" ry="5" transform="rotate(16 223 211)" fill="#8a9a72" fillOpacity="0.55" stroke="none" />
        <ellipse cx="210" cy="192" rx="9" ry="4.5" transform="rotate(8 210 192)" fill="#8a9a72" fillOpacity="0.55" stroke="none" />
      </g>
      {/* Interlocking wedding rings */}
      <circle cx="140" cy="120" r="46" stroke="#fdfbf8" strokeWidth="7" />
      <circle cx="182" cy="120" r="46" stroke="#c98a8a" strokeWidth="7" />
      <circle cx="140" cy="120" r="46" stroke="#594637" strokeWidth="1" strokeOpacity="0.25" />
      <circle cx="182" cy="120" r="46" stroke="#594637" strokeWidth="1" strokeOpacity="0.25" />
      {/* Tiny blossoms at the base of each sprig */}
      <circle cx="58" cy="252" r="4.5" fill="#d4a5a5" />
      <circle cx="262" cy="252" r="4.5" fill="#d4a5a5" />
    </svg>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return <Link to="/" className={`flex items-center gap-3 ${light ? 'text-white' : 'text-foreground'}`}><span className={`flex h-9 w-9 items-center justify-center rounded-full ${light ? 'bg-white/15' : 'bg-primary/10'}`}><Crown className="h-4 w-4" /></span><span className="font-serif text-3xl font-semibold tracking-wide">Vestal</span></Link>;
}

function Landing() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  return <main className="min-h-screen overflow-hidden bg-background">
    <section className="relative min-h-[680px] px-6 pb-20 pt-6 sm:px-10 lg:px-16">
      <div className="absolute inset-0 overflow-hidden"><div className="absolute -right-32 -top-40 h-[620px] w-[620px] rounded-full bg-rose/20 blur-3xl" /><div className="absolute -left-52 bottom-0 h-[520px] w-[520px] rounded-full bg-sage/20 blur-3xl" /></div>
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between"><Logo /><div className="flex items-center gap-3"><LanguageToggle /><Link to={isAuthenticated ? '/app' : '/login'}><Button className="rounded-full px-5">{t('landing.enter')} <ArrowRight className="ml-2 h-4 w-4" /></Button></Link></div></nav>
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 pt-24 lg:grid-cols-[1fr_0.9fr] lg:pt-28">
        <div className="animate-slide-up"><div className="mb-6 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-primary"><span className="h-px w-10 bg-primary" /> Est. 2026</div><h1 className="max-w-2xl font-serif text-6xl font-medium leading-[0.92] tracking-tight text-foreground sm:text-8xl">{t('landing.hero')}</h1><p className="mt-8 max-w-lg text-lg leading-8 text-muted-foreground">{t('landing.subtitle')}</p><div className="mt-10 flex flex-wrap items-center gap-4"><Link to="/login"><Button size="lg" className="rounded-full px-7">{t('landing.enter')} <ArrowRight className="ml-2 h-4 w-4" /></Button></Link></div></div>
        <div className="relative mx-auto w-full max-w-md animate-scale-in"><div className="absolute -inset-6 rounded-[48%] border border-primary/15" /><div className="absolute -inset-12 rounded-[48%] border border-primary/10" /><div className="relative aspect-[4/5] overflow-hidden rounded-[42%] bg-[#e8ded2] shadow-warm"><div className="absolute inset-0 bg-[radial-gradient(circle_at_32%_25%,rgba(255,255,255,.8),transparent_32%),linear-gradient(145deg,#e8ded2,#c8aa91)]" /><HeroIllustration /><div className="absolute inset-x-0 bottom-10 text-center"><p className="font-serif text-4xl italic text-[#594637]">Vestal</p><p className="mt-2 text-[10px] uppercase tracking-[0.3em] text-[#594637]/70">The beginning of forever</p></div></div></div>
      </div>
    </section>
    <section className="border-t border-border/60 bg-white/60 px-6 py-20 sm:px-10 lg:px-16"><div className="mx-auto max-w-7xl"><div className="mb-12 text-center"><FloralOrnament /><h2 className="mt-3 font-serif text-5xl text-foreground">Everything in its place</h2></div><div className="grid gap-5 md:grid-cols-3"><Feature icon={Users} title={t('landing.feature1')} description={t('landing.feature1Desc')} tone="rose" /><Feature icon={CircleDollarSign} title={t('landing.feature2')} description={t('landing.feature2Desc')} tone="sage" /><Feature icon={CalendarDays} title={t('landing.feature3')} description={t('landing.feature3Desc')} tone="taupe" /></div></div></section>
  </main>;
}

function Feature({ icon: Icon, title, description, tone }: { icon: typeof Users; title: string; description: string; tone: 'rose' | 'sage' | 'taupe' }) {
  return <div className="rounded-2xl border border-border/70 bg-background p-7 shadow-soft transition hover:-translate-y-1 hover:shadow-card"><div className={`mb-6 flex h-12 w-12 items-center justify-center rounded-2xl ${tone === 'rose' ? 'bg-rose/20 text-primary' : tone === 'sage' ? 'bg-sage/20 text-success' : 'bg-primary/15 text-primary'}`}><Icon className="h-5 w-5" /></div><h3 className="font-serif text-3xl">{title}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p></div>;
}

function Login() {
  const { t } = useTranslation();
  const { signIn, signUp, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [brideName, setBrideName] = useState('');
  const [groomName, setGroomName] = useState('');
  const [weddingDate, setWeddingDate] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/app" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = mode === 'login'
      ? await signIn(email, password)
      : await signUp(email, password, name, brideName, groomName, weddingDate);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      navigate('/app');
    }
  };

  return <main className="grid min-h-screen bg-background lg:grid-cols-[1fr_0.85fr]">
    <div className="relative hidden overflow-hidden bg-[#9b755b] lg:block"><div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.28),transparent_28%),linear-gradient(145deg,#b6957a,#705140)]" /><div className="absolute inset-10 rounded-[45%] border border-white/20" /><div className="absolute inset-x-0 bottom-20 px-16 text-white"><Logo light /><p className="mt-10 max-w-md font-serif text-6xl leading-[.9]">The most beautiful days deserve to be remembered.</p><FloralOrnament className="mt-8 text-white/40" /></div></div>
    <div className="flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-12 flex items-center justify-between"><Logo /><LanguageToggle /></div>
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-primary">{t('app.name')}</p>
        <h1 className="mt-4 font-serif text-6xl leading-none">{mode === 'login' ? t('login.title') : 'Criar conta'}</h1>
        <p className="mt-4 text-muted-foreground">{mode === 'login' ? t('login.subtitle') : 'Comecem a planear o vosso dia especial.'}</p>
        <form onSubmit={handleSubmit} className="mt-10 space-y-5">
          {mode === 'signup' && <>
            <label className="block text-sm font-medium">Nome<Input value={name} onChange={(e) => setName(e.target.value)} placeholder="O vosso nome" className="mt-2 h-12 rounded-xl bg-white" required /></label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-medium">Nome da noiva<Input value={brideName} onChange={(e) => setBrideName(e.target.value)} placeholder="Ana" className="mt-2 h-12 rounded-xl bg-white" required /></label>
              <label className="block text-sm font-medium">Nome do noivo<Input value={groomName} onChange={(e) => setGroomName(e.target.value)} placeholder="João" className="mt-2 h-12 rounded-xl bg-white" required /></label>
            </div>
            <label className="block text-sm font-medium">Data do casamento<Input type="date" value={weddingDate} onChange={(e) => setWeddingDate(e.target.value)} className="mt-2 h-12 rounded-xl bg-white" required /></label>
          </>}
          <label className="block text-sm font-medium">{t('login.email')}<Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ana@email.com" className="mt-2 h-12 rounded-xl bg-white" required /></label>
          <label className="block text-sm font-medium">{t('login.password')}<Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="mt-2 h-12 rounded-xl bg-white" required minLength={6} /></label>
          {error && <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg" disabled={loading} className="h-12 w-full rounded-xl">{loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}{mode === 'login' ? t('login.submit') : 'Criar conta'} <ArrowRight className="ml-2 h-4 w-4" /></Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">{mode === 'login' ? 'Ainda não têm conta?' : 'Já têm conta?'} <button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(null); }} className="font-medium text-primary hover:underline">{mode === 'login' ? 'Criar conta' : t('login.submit')}</button></p>
        <Link to="/" className="mt-8 block text-center text-sm text-muted-foreground hover:text-foreground">← {t('login.back')}</Link>
      </div>
    </div>
  </main>;
}

function AppShell() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { wedding, isLoading: weddingLoading } = useWedding();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    if (weddingLoading) return;
    if (!localStorage.getItem(TOUR_STORAGE_KEY)) {
      const timer = setTimeout(() => { setMobileOpen(true); setShowTour(true); }, 500);
      return () => clearTimeout(timer);
    }
  }, [weddingLoading]);

  const closeTour = () => { setShowTour(false); setMobileOpen(false); };
  const startTour = () => { setMobileOpen(true); setShowTour(true); };

  if (weddingLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const days = Math.max(0, Math.ceil((new Date(wedding.weddingDate).getTime() - Date.now()) / 86400000));
  const coupleName = wedding.brideName || wedding.groomName ? `${wedding.brideName} & ${wedding.groomName}` : 'O vosso casamento';

  return <div className="min-h-screen bg-background">
    {showTour && <OnboardingTour onDone={closeTour} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border/70 bg-[#fbf8f3] p-5 transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-between"><Logo /><button className="lg:hidden" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button></div>
      <div className="mt-10 flex-1 space-y-1">{navItems.map(({ key, path, icon: Icon }) => { const active = location.pathname === path || (path !== '/app' && location.pathname.startsWith(path)); return <Link key={key} to={path} data-tour={`nav-${key}`} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? 'bg-primary text-primary-foreground shadow-soft' : 'text-muted-foreground hover:bg-primary/10 hover:text-foreground'}`}><Icon className="h-[18px] w-[18px]" />{t(`nav.${key}`)}</Link>; })}</div>
      <div data-tour="sidebar-countdown" className="rounded-2xl bg-primary/10 p-4"><div className="flex items-center gap-2 text-primary"><Heart className="h-4 w-4 fill-current" /><span className="text-xs font-medium uppercase tracking-wider">{t('dashboard.daysUntil')}</span></div><p className="mt-1 font-serif text-4xl text-foreground">{days}</p><p className="mt-1 truncate text-xs text-muted-foreground">{coupleName}</p></div>
    </aside>
    <div className="lg:pl-64">
      <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border/60 bg-background/85 px-4 backdrop-blur-md sm:px-8">
        <div className="flex items-center gap-3"><button className="rounded-lg p-2 hover:bg-muted lg:hidden" onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button><div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex"><span>Vestal</span><span>/</span><span className="text-foreground">{t(`nav.${navItems.find((n) => location.pathname === n.path || (n.path !== '/app' && location.pathname.startsWith(n.path)))?.key ?? 'dashboard'}`)}</span></div></div>
        <div className="flex items-center gap-3"><button onClick={startTour} title="Ver tour guiado" className="flex items-center gap-2 rounded-full border border-border bg-white/70 px-3 py-2 text-xs font-medium text-foreground transition hover:bg-white"><HelpCircle className="h-4 w-4 text-primary" /><span className="hidden sm:inline">Tour</span></button><LanguageToggle /><div className="hidden items-center gap-3 border-l border-border pl-3 sm:flex"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose/30 font-serif text-lg">{(user?.name ?? '?')[0]?.toUpperCase()}</div><div className="hidden text-left md:block"><p className="text-sm font-medium">{user?.name ?? ''}</p><p className="text-xs text-muted-foreground">{coupleName}</p></div><button onClick={logout} title="Logout"><LogOut className="h-4 w-4 text-muted-foreground" /></button></div></div>
      </header>
      <main className="mx-auto max-w-7xl p-4 sm:p-8"><Routes>
        <Route index element={<Dashboard />} />
        <Route path="guests" element={<Guests />} />
        <Route path="guests/:id" element={<GuestDetail />} />
        <Route path="rsvp" element={<RSVP />} />
        <Route path="vendors" element={<VendorsPage />} />
        <Route path="budget" element={<BudgetPage />} />
        <Route path="todo" element={<TodoPage />} />
        <Route path="seating" element={<SeatingPage />} />
        <Route path="gifts" element={<GiftsPage />} />
        <Route path="day-of" element={<DayOfPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Routes></main>
    </div>
  </div>;
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div>{eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">{eyebrow}</p>}<h1 className="mt-2 font-serif text-5xl leading-none text-foreground sm:text-6xl">{title}</h1>{description && <p className="mt-3 text-sm text-muted-foreground">{description}</p>}</div>{action}</div>;
}

function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { weddingId, wedding } = useWedding();
  const { data: guests = [] } = useGuests(weddingId);
  const { data: tasks = [] } = useTasks(weddingId);
  const { data: budget = [] } = useBudgetItems(weddingId);
  const confirmed = guests.filter((g) => g.rsvpStatus === 'confirmed').length;
  const pending = guests.filter((g) => g.rsvpStatus === 'pending').length;
  const declined = guests.filter((g) => g.rsvpStatus === 'declined').length;
  const totalBudget = budget.reduce((sum, item) => sum + item.estimated, 0);
  const spent = budget.reduce((sum, item) => sum + item.actual, 0);
  const days = Math.max(0, Math.ceil((new Date(wedding.weddingDate).getTime() - Date.now()) / 86400000));
  const coupleName = wedding.brideName || wedding.groomName ? `${wedding.brideName} & ${wedding.groomName}` : 'O vosso casamento';
  const firstName = user?.name?.split(' ')[0] ?? '';
  return <div className="animate-fade-in"><PageTitle eyebrow={t('app.name')} title={`${t('app.welcome')}, ${firstName}`} description={`${coupleName} · ${new Date(wedding.weddingDate).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })}`} action={<Link to="/app/guests"><Button className="rounded-full">{t('guests.add')} <ArrowRight className="ml-2 h-4 w-4" /></Button></Link>} /><div className="grid gap-5 xl:grid-cols-[1.35fr_1fr_1fr]"><Card className="relative overflow-hidden border-0 bg-[#a47d62] text-white shadow-card"><div className="absolute -right-12 -top-16 h-60 w-60 rounded-full border border-white/15" /><div className="absolute -bottom-28 left-20 h-72 w-72 rounded-full border border-white/10" /><CardContent className="relative p-7"><p className="text-xs uppercase tracking-[0.25em] text-white/70">{t('dashboard.daysUntil')}</p><p className="mt-3 font-serif text-8xl leading-none">{days}</p><p className="mt-2 font-serif text-2xl italic text-white/90">{coupleName}</p><div className="mt-8 flex items-center gap-2 text-sm text-white/75"><MapPin className="h-4 w-4" />{wedding.venue.split(',')[0] || '—'}</div></CardContent></Card><StatCard icon={Users} label={t('dashboard.guests')} value={String(guests.length)} detail={`${confirmed} ${t('dashboard.confirmed').toLowerCase()}`}><div className="mt-5 flex h-3 overflow-hidden rounded-full bg-muted"><div className="bg-success" style={{ width: `${guests.length ? confirmed / guests.length * 100 : 0}%` }} /><div className="bg-warning" style={{ width: `${guests.length ? pending / guests.length * 100 : 0}%` }} /><div className="bg-destructive" style={{ width: `${guests.length ? declined / guests.length * 100 : 0}%` }} /></div><div className="mt-3 flex justify-between text-xs text-muted-foreground"><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-success" />{confirmed}</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-warning" />{pending}</span><span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-destructive" />{declined}</span></div></StatCard><StatCard icon={CircleDollarSign} label={t('dashboard.budget')} value={`€${spent.toLocaleString('pt-PT')}`} detail={`€${(totalBudget - spent).toLocaleString('pt-PT')} ${t('dashboard.remaining').toLowerCase()}`}><Progress value={totalBudget ? spent / totalBudget * 100 : 0} className="mt-6 h-2 bg-primary/15" /></StatCard></div><div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]"><Card className="border-border/70 shadow-soft"><CardHeader className="flex-row items-center justify-between"><CardTitle className="font-serif text-3xl">{t('dashboard.nextTasks')}</CardTitle><Link to="/app/todo" className="text-xs font-medium text-primary">{t('common.view')} <ArrowRight className="ml-1 inline h-3 w-3" /></Link></CardHeader><CardContent className="space-y-3">{tasks.filter((task) => !task.done).slice(0, 5).map((task) => <div key={task.id} className="flex items-center justify-between rounded-xl bg-muted/45 px-4 py-3"><div className="flex items-center gap-3"><div className="h-2 w-2 rounded-full bg-primary" /><div><p className="text-sm font-medium">{task.title}</p><p className="text-xs text-muted-foreground">{task.category} · {task.assignee}</p></div></div><span className="text-xs text-muted-foreground">{new Date(task.dueDate).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })}</span></div>)}</CardContent></Card><Card className="border-border/70 shadow-soft"><CardHeader><CardTitle className="font-serif text-3xl">{t('dashboard.weddingDetails')}</CardTitle></CardHeader><CardContent className="space-y-5"><InfoRow icon={CalendarDays} label={t('dashboard.date')} value={new Date(wedding.weddingDate).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' })} /><InfoRow icon={MapPin} label={t('dashboard.venue')} value={wedding.venue || '—'} /><InfoRow icon={Sparkles} label={t('dashboard.responseRate')} value={`${guests.length ? Math.round((confirmed + declined) / guests.length * 100) : 0}%`} /></CardContent></Card></div></div>;
}

function StatCard({ icon: Icon, label, value, detail, children }: { icon: typeof Users; label: string; value: string; detail: string; children?: React.ReactNode }) {
  return <Card className="border-border/70 shadow-soft"><CardContent className="p-6"><div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</span><Icon className="h-5 w-5 text-primary" /></div><p className="mt-5 font-serif text-5xl">{value}</p><p className="mt-2 text-xs text-muted-foreground">{detail}</p>{children}</CardContent></Card>;
}
function InfoRow({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return <div className="flex gap-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><div><p className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{label}</p><p className="mt-1 text-sm leading-5">{value}</p></div></div>;
}

function Guests() {
  const { t } = useTranslation();
  const { weddingId, wedding } = useWedding();
  const { data: guests = [], isLoading } = useGuests(weddingId);
  const [query, setQuery] = useState('');
  const filtered = guests.filter((g) => `${g.firstName} ${g.lastName}`.toLowerCase().includes(query.toLowerCase()) || g.email.toLowerCase().includes(query.toLowerCase()));
  const coupleLabel = wedding.brideName || wedding.groomName ? `${wedding.brideName} & ${wedding.groomName}` : '';
  const exportRows = () => guests.map((g) => ({
    Nome: `${g.firstName} ${g.lastName}`,
    Email: g.email,
    Telefone: g.phone,
    Lado: t(`guests.${g.side}`),
    Relação: t(`guests.${g.relationship}`),
    RSVP: t(`dashboard.${g.rsvpStatus}`),
    Menu: g.menuChoice ?? '',
    Acompanhante: g.plusOneName ?? (g.plusOneAllowed ? 'Permitido' : 'Não'),
  }));
  const handleExportExcel = () => exportToExcel('convidados', 'Convidados', exportRows());
  const handleExportPdf = () => exportToPDF('convidados', t('guests.title'), coupleLabel, exportRows());
  return <div className="animate-fade-in"><PageTitle eyebrow={t('nav.guests')} title={t('guests.title')} description={`${guests.length} ${t('guests.title').toLowerCase()}`} action={<div className="flex flex-wrap items-center gap-2"><Button variant="outline" size="sm" className="rounded-full" onClick={handleExportPdf} disabled={!guests.length}><FileDown className="mr-2 h-4 w-4" />{t('common.exportPdf')}</Button><Button variant="outline" size="sm" className="rounded-full" onClick={handleExportExcel} disabled={!guests.length}><FileSpreadsheet className="mr-2 h-4 w-4" />{t('common.exportExcel')}</Button><Button className="rounded-full"><Users className="mr-2 h-4 w-4" />{t('guests.add')}</Button></div>} /><Card className="border-border/70 shadow-soft"><CardContent className="p-4 sm:p-6"><div className="mb-5 flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('common.search')} className="h-11 rounded-xl pl-10" /></div><Button variant="outline" className="rounded-xl"><ChevronDown className="mr-2 h-4 w-4" />{t('common.filter')}</Button></div><div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm"><thead><tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground"><th className="px-3 py-3">{t('common.name')}</th><th className="px-3 py-3">{t('guests.side')}</th><th className="px-3 py-3">{t('guests.relationship')}</th><th className="px-3 py-3">{t('guests.rsvpStatus')}</th><th className="px-3 py-3">{t('guests.table')}</th><th className="px-3 py-3" /></tr></thead><tbody>{isLoading ? <tr><td colSpan={6} className="p-10 text-center text-muted-foreground">{t('common.loading')}</td></tr> : filtered.map((guest) => <GuestRow key={guest.id} guest={guest} />)}</tbody></table></div></CardContent></Card></div>;
}
function GuestRow({ guest }: { guest: Guest }) {
  const { t } = useTranslation();
  return <tr className="border-b border-border/50 transition hover:bg-muted/35"><td className="px-3 py-4"><Link to={`/app/guests/${guest.id}`} className="flex items-center gap-3 hover:text-primary"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-rose/25 font-serif text-lg">{guest.firstName[0] || '?'}</div><div><p className="font-medium">{guest.firstName} {guest.lastName}</p><p className="text-xs text-muted-foreground">{guest.email}</p></div></Link></td><td className="px-3 py-4 text-muted-foreground">{t(`guests.${guest.side}`)}</td><td className="px-3 py-4 text-muted-foreground">{t(`guests.${guest.relationship}`)}</td><td className="px-3 py-4"><StatusBadge status={guest.rsvpStatus} /></td><td className="px-3 py-4 text-muted-foreground">{guest.tableId ? `Mesa` : '—'}</td><td className="px-3 py-4 text-right"><MoreHorizontal className="ml-auto h-4 w-4 text-muted-foreground" /></td></tr>;
}
function StatusBadge({ status }: { status: Guest['rsvpStatus'] }) {
  const { t } = useTranslation();
  return <Badge className={`border-0 font-medium ${status === 'confirmed' ? 'bg-success/15 text-success' : status === 'pending' ? 'bg-warning/20 text-[#8b622d]' : 'bg-destructive/10 text-destructive'}`}>{t(`dashboard.${status}`)}</Badge>;
}

function GuestDetail() {
  const { id } = useParams();
  const { weddingId } = useWedding();
  const { data: guests = [] } = useGuests(weddingId);
  const guest = guests.find((g) => g.id === id);
  if (!guest) return <Navigate to="/app/guests" replace />;
  return <div className="animate-fade-in"><Link to="/app/guests" className="text-sm text-muted-foreground hover:text-foreground">← Voltar aos convidados</Link><div className="mt-8 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]"><Card className="border-border/70 shadow-soft"><CardContent className="p-7"><div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose/30 font-serif text-4xl">{guest.firstName[0] || '?'}</div><h1 className="mt-6 font-serif text-5xl">{guest.firstName} {guest.lastName}</h1><p className="mt-2 text-muted-foreground">{guest.email}</p><div className="mt-6"><StatusBadge status={guest.rsvpStatus} /></div><div className="mt-8 space-y-4 border-t border-border pt-6"><InfoRow icon={UserRound} label="Relação" value={guest.relationship} /><InfoRow icon={UtensilsCrossed} label="Menu" value={guest.menuChoice ?? 'Por escolher'} /><InfoRow icon={Table2} label="Mesa" value={guest.tableId ? 'Atribuída' : 'Por atribuir'} /></div></CardContent></Card><Card className="border-border/70 shadow-soft"><CardHeader><CardTitle className="font-serif text-3xl">Detalhes do convidado</CardTitle></CardHeader><CardContent className="grid gap-5 sm:grid-cols-2"><InfoRow icon={UserRound} label="Lado" value={guest.side} /><InfoRow icon={Users} label="Grupo" value={guest.groupTag || '—'} /><InfoRow icon={CalendarDays} label="Resposta" value={guest.rsvpDate ? new Date(guest.rsvpDate).toLocaleDateString('pt-PT') : 'Pendente'} /><InfoRow icon={UtensilsCrossed} label="Restrições" value={guest.dietaryRestrictions.length ? guest.dietaryRestrictions.join(', ') : 'Nenhuma'} /><InfoRow icon={MapPin} label="Telefone" value={guest.phone || '—'} /><InfoRow icon={Heart} label="Acompanhante" value={guest.plusOneName ?? (guest.plusOneAllowed ? 'Permitido' : 'Não permitido')} /></CardContent></Card></div></div>;
}

function RSVP() {
  const { t } = useTranslation();
  const { weddingId, wedding } = useWedding();
  const { data: guests = [] } = useGuests(weddingId);
  const update = useUpdateRSVP(weddingId);
  const groups: Guest['rsvpStatus'][] = ['pending', 'confirmed', 'declined'];
  return <div className="animate-fade-in"><PageTitle eyebrow="Vestal" title={t('rsvp.title')} description="Acompanhe as respostas dos vossos convidados" /><div className="mb-6 grid gap-4 sm:grid-cols-3"><StatCard icon={ClipboardList} label={t('rsvp.responseRate')} value={`${guests.length ? Math.round(guests.filter((g) => g.rsvpStatus !== 'pending').length / guests.length * 100) : 0}%`} detail={`${guests.length} convidados`} /><StatCard icon={Users} label={t('rsvp.expectedHeadcount')} value={String(guests.filter((g) => g.rsvpStatus === 'confirmed').length)} detail={t('dashboard.confirmed')} /><StatCard icon={Clock3} label={t('dashboard.pending')} value={String(guests.filter((g) => g.rsvpStatus === 'pending').length)} detail="Aguardam resposta" /></div><div className="grid gap-5 lg:grid-cols-3">{groups.map((status) => <Card key={status} className="border-border/70 shadow-soft"><CardHeader><div className="flex items-center justify-between"><CardTitle className="font-serif text-3xl">{t(`rsvp.${status}`)}</CardTitle><span className="rounded-full bg-muted px-2.5 py-1 text-xs">{guests.filter((g) => g.rsvpStatus === status).length}</span></div></CardHeader><CardContent className="space-y-3">{guests.filter((g) => g.rsvpStatus === status).slice(0, 8).map((guest) => <div key={guest.id} className="flex items-center justify-between rounded-xl border border-border/60 p-3"><div><p className="text-sm font-medium">{guest.firstName} {guest.lastName}</p><p className="mt-1 text-xs text-muted-foreground">{guest.menuChoice ?? t('rsvp.selectMenu')}</p></div>{status === 'pending' && <button onClick={() => update.mutate({ id: guest.id, status: 'confirmed', menuChoice: wedding.menuOptions[0] })} className="rounded-full bg-success/15 p-2 text-success hover:bg-success/25"><Check className="h-4 w-4" /></button>}</div>)}</CardContent></Card>)}</div></div>;
}

function TodoPage() {
  const { t } = useTranslation();
  const { weddingId } = useWedding();
  const { data: tasks = [] } = useTasks(weddingId);
  const toggle = useToggleTask(weddingId);
  const done = tasks.filter((task) => task.done).length;
  return <div className="animate-fade-in"><PageTitle eyebrow={t('nav.todo')} title={t('todo.title')} description={`${done} ${t('todo.of')} ${tasks.length} ${t('todo.completed')}`} action={<Button className="rounded-full"><Check className="mr-2 h-4 w-4" />{t('todo.add')}</Button>} /><Card className="mb-6 border-border/70 shadow-soft"><CardContent className="flex items-center gap-5 p-5"><div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-primary/15"><span className="font-serif text-xl">{tasks.length ? Math.round(done / tasks.length * 100) : 0}%</span></div><div className="flex-1"><p className="font-medium">{t('todo.progress')}</p><Progress value={tasks.length ? done / tasks.length * 100 : 0} className="mt-3 h-2" /></div></CardContent></Card><Card className="border-border/70 shadow-soft"><CardContent className="p-4 sm:p-6"><div className="space-y-2">{tasks.map((task) => <button key={task.id} onClick={() => toggle.mutate({ id: task.id, done: !task.done })} className="flex w-full items-center gap-4 rounded-xl p-3 text-left transition hover:bg-muted/50"><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${task.done ? 'border-success bg-success text-white' : 'border-border'}`}>{task.done && <Check className="h-3.5 w-3.5" />}</span><span className={`flex-1 text-sm ${task.done ? 'text-muted-foreground line-through' : 'font-medium'}`}>{task.title}<span className="mt-1 block text-xs font-normal text-muted-foreground">{task.phase} · {task.assignee}</span></span><span className="text-xs text-muted-foreground">{new Date(task.dueDate).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short' })}</span></button>)}</div></CardContent></Card></div>;
}

function App() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [showSplash, setShowSplash] = useState(() => !sessionStorage.getItem('vestal-splash-seen'));

  useEffect(() => {
    if (!showSplash) sessionStorage.setItem('vestal-splash-seen', '1');
  }, [showSplash]);

  if (showSplash) {
    return <SplashScreen onDone={() => { sessionStorage.setItem('vestal-splash-seen', '1'); setShowSplash(false); }} />;
  }

  if (authLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/mesa/:slug" element={<MesaPage />} />
    <Route path="/app/*" element={isAuthenticated ? <AppShell /> : <Navigate to="/login" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}

export default App;
