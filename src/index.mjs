// SPDX-License-Identifier: MIT
// Copyright 2026 جمال أيمن (Gamal Ayman)

// Mufradat (مفردات): a light Arabic stemmer. It reduces a word to the part that carries its meaning,
// so a search box can match الكتاب، كتاب، وبكتبها and كتب as one thing, and it stops before it eats
// the root. Light means: letters and affixes only, no dictionary, no root pattern, no guessing.

// Letters that are written differently and read as one for matching.
const FOLD = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه' };
const MARKS = /[\u064B-\u0652\u0670\u0653-\u0655\u0640]/g;
const LETTER = /[\u0621-\u063A\u0641-\u064A\u0671]/;

// A stem never gets shorter than this. It is what keeps الله from becoming له and بها from becoming ب.
export const MIN = 3;

// The article and the conjunctions that always carry it, longest first.
const ARTICLE = ['وال', 'بال', 'كال', 'فال', 'ال', 'لل'];
// A single و ف ب ك ل is a conjunction or a preposition far more often than a root letter, but it is
// also the first letter of كتاب، بيت، كبيرة and hundreds more. So it only comes off when what is
// left is still at least four letters, and at most twice.
const SINGLE = ['و', 'ف', 'ب', 'ك', 'ل'];
// Suffixes, longest first: pronouns, then the plural and feminine endings, then single letters.
const SUFFIXES = ['ها', 'هم', 'هن', 'كما', 'كم', 'نا', 'ات', 'ان', 'ون', 'ين', 'ية', 'ه', 'ي', 'ك'];

// Words that must come out unchanged: names and forms that only look like a prefix plus a stem.
// Written in the folded form, the way normalize() returns them.
export const keep = new Set([
  'الله', 'لله', 'اللهم', 'ابن', 'ابنه', 'ابنت', 'امرو', 'امراه', 'اسم', 'اثنان', 'اثنتان',
  'عمرو', 'الان', 'اوليك', 'هولاء', 'الذين', 'التي', 'الذي', 'اللاتي', 'اللايي', 'هذا', 'هذه', 'ذلك',
]);

/** normalize(word): the letters only, folded to one form, with no harakat and no tatweel. */
export const normalize = (word) => String(word ?? '').replace(MARKS, '').replace(/[أإآٱىئؤة]/g, (c) => FOLD[c]);

/** trace(word): the stem and the steps that produced it, which is what the tests check. */
export const trace = (word) => {
  const original = String(word ?? '');
  const normalized = normalize(original);
  const out = (stem, steps) => ({ word: original, normalized, stem, steps });
  let w = normalized;
  if (keep.has(w)) return out(w, ['kept']);
  // بالله، والله: the article is protected, so only the conjunction in front of it comes off.
  for (const p of SINGLE) if (w.startsWith(p) && keep.has(w.slice(1))) return out(w.slice(1), ['-' + p]);
  const steps = [];
  // The suffix first: it is what tells كتابها from a word that merely starts with ك.
  for (const sfx of SUFFIXES) {
    if (w.length - sfx.length >= MIN && w.endsWith(sfx)) { w = w.slice(0, -sfx.length); steps.push('-' + sfx); break; }
  }
  for (const p of ARTICLE) {
    if (w.length - p.length >= MIN && w.startsWith(p)) { w = w.slice(p.length); steps.push('-' + p); break; }
  }
  for (let n = 0; n < 2; n++) {
    const p = SINGLE.find((x) => w.length - x.length >= 4 && w.startsWith(x));
    if (!p) break;
    w = w.slice(p.length);
    steps.push('-' + p);
  }
  return out(w, steps.length ? steps : ['kept']);
};

/** stem(word): the stem alone. */
export const stem = (word) => trace(word).stem;

/** stemText(text): every Arabic word in a string stemmed, punctuation and spacing left alone. */
export const stemText = (text) => String(text ?? '').replace(/[\u0621-\u063A\u0641-\u064A\u0671\u064B-\u0652\u0670\u0640]+/g, (w) => stem(w));

/** tokens(text): the stemmed words of a string, for an index or a bag of words. */
export const tokens = (text) => (String(text ?? '').match(/[\u0621-\u063A\u0641-\u064A\u0671]+/g) || []).map(stem).filter((t) => LETTER.test(t));
