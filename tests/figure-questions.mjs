import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { isScorable } from '../dist/core.mjs';
import { readableFormula } from '../dist/readable-formulas.mjs';

// Use the published bank. Reviewed formulas are typeset as text and don't
// exercise image loading, the image viewer or consent to send a picture.
const bank = JSON.parse(await readFile('_site/data/bank.json', 'utf8'));
function hasImage(html) {
  for (const [, version, id] of html.matchAll(/\/api\/question-figure\/([a-f0-9]{16})\/([a-f0-9]{24})/g)) {
    if (!readableFormula(id, version)) return true;
  }
  return false;
}

export const imageQuestions = bank.questions.filter(q => isScorable(q) &&
  (hasImage(q.stem) || q.options.some(option => hasImage(option.text))));

export function optionImageQuestion() {
  const question = imageQuestions.find(q => !q.stem.includes('<img') &&
    q.options[0].text.includes('data-kind="formula"') && hasImage(q.options[0].text));
  assert.ok(question, 'Expected a scorable question with an image in its first option and a text-only stem');
  return question;
}
