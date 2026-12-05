# Mufradat · مفردات

> Part of a set of small, dependency-free Arabic tools: **[أدوات عربية](https://gamal215.github.io/arabic-tools/)**.

**A light Arabic stemmer.** It strips the article, the conjunction, the preposition and the pronoun suffix from an Arabic word, so a search box can treat `الكتاب`, `كتاب`, `وبكتابها` and `كِتَابٌ` as one word. It stops before it eats the root.

Zero dependencies. Node 18 or newer. 16 tests.

```js
import { stem, tokens } from 'mufradat';

stem('الكتاب');      // 'كتاب'
stem('وبكتابها');    // 'كتاب'
stem('المدرسة');     // 'مدرس'
stem('كِتَابٌ');     // 'كتاب'

tokens('الكتاب في المكتبة');  // ['كتاب', 'في', 'مكتب']
```

---

## Why this exists

Arabic attaches things to a word: the article `ال`, the conjunctions `و` and `ف`, the prepositions `ب ك ل`, and a tail of pronouns and endings — `ها هم كم نا ات ون ين ية ة ي`. A search box that compares raw strings treats `كتاب`, `الكتاب`, `كتابها` and `وبكتابها` as four different words, which is why Arabic search results are poor even when the text is there.

Normalization (folding `أ إ آ` to `ا`, dropping harakat) fixes the spelling differences but not the affixes. Stemming fixes the affixes. This is the light version: letters and affixes only, no dictionary, no root pattern, no guessing — which also means it cannot go wrong quietly.

## What it does, in order

1. **Normalize.** Drop harakat and tatweel; fold `أ إ آ ٱ` to `ا`, `ى ئ` to `ي`, `ؤ` to `و`, `ة` to `ه`.
2. **Stop if the word is protected.** A short list of words that only look like a prefix plus a stem: `الله لله اللهم ابن اسم عمرو الآن هذا هذه ذلك الذين …` are returned unchanged, and a conjunction in front of one is removed alone (`بالله` → `الله`).
3. **Strip one suffix**, longest first: `ها هم هن كما كم نا ات ان ون ين ية ه ي ك`.
4. **Strip the article**, with the conjunction that carries it: `وال بال كال فال ال لل`.
5. **Strip a single `و ف ب ك ل`**, at most twice, and only when four letters are left.

## The words it refuses to cut

This is the part that matters, and it is what the tests check first:

| Word | Stem | Why |
| --- | --- | --- |
| `الله` | `الله` | protected; `ال` + `له` is not what it looks like |
| `بالله` | `الله` | only the conjunction comes off |
| `ابن` | `ابن` | protected |
| `عمرو` | `عمرو` | protected; the spare `و` is not a suffix |
| `كتاب` | `كتاب` | `ك` is not taken: three letters would be left |
| `كبيرة` | `كبير` | the `ة` goes, the `ك` stays |
| `بوابة` | `بواب` | the `ة` goes, the `ب` stays |
| `بيتها` | `بيت` | the `ها` goes, the `ب` stays |
| `وقت` | `وقت` | three letters, nothing taken |

## What it does not do

- **No broken plurals.** `كتاب` and `كتب` are different words to this stemmer, and so are `مدرسة` and `مدارس`. Mapping them needs a dictionary of Arabic plurals, which is a different and much larger job.
- **No root extraction.** `مستشف` is not a root; it is a stem. If you need `ك ت ب`, that is a rooter, not a light stemmer.
- **A three-letter word keeps its first letter.** `وكتب` stays `وكتب`, because `و` is a root letter in `وعد`, `وجه`, `وزن` and hundreds more, and with three letters there is nothing left to tell the two apart. If your corpus needs the conjunction stripped there, do it before stemming.
- **A final `ي` comes off.** `مستشفى` and `مستشفي` both become `مستشف`, and `قاضي` becomes `قاض`. That is deliberate and consistent, but it does mean a stem is not always a word you would write.
- **One suffix per word.** `كتاباتهما` loses `ها` only.
- **Not normalization alone, and not search.** For folding letters and matching, [ghirbal](https://github.com/gamal215/ghirbal) does that; this package is the affix step you put in front of it or behind it.

## API

| Function | What it does |
| --- | --- |
| `stem(word)` | The stem |
| `trace(word)` | `{ word, normalized, stem, steps }` — the steps show which affixes came off, which is how the tests are written |
| `stemText(text)` | Every Arabic word in a string stemmed, punctuation and spacing untouched |
| `tokens(text)` | The stems as a list, for an index or a bag of words |
| `normalize(word)` | The folded letters alone |
| `keep` | The protected words |
| `MIN` | The shortest a stem may become (3) |

## Install

There is no npm package. Use the file in `src/` straight from this repo:

```js
import { stem } from './mufradat/src/index.mjs';
```

## Test

```
node --test test/*.test.mjs
```

## From a CDN, without npm

jsDelivr serves this repo directly, so you can use it without cloning:

```js
import { stem } from 'https://cdn.jsdelivr.net/gh/gamal215/mufradat@main/src/index.mjs';
```

## License

MIT. Copyright (c) 2026 Gamal Ayman (جمال أيمن). See `LICENSE`.
