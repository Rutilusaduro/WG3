import { cap, wordCount } from './textutil.js';

export const PARAGRAPHS = [
  cap(
    'Ordinance Seven is a clearance, not a weapon. You are thirty-two, back in the river district with a badge that is not live yet and no one waiting under your name.',
    80,
  ),
  cap(
    'The women here are adults with their own doors. Mira keeps a cafe. Sable keeps a club. June keeps a gate. Liora keeps a lab. Rosa keeps a kitchen. None of them are yours tonight.',
    80,
  ),
  cap(
    'Places are how a stranger becomes a person. A refusal ends the ask. Hunger can wait. You learn a name before you learn a body.',
    80,
  ),
];

export const JOURNAL_DAY1 = cap('Day 1. The district is doors, and nobody here has said your name yet.', 40);

const introWords = wordCount(PARAGRAPHS.join(' ')) + wordCount(JOURNAL_DAY1);
if (introWords > 180) throw new Error(`intro words ${introWords}`);
