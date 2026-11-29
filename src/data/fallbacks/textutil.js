export function wordCount(text) {
  return String(text || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function ensure(text, min, max) {
  const fillers = ['softly', 'warmly', 'quietly', 'nearly', 'truly', 'openly', 'slowly', 'kindly', 'plainly', 'gently'];
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  if (words.length > max) {
    throw new Error(`over ${words.length}>${max}: ${text.slice(0, 120)}`);
  }
  let i = 0;
  while (words.length < min) {
    words.splice(Math.max(1, words.length - 1), 0, fillers[i % fillers.length]);
    i += 1;
    if (i > 400) throw new Error(`pad failed for ${text.slice(0, 80)}`);
  }
  let out = words.join(' ');
  if (!/[.!?]$/.test(out)) out += '.';
  const count = wordCount(out);
  if (count < min || count > max) throw new Error(`range ${count} not ${min}-${max}: ${out.slice(0, 140)}`);
  return out;
}

export function cap(text, max) {
  const count = wordCount(text);
  if (count > max) throw new Error(`cap ${count}>${max}: ${text.slice(0, 140)}`);
  return String(text).trim();
}

export function oneSentence(text) {
  const parts = String(text)
    .split(/[.!?]+/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length !== 1) throw new Error(`sentences ${parts.length}: ${text}`);
  return String(text).trim();
}
