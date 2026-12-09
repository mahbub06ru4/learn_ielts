import { Link } from 'react-router-dom';
import { Ear, GraduationCap, Mic, PenLine, ShieldCheck, BookOpen } from 'lucide-react';
import { useStore } from '@/lib/store';
import { CATALOG } from '@/content/catalog';
import { VOCAB } from '@/content';

export default function Home() {
  const { t } = useStore();
  const n = (m: string) => CATALOG.filter((i) => i.module === m).length;
  return (
    <div className="space-y-10">
      <section className="card bg-gradient-to-br from-indigo-soft via-white to-orange-soft text-center">
        <p className="chip">SkillDev Academy</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{t('Spoken English & IELTS', 'স্পোকেন ইংলিশ ও IELTS')}</h1>
        <p className="mt-2 text-xl font-extrabold text-indigo">{t('Speak clearly. Score confidently.', 'পরিষ্কার বলো। আত্মবিশ্বাসে স্কোর করো।')}</p>
        <p className="mx-auto mt-3 max-w-2xl text-lg font-semibold text-mute">{t('Free, structured preparation for Bangladeshi students: vocabulary, grammar, everyday speaking and all four IELTS skills, with Bangla help. For self-study and for classrooms.', 'বাংলাদেশের শিক্ষার্থীদের জন্য বিনামূল্যের, ধাপে ধাপে প্রস্তুতি: শব্দভান্ডার, ব্যাকরণ, দৈনন্দিন কথোপকথন ও IELTS-এর চারটি দক্ষতা, বাংলা সহায়তাসহ। নিজে শেখা ও ক্লাসরুম, দুই কাজেই।')}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link to="/start" className="btn btn-orange">{t('Find my level', 'আমার স্তর জানো')}</Link>
          <Link to="/practice" className="btn btn-primary">{t('Practise now', 'এখনই অনুশীলন')}</Link>
          <Link to="/plan" className="btn btn-soft">{t('Get a study plan', 'স্টাডি প্ল্যান নাও')}</Link>
          <Link to="/teacher" className="btn btn-soft">{t('I am a teacher', 'আমি শিক্ষক')}</Link>
        </div>
      </section>
      <section aria-labelledby="two"><h2 id="two" className="mb-3 text-2xl">{t('Two ways to learn', 'শেখার দুটি পথ')}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="card space-y-2"><h3 className="text-xl">🗣️ {t('Spoken English (8 weeks)', 'স্পোকেন ইংলিশ (৮ সপ্তাহ)')}</h3><p className="font-semibold text-mute">{t('Grammar, real-life phrases, dialogues, pronunciation and vocabulary for confident daily English, from A1 to C1.', 'আত্মবিশ্বাসী দৈনন্দিন ইংরেজির জন্য ব্যাকরণ, বাস্তব জীবনের phrase, সংলাপ, উচ্চারণ ও শব্দভান্ডার, A1 থেকে C1।')}</p><Link to="/plan?track=spoken" className="btn btn-soft">{t('Open the spoken plan', 'স্পোকেন প্ল্যান খোলো')}</Link></article>
          <article className="card space-y-2"><h3 className="text-xl">🎓 {t('IELTS preparation (12 weeks)', 'IELTS প্রস্তুতি (১২ সপ্তাহ)')}</h3><p className="font-semibold text-mute">{t('Reading, Listening, Writing and Speaking practice in the exam format, with timers, model answers and practice band estimates.', 'পরীক্ষার ধাঁচে Reading, Listening, Writing ও Speaking অনুশীলন, টাইমার, নমুনা উত্তর ও practice band অনুমানসহ।')}</p><Link to="/plan?track=ielts" className="btn btn-soft">{t('Open the IELTS plan', 'IELTS প্ল্যান খোলো')}</Link></article>
        </div></section>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label={t('IELTS skills', 'IELTS দক্ষতা')}>
        {[
          { i: Mic, to: '/speaking', en: 'Speaking', d: t(`${n('speaking1')} Part 1 topics, ${n('speaking2')} cue cards, ${n('speaking3')} Part 3 sets, mock interview`, `${n('speaking1')}টি Part 1, ${n('speaking2')}টি cue card, ${n('speaking3')}টি Part 3, mock interview`) },
          { i: Ear, to: '/listening', en: 'Listening', d: t(`${n('listening')} recordings in 4 parts, exam-style play-once`, `৪ ভাগে ${n('listening')}টি recording, পরীক্ষার মতো একবার শোনা`) },
          { i: BookOpen, to: '/reading', en: 'Reading', d: t(`${n('reading')} timed passages, 5 question types`, `${n('reading')}টি সময়বদ্ধ passage, ৫ ধরনের প্রশ্ন`) },
          { i: PenLine, to: '/writing', en: 'Writing', d: t(`${n('task1')} charts, ${n('task2')} essays, checker, linking words`, `${n('task1')}টি chart, ${n('task2')}টি essay, checker, linking word`) },
        ].map(({ i: Icon, to, en, d }) => <Link key={to} to={to} className="card block space-y-2 transition hover:-translate-y-0.5"><Icon className="h-8 w-8 text-indigo" aria-hidden /><h3 className="text-xl">{en}</h3><p className="text-sm font-semibold text-mute">{d}</p></Link>)}
      </section>
      <section className="grid gap-4 md:grid-cols-3">
        {[
          { en: 'Made for Bangladeshi learners', bn: 'বাংলাদেশি শিক্ষার্থীদের জন্য', d: t(`${VOCAB.length} words with Bangla meanings, tips on sounds Bangla speakers find hard (v/w, θ/ð, stress), and Bangla explanations.`, `${VOCAB.length}টি শব্দ বাংলা অর্থসহ, বাংলাভাষীদের কঠিন ধ্বনির (v/w, θ/ð, stress) টিপস ও বাংলা ব্যাখ্যা।`) },
          { en: 'For teachers too', bn: 'শিক্ষকদের জন্যও', d: t('Lesson plans in Bangla, answer keys you can hide, printable worksheets, and shareable assignment links. No accounts needed.', 'বাংলায় পাঠ-পরিকল্পনা, লুকানো যায় এমন উত্তরমালা, প্রিন্টযোগ্য ওয়ার্কশিট ও শেয়ার করা যায় এমন assignment link। কোনো অ্যাকাউন্ট লাগে না।') },
          { en: 'Honest scoring', bn: 'সৎ মূল্যায়ন', d: t('Bands are practice estimates from your own answers. Speaking and writing are self-rated against the public descriptors. Nothing is faked.', 'Band হলো তোমার নিজের উত্তর থেকে practice অনুমান। Speaking ও writing নিজে প্রকাশিত descriptor দেখে মাপতে হয়। কিছুই নকল নয়।') },
        ].map((c) => <article key={c.en} className="card space-y-2"><h3 className="text-lg">{t(c.en, c.bn)}</h3><p className="font-semibold text-mute">{c.d}</p></article>)}
      </section>
      <section className="card flex flex-wrap items-start gap-4 bg-good-soft/50"><ShieldCheck className="h-10 w-10 shrink-0 text-good" aria-hidden /><div className="min-w-0 flex-1"><h2 className="text-xl">{t('Private by design', 'গোপনীয়তা নিশ্চিত')}</h2><p className="font-semibold">{t('No accounts, no advertising, no tracking. Your progress and writing drafts are saved only in this browser. Voice recording stays on the page and is never uploaded.', 'কোনো অ্যাকাউন্ট, বিজ্ঞাপন বা ট্র্যাকিং নেই। তোমার অগ্রগতি ও লেখার খসড়া শুধু এই browser-এ জমা থাকে। কণ্ঠ রেকর্ডিং পাতাতেই থাকে, কখনো আপলোড হয় না।')}</p></div><Link to="/teacher" className="btn btn-soft"><GraduationCap className="h-5 w-5" aria-hidden /> {t('Teacher Mode', 'শিক্ষক মোড')}</Link></section>
    </div>
  );
}
