import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Shell } from './Shell';

const Home = lazy(() => import('@/pages/Home'));
const Start = lazy(() => import('@/pages/Start'));
const Practice = lazy(() => import('@/pages/Practice'));
const Lab = lazy(() => import('@/pages/Lab'));
const Strategies = lazy(() => import('@/pages/Strategies'));
const Plan = lazy(() => import('@/pages/Plan'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const Vocabulary = lazy(() => import('@/pages/Vocabulary'));
const Grammar = lazy(() => import('@/pages/Grammar'));
const Spoken = lazy(() => import('@/pages/Spoken'));
const Phrase = lazy(() => import('@/pages/Phrase'));
const DialoguePage = lazy(() => import('@/pages/DialoguePage'));
const Pronunciation = lazy(() => import('@/pages/Pronunciation'));
const Speaking = lazy(() => import('@/pages/Speaking'));
const Listening = lazy(() => import('@/pages/Listening'));
const Reading = lazy(() => import('@/pages/Reading'));
const Writing = lazy(() => import('@/pages/Writing'));
const Mock = lazy(() => import('@/pages/Mock'));
const IeltsInfo = lazy(() => import('@/pages/IeltsInfo'));
const Teacher = lazy(() => import('@/pages/Teacher'));
const Assignment = lazy(() => import('@/pages/Assignment'));
const Worksheets = lazy(() => import('@/pages/Worksheets'));
const Progress = lazy(() => import('@/pages/Progress'));
const Settings = lazy(() => import('@/pages/Settings'));
const About = lazy(() => import('@/pages/About'));
const NotFound = lazy(() => import('@/pages/NotFound'));

export function App() {
  return (
    <Shell>
      <Suspense fallback={<p className="p-8 text-center text-lg font-bold" role="status">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/start" element={<Start />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/strategies" element={<Strategies />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/vocabulary" element={<Vocabulary />} />
          <Route path="/grammar" element={<Grammar />} />
          <Route path="/grammar/:id" element={<Grammar />} />
          <Route path="/spoken" element={<Spoken />} />
          <Route path="/phrases/:id" element={<Phrase />} />
          <Route path="/dialogues/:id" element={<DialoguePage />} />
          <Route path="/pronunciation" element={<Pronunciation />} />
          <Route path="/speaking" element={<Speaking />} />
          <Route path="/speaking/:part" element={<Speaking />} />
          <Route path="/speaking/:part/:id" element={<Speaking />} />
          <Route path="/listening" element={<Listening />} />
          <Route path="/listening/:id" element={<Listening />} />
          <Route path="/reading" element={<Reading />} />
          <Route path="/reading/:id" element={<Reading />} />
          <Route path="/writing" element={<Writing />} />
          <Route path="/writing/:part" element={<Writing />} />
          <Route path="/writing/:part/:id" element={<Writing />} />
          <Route path="/mock" element={<Mock />} />
          <Route path="/ielts" element={<IeltsInfo />} />
          <Route path="/teacher" element={<Teacher />} />
          <Route path="/teacher/:module/:id" element={<Teacher />} />
          <Route path="/assignment" element={<Assignment />} />
          <Route path="/worksheets" element={<Worksheets />} />
          <Route path="/worksheets/:module/:id" element={<Worksheets />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Shell>
  );
}
