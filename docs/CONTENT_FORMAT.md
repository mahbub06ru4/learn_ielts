# Content format (`apps/ielts/content/*.txt`)

Plain text, one fact per line, `#` comments. Parsers (`src/content/parse.ts`) throw with the line number and `npm test` parses every file, so a typo fails the build.
Separators: `|` between fields, `;` inside a list, `||` between a rule and its example. In questions the right answer is written first and the order is shuffled deterministically at load.

| File | Format |
|---|---|
| `vocab.txt` | `word\|pos\|level\|topic\|meaning\|bangla\|example\|syn;syn` (word + pos unique) |
| `grammar.txt` | `@unit id\|Title\|Level`, `t:` intro, `r: rule \|\| example`, `x: prompt\|a;b;c;d\|idx\|why`, `f: wrong\|right\|why`, `o: sentence` (word order); ≥6 questions per unit |
| `phrases.txt` | `@sit id\|Title\|icon\|Level`, `p: english\|bangla\|tip` (≥5 per situation) |
| `dialogues.txt` | `@dlg id\|Title\|Topic\|Level`, `A: line`, `Y?: right reply \| wrong ; wrong` |
| `pronunciation.txt` | `@pairs`, `@stress word\|syl-la-bles\|idx\|note`, `@tips title\|body\|words` |
| `ielts_speaking.txt` | `@p1 Topic`+`q:`, `@p2 id\|cat\|title`+`c:/s:/a:/f:`, `@p3 Topic`+`q: text\|hint`, `@bank` |
| `reading.txt` | `@passage id\|Title\|Level\|min\|topic`, `p:` paragraphs, `q: tfng\|ynng\|mcq\|head\|fill …` |
| `listening.txt` | `@listen id\|Title\|Level\|part\|scene`, speaker lines `A:`/`B:`, `q:` |
| `writing.txt` | `@task1 id\|bar/line/pie/table\|Title`+`prompt/unit/cats/series/key/model`, `@task2 id\|type\|Title`+`q/o/m`, `@links cat\|w;w`, `@upgrade basic\|better\|why` |

## Add content
Add lines, run `npm test`. New lessons appear automatically in lists, the Teacher Mode, worksheets, assignment builder and study plans (all read `src/content/catalog.ts`). Progress keys are `module:id`: never rename an id once learners may have progress.
