import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BarChart3, Dumbbell, BookA, BookOpen, CalendarCheck, ClipboardCheck, Ear, GraduationCap, Info, LayoutDashboard, Library, Menu, MessageCircle, Mic, PenLine, Printer, Settings as Cog, Volume2, X, type LucideIcon } from 'lucide-react';
import { useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const NAV: { to: string; en: string; bn: string; icon: LucideIcon }[] = [
  { to: '/dashboard', en: 'My Learning', bn: 'আমার শেখা', icon: LayoutDashboard }, { to: '/plan', en: 'Study Plan', bn: 'স্টাডি প্ল্যান', icon: CalendarCheck },
  { to: '/practice', en: 'Practice', bn: 'অনুশীলন', icon: Dumbbell }, { to: '/vocabulary', en: 'Vocabulary', bn: 'শব্দভান্ডার', icon: BookA }, { to: '/grammar', en: 'Grammar', bn: 'ব্যাকরণ', icon: Library }, { to: '/spoken', en: 'Spoken English', bn: 'স্পোকেন', icon: MessageCircle }, { to: '/pronunciation', en: 'Pronunciation', bn: 'উচ্চারণ', icon: Volume2 },
  { to: '/speaking', en: 'IELTS Speaking', bn: 'IELTS Speaking', icon: Mic }, { to: '/listening', en: 'Listening', bn: 'Listening', icon: Ear }, { to: '/reading', en: 'Reading', bn: 'Reading', icon: BookOpen }, { to: '/writing', en: 'Writing', bn: 'Writing', icon: PenLine },
  { to: '/mock', en: 'Mock Test', bn: 'মক টেস্ট', icon: ClipboardCheck }, { to: '/teacher', en: 'Teacher Mode', bn: 'শিক্ষক মোড', icon: GraduationCap }, { to: '/worksheets', en: 'Worksheets', bn: 'ওয়ার্কশিট', icon: Printer },
  { to: '/progress', en: 'Report', bn: 'রিপোর্ট', icon: BarChart3 }, { to: '/settings', en: 'Settings', bn: 'সেটিংস', icon: Cog }, { to: '/about', en: 'About', bn: 'পরিচিতি', icon: Info },
];

export function Shell({ children }: { children: ReactNode }) {
  const { t, prefs, setPrefs } = useStore(); const [open, setOpen] = useState(false); const loc = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [loc.pathname]);
  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-white focus:p-3">{t('Skip to content', 'মূল অংশে যাও')}</a>
      <header className="no-print sticky top-0 z-30 border-b-2 border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
          <Link to="/" className="flex items-center gap-2" aria-label="SkillDev Academy"><img src="/skilldev-logo-horizontal.png" alt="" className="h-9 w-auto" width="130" height="36" decoding="async" /></Link>
          <Link to="/" className="chip hidden sm:inline-flex">IELTS &amp; Spoken English</Link>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" className="btn btn-soft min-h-11 px-3 text-sm" onClick={() => setPrefs({ lang: prefs.lang === 'bn' ? 'en' : 'bn' })} aria-label={t('Switch to Bangla', 'English-এ বদলাও')}>{prefs.lang === 'bn' ? 'English' : 'বাংলা'}</button>
            <button type="button" className="btn btn-soft min-h-11 px-3 lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={t('Menu', 'মেনু')}>{open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}</button>
          </div>
        </div>
        <nav id="menu" aria-label="Main" className={cn('border-t-2 border-line bg-white', open ? 'block' : 'hidden lg:block')}>
          <ul className="mx-auto flex max-w-6xl flex-wrap gap-1 px-4 py-2">
            {NAV.map((n) => <li key={n.to}><NavLink to={n.to} className={({ isActive }) => cn('inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm font-bold', isActive ? 'bg-indigo text-white' : 'hover:bg-indigo-soft')}><n.icon className="h-4 w-4 shrink-0" aria-hidden />{t(n.en, n.bn)}</NavLink></li>)}
          </ul>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <footer className="no-print border-t-2 border-line bg-white py-6 text-center text-sm font-semibold text-mute">
        <p>SkillDev IELTS &amp; Spoken English — {t('A SkillDev Academy product', 'একটি SkillDev Academy পণ্য')}</p>
        <p>{t('No accounts. No tracking. Progress stays in this browser. Band scores are practice estimates, never official.', 'কোনো অ্যাকাউন্ট নেই। কোনো ট্র্যাকিং নেই। অগ্রগতি এই browser-এই থাকে। Band স্কোর শুধু অনুশীলনের অনুমান, অফিসিয়াল নয়।')}</p>
        <p>&copy; {new Date().getFullYear()} SkillDev Academy. {t('All rights reserved.', 'সর্বস্বত্ব সংরক্ষিত।')}</p>
      </footer>
    </div>
  );
}
