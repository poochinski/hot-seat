// Loose answer matching for typed answers (Team Huddle).
// "The Beatles" = "beatles", "Sgt. Pepper's" = "sgt peppers", "nails" = "nail",
// and one typo is forgiven on longer answers.

const FILLER = new Set(['the', 'a', 'an', 'and', 'of', 'um', 'uh', 'umm']);

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function singular(word) {
  if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
  if (word.length > 3 && word.endsWith('es') && /(ches|shes|xes|sses)$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

// A compact key: no filler words, singular words, no spaces.
function keyOf(text) {
  return normalize(text)
    .split(' ')
    .filter((w) => w && !FILLER.has(w))
    .map(singular)
    .join('');
}

function lev(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

function tolerance(len) {
  if (len >= 12) return 2;
  if (len >= 5) return 1;
  return 0;
}

function matchesOne(inputKey, candidate) {
  const k = keyOf(candidate);
  if (!k || !inputKey) return false;
  if (k === inputKey) return true;
  return lev(inputKey, k) <= tolerance(k.length);
}

// answers: [{ a: 'Abbey Road', alias: ['abbey'] }]  -> index of the answer, or -1
function findAnswer(answers, input) {
  const inputKey = keyOf(input);
  if (!inputKey) return -1;
  for (let i = 0; i < answers.length; i++) {
    const cands = [answers[i].a, ...(answers[i].alias || [])];
    if (cands.some((c) => matchesOne(inputKey, c))) return i;
  }
  return -1;
}

module.exports = { normalize, keyOf, lev, findAnswer };
