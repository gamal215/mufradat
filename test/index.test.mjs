// SPDX-License-Identifier: MIT
// Copyright 2026 جمال أيمن (Gamal Ayman)

import test from 'node:test';
import assert from 'node:assert/strict';
import { stem, stemText, tokens, normalize, trace, keep, MIN } from '../src/index.mjs';

// These come first on purpose: a light stemmer is judged by what it refuses to cut.
test('words that must not be stripped', () => {
  assert.equal(stem('الله'), 'الله');
  assert.equal(stem('بالله'), 'الله');
  assert.equal(stem('والله'), 'الله');
  assert.equal(stem('اللهم'), 'اللهم');
  assert.equal(stem('ابن'), 'ابن');
  assert.equal(stem('عمرو'), 'عمرو');
  assert.equal(stem('اسم'), 'اسم');
  assert.equal(stem('الآن'), 'الان');
});

test('a stem is never shorter than three letters', () => {
  for (const w of ['بها', 'له', 'هو', 'هي', 'يد', 'دم', 'أب', 'أخ', 'فم', 'اب', 'كم', 'نا']) {
    assert.ok(stem(w).length >= Math.min(MIN, normalize(w).length), w + ' -> ' + stem(w));
  }
});

test('the article comes off a real word', () => {
  assert.equal(stem('الكتاب'), 'كتاب');
  assert.equal(stem('المدرسة'), 'مدرس');
  assert.equal(stem('الرحمن'), 'رحمن');
  assert.equal(stem('السلام'), 'سلام');
});

test('conjunctions and prepositions come off with the article', () => {
  assert.equal(stem('والكتاب'), 'كتاب');
  assert.equal(stem('بالكتاب'), 'كتاب');
  assert.equal(stem('كالكتاب'), 'كتاب');
  assert.equal(stem('فالكتاب'), 'كتاب');
  assert.equal(stem('للطلاب'), 'طلاب');
  assert.equal(stem('بالمدرسة'), 'مدرس');
});

test('a single letter prefix comes off when four letters are left', () => {
  assert.equal(stem('لكتاب'), 'كتاب');
  assert.equal(stem('بكتاب'), 'كتاب');
  assert.equal(stem('ومكتب'), 'مكتب');
});

test('a three letter word keeps its first letter', () => {
  // و ف ب ك ل are root letters as often as they are prefixes, and with three letters there is nothing
  // left to tell them apart. This is the known cost of not having a dictionary.
  assert.equal(stem('وكتب'), 'وكتب');
  assert.equal(stem('فكتب'), 'فكتب');
  assert.equal(stem('بيت'), 'بيت');
});

test('pronoun and plural suffixes come off', () => {
  assert.equal(stem('كتابها'), 'كتاب');
  assert.equal(stem('كتابهم'), 'كتاب');
  assert.equal(stem('كتابكم'), 'كتاب');
  assert.equal(stem('كتبنا'), 'كتب');
  assert.equal(stem('معلمون'), 'معلم');
  assert.equal(stem('معلمين'), 'معلم');
  assert.equal(stem('معلمات'), 'معلم');
  assert.equal(stem('عربية'), 'عربي');
});

test('a conjunction, a preposition and a suffix come off together', () => {
  assert.equal(stem('وبكتابها'), 'كتاب');
  assert.equal(stem('وكتابها'), 'كتاب');
  assert.equal(stem('والطلاب'), 'طلاب');
});

test('a single letter prefix is not taken when it would cut a real word', () => {
  assert.equal(stem('كتاب'), 'كتاب');
  assert.equal(stem('كبيرة'), 'كبير');
  assert.equal(stem('بوابة'), 'بواب');
  assert.equal(stem('وقت'), 'وقت');
  assert.equal(stem('بيتها'), 'بيت');
});

test('letters are folded, harakat and tatweel dropped', () => {
  assert.equal(normalize('إِنَّمَا'), 'انما');
  assert.equal(normalize('كتـــاب'), 'كتاب');
  assert.equal(stem('مستشفى'), stem('مستشفي'));
  assert.equal(stem('مدرسة'), stem('مدرسه'));
  assert.equal(stem('أحمد'), stem('احمد'));
});

test('the same word written four ways gives one stem', () => {
  const forms = ['كتاب', 'الكتاب', 'وبكتابها', 'كِتَابٌ'];
  const stems = new Set(forms.map(stem));
  assert.deepEqual([...stems], ['كتاب']);
});

test('the steps are reported', () => {
  assert.deepEqual(trace('وبكتابها').steps, ['-ها', '-و', '-ب']);
  assert.equal(trace('وبكتابها').stem, 'كتاب');
  assert.deepEqual(trace('الله').steps, ['kept']);
});

test('stemText leaves punctuation and spacing alone', () => {
  assert.equal(stemText('الكتابُ في المكتبة، والطلابُ هنا.'), 'كتاب في مكتب، طلاب هنا.');
});

test('tokens gives the stems as a list', () => {
  assert.deepEqual(tokens('الكتاب في المكتبة'), ['كتاب', 'في', 'مكتب']);
});

test('empty and non-Arabic input do not throw', () => {
  assert.equal(stem(''), '');
  assert.equal(stem(undefined), '');
  assert.equal(stemText('hello 123'), 'hello 123');
  assert.deepEqual(tokens(''), []);
});

test('the keep list is real words, all unchanged', () => {
  for (const w of keep) assert.equal(stem(w), w, w);
});
