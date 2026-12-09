import { DIALOGUES, GRAMMAR, LISTENING, PASSAGES, SITUATIONS, SPEAKING, WRITING, correctText } from './index';
import { ITEM_MAP, p1id, p3id, type Item, type Module } from './catalog';
import type { Question } from './types';

export interface Guide { objective: string; materials: string[]; steps: { min: number; text: string }[]; mistakes: string[]; homework: string[]; checklist: string[]; key: { q: string; a: string }[] }
const qkey = (qs: Question[]) => qs.map((q) => ({ q: q.prompt, a: `${correctText(q)}${q.explanation ? ` — ${q.explanation}` : ''}` }));
const COMMON = ['ক্লাসের শেষে প্রত্যেক শিক্ষার্থীকে একটি বাক্য নিজের মতো করে বলতে বলুন।', 'ভুল হলে সরাসরি "ভুল" না বলে সঠিক রূপটি আবার বলে শুনান (recast)।'];

/** A Bangla-language teaching guide generated from a catalog item and its own content. */
export function guideFor(item: Item): Guide {
  const m = item.module as Module;
  if (m === 'grammar') {
    const u = GRAMMAR.find((g) => g.id === item.id)!;
    return { objective: `শিক্ষার্থীরা "${u.title}" (${u.level}) এর নিয়ম বুঝবে এবং বাক্যে সঠিকভাবে ব্যবহার করতে পারবে।`, materials: ['বোর্ড/মার্কার', 'ছাপানো ওয়ার্কশিট (Worksheets পাতা থেকে)', 'শিক্ষার্থীদের খাতা'],
      steps: [{ min: 3, text: 'ওয়ার্ম-আপ: গত পাঠের ২টি বাক্য শিক্ষার্থীদের কাছ থেকে নিন।' }, { min: 7, text: `নিয়ম শেখান: ${u.rules.slice(0, 3).map((r) => r.text).join(' | ')} — প্রতিটির জন্য বোর্ডে একটি করে উদাহরণ লিখুন এবং বাংলার সাথে তুলনা করুন।` }, { min: 5, text: 'নির্দেশিত অনুশীলন: প্রশ্ন বোর্ডে লিখে সবাই মিলে উত্তর দিন; কেন ঠিক তা ব্যাখ্যা করুন।' }, { min: 8, text: 'একক অনুশীলন: শিক্ষার্থীরা সাইটে বা ওয়ার্কশিটে প্রশ্নগুলো করবে। শিক্ষক ঘুরে ঘুরে দেখবেন।' }, { min: 5, text: 'জোড়ায় বলা: নিয়মটি ব্যবহার করে নিজের সম্পর্কে ৩টি বাক্য বলুন।' }],
      mistakes: u.rules.map((r) => r.example).filter((x) => /Bangla|Bengali/i.test(x)).slice(0, 3).concat(['বাংলায় verb ছাড়াই বাক্য হয়; ইংরেজিতে প্রতিটি বাক্যে verb লাগে।']), homework: ['পাঠের ১০টি প্রশ্ন আবার করুন।', 'নিয়মটি ব্যবহার করে নিজের জীবন নিয়ে ৫টি বাক্য লিখুন।'], checklist: ['নিয়মটি নিজের ভাষায় বলতে পারে', '৮০% প্রশ্ন সঠিক', 'নিজের বাক্য বানাতে পারে', 'ভুল নিজে শুধরাতে পারে', 'জোরে স্পষ্টভাবে বলতে পারে'], key: qkey(u.questions) };
  }
  if (m === 'phrases') {
    const s = SITUATIONS.find((x) => x.id === item.id)!;
    return { objective: `শিক্ষার্থীরা "${s.title}" পরিস্থিতির জন্য দরকারি ${s.phrases.length}টি phrase বলতে পারবে।`, materials: ['phrase কার্ড (Worksheets থেকে ছাপুন)', 'রোল-প্লের জন্য ২টি চেয়ার'],
      steps: [{ min: 3, text: 'পরিস্থিতিটি বাংলায় বর্ণনা করে জিজ্ঞাসা করুন: "এখন ইংরেজিতে কী বলবে?"' }, { min: 8, text: 'Phrase-গুলো একটি একটি করে বলান: শিক্ষক বলবেন, সবাই বলবে (choral), তারপর একজন একজন করে।' }, { min: 8, text: 'জোড়ায় রোল-প্লে: একজন ক্রেতা/অতিথি, অন্যজন দোকানদার/কর্মী — তারপর ভূমিকা বদল।' }, { min: 6, text: 'ঘুরে ঘুরে শুনুন; উচ্চারণ ও স্বরভঙ্গি (intonation) ঠিক করুন।' }],
      mistakes: ['বাংলা বাক্যের ক্রম অনুবাদ করে ইংরেজি বলা', 'phrase-এর শেষে স্বর নামাতে (falling intonation) ভুলে যাওয়া', ...COMMON], homework: ['phrase-গুলো দিয়ে নিজের একটি ছোট সংলাপ লিখুন।', 'বাড়িতে কারও সাথে সংলাপটি বলুন।'], checklist: s.phrases.slice(0, 5).map((p) => `বলতে পারে: "${p.en}"`), key: s.phrases.map((p) => ({ q: p.bn, a: p.en })) };
  }
  if (m === 'dialogues') {
    const d = DIALOGUES.find((x) => x.id === item.id)!;
    return { objective: `"${d.title}" সংলাপটি বুঝে নিজের মতো করে ব্যবহার করতে পারবে।`, materials: ['সংলাপের ছাপানো কপি'], steps: [{ min: 5, text: 'সাইটে সংলাপটি একবার শুনান/শিক্ষক নিজে পড়ুন।' }, { min: 8, text: 'জোড়ায় ভূমিকা পালন; এরপর ভূমিকা বদল।' }, { min: 8, text: 'সংলাপের কিছু অংশ বদলে নতুন সংলাপ বানাতে বলুন (নাম, জায়গা, জিনিস)।' }, { min: 4, text: 'দুই-একটি জোড়াকে সামনে এসে অভিনয় করতে বলুন।' }], mistakes: ['পুরো সংলাপ মুখস্থ করে বলা, বুঝে না বলা', ...COMMON], homework: ['নতুন একটি পরিস্থিতিতে একই ধাঁচের সংলাপ লিখুন।'], checklist: ['স্বাভাবিক গতিতে বলতে পারে', 'প্রশ্নের উত্তর বুঝে দেয়', 'নিজে নতুন বাক্য যোগ করতে পারে', 'চোখে চোখ রেখে বলে', 'উচ্চারণ বোঝা যায়'], key: d.lines.filter((l) => l.learner).map((l) => ({ q: `${d.title}: reply`, a: l.text })) };
  }
  if (m === 'speaking1' || m === 'speaking3') {
    const set = m === 'speaking1' ? SPEAKING.part1.find((x) => item.id === p1id(x.name)) : SPEAKING.part3.find((x) => item.id === p3id(x.topic));
    const qs = set?.questions ?? [];
    return { objective: m === 'speaking1' ? 'পরিচিত বিষয়ে ২–৩টি বাক্যে স্বাভাবিকভাবে উত্তর দেওয়া।' : 'মতামত দিয়ে কারণ ও উদাহরণসহ বিস্তারিত উত্তর দেওয়া।', materials: ['স্টপওয়াচ/টাইমার', 'ফোন বা রেকর্ডার (শিক্ষার্থীর নিজের শোনার জন্য)'],
      steps: [{ min: 4, text: 'একটি প্রশ্ন বোর্ডে লিখে "উত্তর + কারণ + উদাহরণ" কাঠামো দেখান।' }, { min: 10, text: 'জোড়ায় প্রশ্ন-উত্তর: একজন examiner, একজন candidate; প্রতিটি প্রশ্নে ২৫–৩০ সেকেন্ড।' }, { min: 6, text: 'শিক্ষার্থীরা নিজেকে রেকর্ড করে শুনবে এবং নমুনা উত্তরের সাথে মিলাবে।' }, { min: 5, text: 'চারটি মানদণ্ডে (fluency, vocabulary, grammar, pronunciation) নিজেকে মাপাবেন; শিক্ষকও আলাদা নম্বর দিন।' }],
      mistakes: ['এক শব্দে উত্তর ("Yes." / "No.")', 'খুব বেশি থেমে বাংলায় ভেবে অনুবাদ করা', 'সব উত্তরে একই linker ("because") ব্যবহার', ...COMMON], homework: ['প্রতিটি প্রশ্নের উত্তর আবার রেকর্ড করুন এবং আগেরটির সাথে তুলনা করুন।'], checklist: ['কমপক্ষে ২টি বাক্যে উত্তর দেয়', 'কারণ বলে', 'উদাহরণ দেয়', 'থামা কম', 'উচ্চারণ বোঝা যায়'], key: qs.map((q) => ({ q: q.text, a: q.sample || '(মুক্ত উত্তর)' })) };
  }
  if (m === 'speaking2') {
    const c = SPEAKING.cards.find((x) => x.id === item.id)!;
    return { objective: 'নোট করে ১ মিনিটে প্রস্তুতি নিয়ে ১–২ মিনিট থেমে না গিয়ে একটি বিষয়ে বলা।', materials: ['টাইমার (সাইটে আছে)', 'কাগজ ও কলম'], steps: [{ min: 3, text: `Cue card পড়ুন: "${c.prompt}"` }, { min: 2, text: 'কীভাবে নোট নিতে হয় দেখান: পূর্ণ বাক্য নয়, শুধু কী-ওয়ার্ড।' }, { min: 4, text: 'প্রস্তুতি ১ মিনিট, বলা ২ মিনিট — একজন বলবে, বাকিরা শুনে একটি ভালো জিনিস ও একটি পরামর্শ লিখবে।' }, { min: 8, text: 'নমুনা উত্তর পড়ুন/শুনান এবং ব্যবহৃত দরকারি phrase চিহ্নিত করুন।' }], mistakes: ['১ মিনিটের বেশি না বলা', 'cue card-এর পয়েন্ট বাদ দেওয়া', 'অতীতকালের ঘটনায় tense গুলিয়ে ফেলা'], homework: ['আরেকটি cue card একই পদ্ধতিতে রেকর্ড করুন।'], checklist: ['১ মিনিটে নোট নিয়েছে', 'সব পয়েন্ট ছুঁয়েছে', '১ মিনিটের বেশি বলেছে', 'tense ঠিক রেখেছে', 'শেষে সংক্ষিপ্ত সমাপ্তি দিয়েছে'], key: [{ q: c.title, a: c.sample.join(' ') }] };
  }
  if (m === 'listening') {
    const u = LISTENING.find((x) => x.id === item.id)!;
    return { objective: `Part ${u.part} ধাঁচের recording একবার শুনে প্রশ্নের উত্তর দেওয়া।`, materials: ['স্পিকার', 'প্রশ্নপত্র (Worksheets থেকে)'], steps: [{ min: 3, text: 'শোনার আগে প্রশ্নগুলো পড়তে বলুন; কী ধরনের শব্দ/সংখ্যা খুঁজতে হবে অনুমান করান।' }, { min: 5, text: 'Recording একবার বাজান (পরীক্ষার মতো)।' }, { min: 5, text: 'উত্তর যাচাই করুন; যেগুলো ভুল সেগুলোর জন্য transcript পড়ে কারণ খুঁজুন।' }, { min: 5, text: 'দ্বিতীয়বার শুনে ভুল জায়গাগুলো নিশ্চিত করুন।' }], mistakes: ['বানান ভুল (spelling counts)', 'শব্দসীমা অতিক্রম করা', 'সংখ্যা ও নামের বানান ভুল শোনা'], homework: ['transcript দেখে ছায়া-পড়া (shadowing) করুন।'], checklist: ['প্রশ্ন আগে পড়েছে', 'বানান ঠিক', 'শব্দসীমা মেনেছে', '৭০%+ সঠিক', 'ভুলের কারণ বুঝেছে'], key: qkey(u.questions) };
  }
  if (m === 'reading') {
    const p = PASSAGES.find((x) => x.id === item.id)!;
    return { objective: 'সময় ধরে passage পড়ে TFNG/YNNG/MCQ/completion প্রশ্নের উত্তর দেওয়া।', materials: ['টাইমার', 'প্রশ্নপত্র (Worksheets)'], steps: [{ min: 3, text: 'শিরোনাম ও প্রথম বাক্য দেখে skimming শেখান।' }, { min: p.minutes, text: `সময় ধরে (~${p.minutes} মিনিট) একা পড়ে উত্তর দেওয়া।` }, { min: 8, text: 'প্রতিটি উত্তরের প্রমাণ-বাক্য passage থেকে দেখান। "Not Given" মানে কী তা আবার বোঝান।' }], mistakes: ['নিজের জ্ঞান থেকে উত্তর দেওয়া, passage থেকে নয়', 'False আর Not Given গুলিয়ে ফেলা', 'প্রতিটি শব্দ অনুবাদ করতে গিয়ে সময় নষ্ট'], homework: ['ভুল প্রশ্নগুলোর প্রমাণ-বাক্য আন্ডারলাইন করে আনুন।'], checklist: ['সময়ের মধ্যে শেষ করেছে', 'প্রমাণ-বাক্য খুঁজতে পারে', 'T/F/NG আলাদা করতে পারে', '৭০%+ সঠিক', 'অজানা শব্দ অনুমান করে'], key: qkey(p.questions) };
  }
  if (m === 'task1') {
    const x = WRITING.task1.find((y) => y.id === item.id)!;
    return { objective: 'চার্ট দেখে ভূমিকা, overview ও মূল বিবরণসহ ≥১৫০ শব্দ লেখা।', materials: ['চার্টের ছাপানো কপি', 'লেখার কাগজ'], steps: [{ min: 3, text: 'চার্টের শিরোনাম, একক ও বছর/শ্রেণি পড়ান।' }, { min: 5, text: 'মূল বৈশিষ্ট্য খুঁজতে বলুন (সর্বোচ্চ, সর্বনিম্ন, প্রবণতা)।' }, { min: 20, text: 'সময় ধরে লেখা — ২০ মিনিট।' }, { min: 7, text: 'সাইটের checker ও নমুনার সাথে মিলাবেন; ৪টি মানদণ্ডে নম্বর দিন।' }], mistakes: ['overview না লেখা', 'নিজের মতামত দেওয়া', 'শুধু সংখ্যা তালিকাভুক্ত করা, তুলনা না করা'], homework: ['লেখাটি নিজে সংশোধন করে আবার লিখুন।'], checklist: ['ভূমিকা আছে', 'overview আছে', 'সংখ্যা ব্যবহার করেছে', '১৫০+ শব্দ', 'তুলনা করেছে'], key: x.keyFeatures.map((k) => ({ q: 'Key feature', a: k })) };
  }
  const x = WRITING.task2.find((y) => y.id === item.id)!;
  return { objective: 'নির্দিষ্ট ধরনের essay-তে অবস্থান স্পষ্ট করে ≥২৫০ শব্দ লেখা।', materials: ['লেখার কাগজ', 'Linking words তালিকা (সাইটে)'], steps: [{ min: 5, text: 'প্রশ্নটি বিশ্লেষণ করান: কী ধরনের essay? কয়টি অংশ উত্তর দিতে হবে?' }, { min: 5, text: 'রূপরেখা বানান (সাইটের রূপরেখা দেখুন)।' }, { min: 40, text: 'সময় ধরে লেখা — ৪০ মিনিট।' }, { min: 10, text: 'checker ও নমুনার সাথে মিলিয়ে সংশোধন।' }], mistakes: ['প্রশ্নের সব অংশের উত্তর না দেওয়া', 'conclusion না থাকা', 'contraction/অনানুষ্ঠানিক শব্দ ব্যবহার'], homework: ['introduction আবার নিজের ভাষায় (paraphrase) লিখুন।'], checklist: ['অবস্থান স্পষ্ট', '৪টি অনুচ্ছেদ', 'conclusion আছে', '২৫০+ শব্দ', '৪+টি linking word'], key: x.outline.map((o) => ({ q: 'Outline', a: o })) };
}
export const itemGuide = (key: string) => { const i = ITEM_MAP.get(key); return i ? { item: i, guide: guideFor(i) } : null; };
