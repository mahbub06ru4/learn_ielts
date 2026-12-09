export interface Tip { en: string; bn: string }
export interface StrategySet { id: string; icon: string; title: string; titleBn: string; tips: Tip[] }
export interface CommonError { wrong: string; right: string; whyBn: string; topic: 'grammar' | 'words' | 'pron' }

export const STRATEGIES: StrategySet[] = [
  { id: 'listening', icon: '🎧', title: 'Listening', titleBn: 'Listening', tips: [
    { en: 'Use the time before each section to read the questions and underline key words. The recording follows the order of the questions.', bn: 'প্রতিটি section শুরুর আগের সময়ে প্রশ্ন পড়ে key word-এ দাগ দাও। Recording প্রশ্নের ক্রমেই এগোয়।' },
    { en: 'Spelling counts. A correct word with a wrong spelling loses the mark. Practise names, numbers and common words in the Listening lab.', bn: 'বানান গুরুত্বপূর্ণ। শব্দ ঠিক কিন্তু বানান ভুল হলে নম্বর কাটা যায়। Listening ল্যাবে নাম, সংখ্যা ও সাধারণ শব্দ অনুশীলন করো।' },
    { en: 'Speakers often change their mind: "Tuesday… no, sorry, Wednesday". Wait for the final answer before you write.', bn: 'বক্তা প্রায়ই মত বদলায়: "Tuesday… no, sorry, Wednesday"। চূড়ান্ত উত্তর শোনার পরে লেখো।' },
    { en: 'Check the word limit ("NO MORE THAN TWO WORDS") and whether a plural -s is needed.', bn: 'শব্দসীমা ("NO MORE THAN TWO WORDS") দেখো এবং plural -s লাগবে কি না ভাবো।' },
    { en: 'If you miss an answer, let it go. Keep your place for the next question.', bn: 'একটি উত্তর মিস হলে ছেড়ে দাও। পরের প্রশ্নে মনোযোগ রাখো।' },
    { en: 'On the paper test you get 10 minutes to copy answers; on the computer you do not. Know which one you are taking.', bn: 'কাগজের পরীক্ষায় উত্তর তোলার জন্য ১০ মিনিট পাওয়া যায়, computer-এ পাওয়া যায় না। কোনটি দিচ্ছ জেনে নাও।' },
  ] },
  { id: 'reading', icon: '📖', title: 'Reading', titleBn: 'Reading', tips: [
    { en: 'You have 60 minutes for three passages and no extra time to copy answers. Aim for about 20 minutes per passage.', bn: 'তিনটি passage-এর জন্য ৬০ মিনিট, উত্তর তোলার বাড়তি সময় নেই। প্রতি passage-এ প্রায় ২০ মিনিট রাখো।' },
    { en: 'Skim first for the topic and structure, then read the questions, then scan for key words. You do not need to understand every word.', bn: 'আগে topic ও গঠন skim করো, তারপর প্রশ্ন পড়ো, তারপর key word scan করো। প্রতিটি শব্দ বোঝার দরকার নেই।' },
    { en: 'True / False / Not Given: answer only from the text. False means the text says the opposite. Not Given means the text does not say.', bn: 'True / False / Not Given: শুধু text থেকে উত্তর দাও। False মানে text উল্টোটা বলে। Not Given মানে text কিছু বলে না।' },
    { en: 'Copy words exactly as they appear in the passage. Respect the word limit.', bn: 'Passage-এ যেমন আছে হুবহু তেমন লেখো। শব্দসীমা মানো।' },
    { en: 'Answers are not always in the same order for matching tasks. Do not spend more than a minute and a half on one question.', bn: 'Matching প্রশ্নে উত্তর ক্রমানুসারে নাও থাকতে পারে। এক প্রশ্নে দেড় মিনিটের বেশি দিও না।' },
    { en: 'Never leave a blank. There is no penalty for a wrong answer.', bn: 'কোনো উত্তর ফাঁকা রেখো না। ভুল উত্তরে নম্বর কাটা যায় না।' },
  ] },
  { id: 'writing', icon: '✍️', title: 'Writing', titleBn: 'Writing', tips: [
    { en: 'Task 1: at least 150 words in about 20 minutes. Write an overview of the main trends, then support it with the key figures. Do not give opinions.', bn: 'Task 1: প্রায় ২০ মিনিটে কমপক্ষে ১৫০ শব্দ। প্রধান প্রবণতার একটি overview লিখে মূল সংখ্যা দিয়ে সমর্থন করো। মতামত দিও না।' },
    { en: 'Task 2: at least 250 words in about 40 minutes. It carries more marks than Task 1, so do not run out of time for it.', bn: 'Task 2: প্রায় ৪০ মিনিটে কমপক্ষে ২৫০ শব্দ। এতে Task 1-এর চেয়ে বেশি নম্বর, তাই সময় বাঁচিয়ে রাখো।' },
    { en: 'Spend 5 minutes planning: position, two or three main points, one example each. A clear plan is the biggest help for coherence.', bn: '৫ মিনিট পরিকল্পনা করো: অবস্থান, দুই-তিনটি মূল পয়েন্ট, প্রতিটির একটি উদাহরণ। স্পষ্ট পরিকল্পনা সংগতির সবচেয়ে বড় সহায়ক।' },
    { en: 'Answer every part of the question. Write 4 paragraphs: introduction, two body paragraphs, conclusion.', bn: 'প্রশ্নের প্রতিটি অংশের উত্তর দাও। ৪টি অনুচ্ছেদ লেখো: ভূমিকা, দুটি মূল অনুচ্ছেদ, উপসংহার।' },
    { en: 'Use a range of linking words, but not in every sentence. Avoid memorised paragraphs: examiners notice them.', bn: 'নানা রকম linking word ব্যবহার করো, কিন্তু প্রতি বাক্যে নয়। মুখস্থ অনুচ্ছেদ এড়াও: পরীক্ষক ধরে ফেলেন।' },
    { en: 'Leave 2 minutes to check articles, subject-verb agreement, spelling and plurals.', bn: '২ মিনিট রাখো article, subject-verb agreement, বানান ও plural যাচাইয়ের জন্য।' },
  ] },
  { id: 'speaking', icon: '🎤', title: 'Speaking', titleBn: 'Speaking', tips: [
    { en: 'The test is 11–14 minutes: Part 1 (about 4–5 minutes, familiar topics), Part 2 (a one-minute prepared talk, up to 2 minutes), Part 3 (about 4–5 minutes, discussion).', bn: 'পরীক্ষা ১১–১৪ মিনিটের: Part 1 (প্রায় ৪–৫ মিনিট, পরিচিত বিষয়), Part 2 (১ মিনিট প্রস্তুতি, সর্বোচ্চ ২ মিনিট বক্তৃতা), Part 3 (প্রায় ৪–৫ মিনিট আলোচনা)।' },
    { en: 'Part 1: answer, give a reason, add a short example. Two or three sentences, not one word and not a speech.', bn: 'Part 1: উত্তর, কারণ, একটি ছোট উদাহরণ। দুই-তিন বাক্য: এক শব্দ নয়, বক্তৃতাও নয়।' },
    { en: 'Part 2: use the minute to note 4–5 key words, then follow the bullet points. Keep talking until the examiner stops you.', bn: 'Part 2: এক মিনিটে ৪–৫টি key word লিখে bullet point ধরে বলো। পরীক্ষক থামানো পর্যন্ত বলতে থাকো।' },
    { en: 'Part 3: give an opinion, explain why, compare past and present, or give a possible future. Longer, abstract answers score higher here.', bn: 'Part 3: মতামত দাও, কারণ বলো, অতীত ও বর্তমান তুলনা করো, বা সম্ভাব্য ভবিষ্যৎ বলো। এখানে দীর্ঘ ও বিমূর্ত উত্তর বেশি নম্বর পায়।' },
    { en: 'Fluency matters more than perfect grammar. If you make a slip, correct it once and move on. It is fine to ask "Could you repeat that, please?".', bn: 'নিখুঁত grammar-এর চেয়ে সাবলীলতা বেশি গুরুত্বপূর্ণ। ভুল হলে একবার শুধরে এগিয়ে যাও। "Could you repeat that, please?" বলা ঠিক আছে।' },
    { en: 'Do not memorise answers. Examiners are trained to spot rehearsed speech and it can lower your score.', bn: 'উত্তর মুখস্থ করো না। পরীক্ষক মুখস্থ কথা ধরতে প্রশিক্ষিত, এতে স্কোর কমতে পারে।' },
  ] },
  { id: 'spoken', icon: '💬', title: 'Everyday spoken English', titleBn: 'দৈনন্দিন Spoken English', tips: [
    { en: 'Speak every day, even alone: describe what you see, what you did, what you will do. Ten minutes a day beats two hours once a week.', bn: 'প্রতিদিন বলো, একা হলেও: যা দেখছ, যা করেছ, যা করবে তা বর্ণনা করো। সপ্তাহে একবার দুই ঘণ্টার চেয়ে প্রতিদিন দশ মিনিট ভালো।' },
    { en: 'Learn phrases, not single words: "Could you tell me how to get to…?" is more useful than "direction".', bn: 'আলাদা শব্দ নয়, বাক্যাংশ শেখো: "direction"-এর চেয়ে "Could you tell me how to get to…?" বেশি কাজের।' },
    { en: 'Do not translate word by word from Bangla. Think in short English sentences with a simple subject, verb and object.', bn: 'বাংলা থেকে শব্দে শব্দে অনুবাদ করো না। সহজ কর্তা, ক্রিয়া ও কর্মসহ ছোট ইংরেজি বাক্যে ভাবো।' },
    { en: 'Record yourself, listen back, and repeat the same answer once more. The second attempt is almost always better.', bn: 'নিজের কথা রেকর্ড করে শোনো এবং একই উত্তর আবার বলো। দ্বিতীয় চেষ্টা প্রায় সবসময়ই ভালো হয়।' },
  ] },
];

export const ERRORS: CommonError[] = [
  { topic: 'grammar', wrong: 'I am agree with you.', right: 'I agree with you.', whyBn: '"agree" নিজেই ক্রিয়া। বাংলার "আমি একমত আছি"-র মতো am/is/are যোগ করা যায় না।' },
  { topic: 'grammar', wrong: 'He don\'t like tea.', right: 'He doesn\'t like tea.', whyBn: 'He/she/it-এর সাথে does/doesn\'t বসে।' },
  { topic: 'grammar', wrong: 'I am student.', right: 'I am a student.', whyBn: 'বাংলায় article নেই, তাই ভুলে যাই। গোনা যায় এমন একবচন বিশেষ্যের আগে a/an বা the লাগে।' },
  { topic: 'grammar', wrong: 'I am knowing the answer.', right: 'I know the answer.', whyBn: 'know, like, want, have (অধিকার অর্থে)-এর মতো state verb সাধারণত -ing রূপে হয় না।' },
  { topic: 'grammar', wrong: 'I am living here since 2020.', right: 'I have lived here since 2020. / I have been living here since 2020.', whyBn: 'অতীত থেকে এখন পর্যন্ত চলা সময়ে present perfect লাগে। "since" ও "for"-এর সাথে present perfect।' },
  { topic: 'grammar', wrong: 'I have been here since two years.', right: 'I have been here for two years.', whyBn: 'সময়ের দৈর্ঘ্যে (two years) "for", শুরুর বিন্দুতে (2020) "since"।' },
  { topic: 'grammar', wrong: 'He said me that he was tired.', right: 'He told me that he was tired. / He said that he was tired.', whyBn: '"say"-এর পরে সরাসরি ব্যক্তি আসে না: say that…, tell someone that…।' },
  { topic: 'grammar', wrong: 'She is more taller than me.', right: 'She is taller than me.', whyBn: 'ছোট বিশেষণে -er, বড় বিশেষণে more। দুটো একসাথে নয়।' },
  { topic: 'grammar', wrong: 'If I will have time, I will come.', right: 'If I have time, I will come.', whyBn: 'If-এর অংশে ভবিষ্যৎ বোঝাতেও present simple বসে।' },
  { topic: 'words', wrong: 'We discussed about the problem.', right: 'We discussed the problem.', whyBn: '"discuss" নিজেই about-এর কাজ করে। একইভাবে: enter the room, reach Dhaka, marry her।' },
  { topic: 'words', wrong: 'peoples, informations, advices, furnitures, equipments', right: 'people, information, advice, furniture, equipment', whyBn: 'এগুলো uncountable (গোনা যায় না), তাই -s হয় না। "people" নিজেই বহুবচন।' },
  { topic: 'words', wrong: 'very much people', right: 'a lot of people / many people', whyBn: '"very much" গোনা যায় এমন বিশেষ্যের সাথে চলে না।' },
  { topic: 'words', wrong: 'Please open the light / close the fan.', right: 'Please turn on the light / turn off the fan.', whyBn: 'বাংলার "আলো খোলা/পাখা বন্ধ করা"-র শব্দে শব্দে অনুবাদ চলে না: turn on / switch on, turn off / switch off।' },
  { topic: 'words', wrong: 'He returned back home.', right: 'He returned home. / He came back home.', whyBn: '"return" মানেই back। দুটো একসাথে দরকার নেই।' },
  { topic: 'words', wrong: 'Today morning I went to school.', right: 'This morning I went to school.', whyBn: 'this morning / this evening / tonight; কিন্তু yesterday morning, tomorrow morning।' },
  { topic: 'words', wrong: 'my cousin brother', right: 'my cousin', whyBn: '"cousin" ছেলে-মেয়ে দুজনের জন্যই। আলাদা করে brother/sister লাগে না।' },
  { topic: 'words', wrong: 'He is a good boy, but a little bit coward.', right: '…but a bit of a coward / …but rather timid.', whyBn: 'coward বিশেষ্য, বিশেষণ নয়। বিশেষণ: cowardly বা timid।' },
  { topic: 'pron', wrong: '"school" read as "ishkool", "station" as "istation"', right: 'say "sk-" and "st-" together: school, station, spoken', whyBn: 'বাংলায় s-এর আগে স্বর যোগ করার অভ্যাস আছে। s আর k/t/p পরপর বলার অনুশীলন করো।' },
  { topic: 'pron', wrong: 'v and w both said as "ভ" or "ও" (very / wary)', right: 'v: upper teeth touch the lower lip. w: round lips, no teeth.', whyBn: 'very আর wary আলাদা। v-এ দাঁত ঠোঁট ছোঁয়, w-এ ঠোঁট গোল হয়।' },
  { topic: 'pron', wrong: '"fan" and "pan" sound the same; "ph" read as "ফ" with a puff', right: 'f: teeth on lip, air flows. p: lips together, small burst.', whyBn: 'ইংরেজি f বাংলার "ফ"-এর মতো নয়; দাঁত দিয়ে নিচের ঠোঁট ছুঁয়ে বাতাস ছাড়ো।' },
  { topic: 'pron', wrong: 'th said as "ত" or "দ" (think → "tink", this → "dis")', right: 'put the tongue tip lightly between the teeth', whyBn: 'জিভের ডগা দাঁতের মাঝে হালকা রেখে বাতাস ছাড়ো। think (ফাঁকা সুর) আর this (সুর সহ)।' },
  { topic: 'pron', wrong: 'every syllable equally strong ("pho-to-gra-phy")', right: 'stress one syllable: pho-TO-gra-phy', whyBn: 'ইংরেজিতে একটি অক্ষরে জোর পড়ে, বাকিগুলো ছোট ও দুর্বল। বাংলার মতো সমান জোর নয়।' },
];
