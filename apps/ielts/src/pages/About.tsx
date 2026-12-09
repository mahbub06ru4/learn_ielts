import { useStore } from '@/lib/store';
import { VOCAB, GRAMMAR, SITUATIONS, DIALOGUES, PASSAGES, LISTENING, WRITING, SPEAKING, PRON } from '@/content';
import { Link } from 'react-router-dom';

export default function About() {
  const { t } = useStore();
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-3xl">{t('About SkillDev IELTS & Spoken English', 'SkillDev IELTS ও Spoken English সম্পর্কে')}</h1>
      <section className="card space-y-2"><h2 className="text-xl">{t('What is inside', 'ভেতরে কী আছে')}</h2><ul className="list-disc space-y-1 pl-5 font-semibold">
        <li>{VOCAB.length} {t('words, A1–C1, with Bangla, examples, synonyms', 'শব্দ, A1–C1, বাংলা অর্থ, উদাহরণ ও সমার্থক শব্দসহ')}</li><li>{GRAMMAR.length} {t('grammar units with', 'ব্যাকরণ ইউনিট,')} {GRAMMAR.reduce((a, g) => a + g.questions.length, 0)} {t('questions', 'টি প্রশ্নসহ')}</li><li>{SITUATIONS.length} {t('phrase situations and', 'phrase পরিস্থিতি ও')} {DIALOGUES.length} {t('dialogues', 'সংলাপ')}</li><li>{PRON.pairs.length} {t('minimal pairs,', 'minimal pair,')} {PRON.stress.length} {t('stress words, tips for Bengali speakers', 'stress শব্দ, বাংলাভাষীদের জন্য টিপস')}</li>
        <li>IELTS: {SPEAKING.part1.length} Part 1, {SPEAKING.cards.length} Part 2, {SPEAKING.part3.length} Part 3, {PASSAGES.length} Reading, {LISTENING.length} Listening, {WRITING.task1.length} Task 1, {WRITING.task2.length} Task 2</li></ul></section>
      <section className="card space-y-2"><h2 className="text-xl">{t('Honest notes', 'সৎ কিছু কথা')}</h2><ul className="list-disc space-y-1 pl-5 font-semibold">
        <li>{t('All content is original, written to follow the public CEFR levels and the public IELTS format and band descriptors. It is not copied from any published book or past paper, and it has not yet been reviewed by an IELTS teacher or a Bangla reviewer.', 'সব কনটেন্ট মৌলিক, প্রকাশিত CEFR স্তর এবং প্রকাশিত IELTS ফরম্যাট ও band descriptor অনুসরণ করে লেখা। কোনো প্রকাশিত বই বা পুরনো প্রশ্ন থেকে নেওয়া নয়, এবং এখনো কোনো IELTS শিক্ষক বা বাংলা পর্যালোচক দেখেননি।')}</li>
        <li>{t('Band scores are practice estimates from your own answers. This site is not affiliated with IELTS, the British Council, IDP or Cambridge. Only an official test gives an official band.', 'Band স্কোর তোমার নিজের উত্তর থেকে practice অনুমান। এই সাইটের IELTS, British Council, IDP বা Cambridge-এর সাথে কোনো সম্পর্ক নেই। অফিসিয়াল band শুধু অফিসিয়াল পরীক্ষাই দেয়।')}</li>
        <li>{t('There is no automatic scoring of speech or of writing quality. You record, listen back, compare with the model and rate yourself; a teacher can rate you too. The writing checker only measures length, structure, linking words, repetition and register.', 'কথা বা লেখার মান স্বয়ংক্রিয়ভাবে মাপা হয় না। তুমি রেকর্ড করে শুনে, নমুনার সাথে মিলিয়ে নিজেকে মাপো; শিক্ষকও মাপতে পারেন। writing checker শুধু দৈর্ঘ্য, গঠন, linking word, পুনরাবৃত্তি ও ভাষার ধরন মাপে।')}</li>
        <li>{t('Listening audio is your device\'s synthetic English voice, not a human recording. Real exam audio sounds different; practise with real recordings as well.', 'Listening audio তোমার ডিভাইসের synthetic ইংরেজি voice, মানুষের রেকর্ডিং নয়। আসল পরীক্ষার audio আলাদা শোনায়; আসল রেকর্ডিংয়েও অনুশীলন করো।')}</li></ul></section>
      <section className="card space-y-2"><h2 className="text-xl">{t('Origin', 'উৎস')}</h2><p className="font-semibold">{t('The content comes from the English Booster mobile app project (source kept in the EnglishBooster folder of this repository) and is delivered here as a website for students and teachers.', 'কনটেন্টটি English Booster মোবাইল অ্যাপ প্রজেক্ট থেকে (সোর্স এই repository-র EnglishBooster ফোল্ডারে আছে) এবং এখানে শিক্ষার্থী ও শিক্ষকদের জন্য ওয়েবসাইট হিসেবে দেওয়া হয়েছে।')}</p><p className="font-semibold"><Link className="text-indigo underline" to="/ielts">{t('IELTS at a glance', 'এক নজরে IELTS')}</Link> · <a className="text-indigo underline" href="https://skilldev.org" rel="noopener">skilldev.org</a></p></section>
    </div>
  );
}
