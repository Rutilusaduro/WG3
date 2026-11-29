import { copy } from './copy.js';
import { DATE_LOCKS_16, DATE_META } from './dates.js';
import { REACTION_RULES } from '../game/constants.js';
import { STAGE_COUNT } from './meta.js';

const BRIDGE_AT = [7, 10, 12, 13];

function insertBridges(def) {
  if (def.stages.length === 16) return;
  const old = def.stages.slice();
  const bridges = copy.BRIDGES[def.id];
  def.stages = [
    ...old.slice(0, 7),
    bridges[0],
    old[7],
    old[8],
    bridges[1],
    old[9],
    bridges[2],
    bridges[3],
    old[10],
    old[11],
  ];
}

export function wireAll(women) {
  for (const def of women) {
    def.courtScenes = copy.COURT[def.id];
    def.reactionRules = REACTION_RULES[def.id];
    def.reactionLines = copy.REACTION_LINES[def.id];
    def.commentary = copy.COMMENTARY[def.id];
    def.lookReplies = copy.LOOK_REPLIES[def.id];
    def.stuck = copy.STUCK[def.id];
    def.onHer = copy.ON_HER[def.id];
    def.household = copy.HOUSE[def.id];
    if (def.id === 'june') def.weather = copy.JUNE_WEATHER;
    for (const date of def.dates) {
      const meta = DATE_META[def.id]?.[date.id];
      if (meta) Object.assign(date, meta);
    }
  }
  if (STAGE_COUNT === 16) applySixteen(women);
}

function applySixteen(women) {
  for (const def of women) {
    insertBridges(def);
    for (let index = 0; index < def.stages.length; index += 1) {
      const pack = copy.STAGE_LINES[def.id][index];
      def.stages[index].reactions = pack.reactions;
      def.stages[index].commentary = pack.commentary;
    }
    if (def.id === 'june') {
      def.activity = (stage) => (stage <= 4 ? 0.55 : stage <= 6 ? 0.8 : stage <= 9 ? 1 : stage <= 11 ? 1.25 : 1.5);
    }
    for (const date of def.dates) {
      const lock = DATE_LOCKS_16[`${def.id}:${date.id}`];
      if (lock) date.locked = lock;
    }
  }
}

export function bridgeIndexes() {
  return BRIDGE_AT.slice();
}
