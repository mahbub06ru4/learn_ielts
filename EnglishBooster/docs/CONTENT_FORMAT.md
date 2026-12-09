# Content format (assets/content/*.txt)

Plain text, one fact per line. `#` starts a comment. Parsers throw `FormatException` with the line number,
and `test/content_test.dart` parses every file, so a typo fails the tests.

Separators: `|` between fields, `;` inside a list, `||` between a rule and its example.

| File | Format |
| --- | --- |
| `vocab.txt` | `word\|pos\|level\|topic\|meaning\|bangla\|example\|syn;syn` (word + pos must be unique) |
| `grammar.txt` | `@unit id\|Title\|Level`, `t:` intro, `r: rule \|\| example`, `x: prompt\|a;b;c;d\|idx\|explanation`, `f: wrong\|right\|why`, `o: sentence` (word order); >= 6 questions per unit |
| `phrases.txt` | `@sit id\|Title\|icon\|Level`, `p: english\|bangla\|tip` (>= 5 per situation) |
| `dialogues.txt` | `@dlg id\|Title\|Topic\|Level`, `A: line`, `Y?: right reply \| wrong ; wrong` |
| `pronunciation.txt` | `@pairs`, `@stress word\|syl-la-bles\|idx\|note`, `@tips title\|body\|words` |
| `ielts_speaking.txt` | `@p1 Topic` + `q:`, `@p2 id\|cat\|title` + `c:/s:/a:/f:`, `@p3 Topic` + `q: text\|hint`, `@bank` |
| `reading.txt` | `@passage id\|Title\|Level\|min\|topic`, `p:` paragraphs, `q: tfng\|ynng\|mcq\|head\|fill ...` |
| `listening.txt` | `@listen id\|Title\|Level\|part\|scene`, speaker lines `A:`/`B:`/`M:`, `q:` |
| `writing.txt` | `@task1 id\|bar/line/pie/table\|Title` + `prompt/unit/cats/series/key/model`, `@task2 id\|type\|Title` + `q/o/m`, `@links cat\|w;w`, `@upgrade basic\|better\|why` |

Question answers are written first (index 0) and shuffled deterministically at load time.
Never rename a `Skill` key: progress is stored under those names.
