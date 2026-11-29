import { cap, oneSentence } from './textutil.js';

function promo(key, title) {
  return cap(
    `The ${key} notice names you ${title}. You say "This is the work now," and the pay changes while your hands stay the same hands.`,
    70,
  );
}

export const PROMOTIONS = {
  'civilian-1': promo('civilian-1', 'clerk'),
  'civilian-2': promo('civilian-2', 'coordinator'),
  'civilian-3': promo('civilian-3', 'district lead'),
  'helix-2': promo('helix-2', 'field officer'),
  'helix-3': promo('helix-3', 'ordinance handler'),
};

function workplace(id, place) {
  return {
    prose: cap(
      `The ${id} shift at ${place} is ordinary work beside a woman who already said yes. She says "Clock in," and keeps her waist out of the doorway.`,
      60,
    ),
    choices: [
      { label: 'Work the close beside her.', effects: {}, reply: cap(`She says "That was a real shift," and the ${place} lights stay on.`, 40) },
      { label: 'Keep it ordinary.', effects: {}, reply: cap(`She says "Good. No fuss," and the ${id} hour ends clean.`, 40) },
    ],
  };
}

export const WORKPLACES = {
  'shelf-shift': workplace('shelf-shift', 'Second Shelf'),
  'cazuela-shift': workplace('cazuela-shift', 'Cazuela'),
  'preserve-shift': workplace('preserve-shift', 'the river gate'),
  'orbit-shift': workplace('orbit-shift', 'Low Orbit'),
  'helix-shift': workplace('helix-shift', 'the Helix atrium'),
};

export const JUNE_WEATHER = oneSentence(
  cap('June texts that the ridge is shut and she is on the gate in the rain.', 20),
);
