import { stageName } from './meta.js';

export const ANCHOR = { name: 'Nessa Quill', age: 34 };

const FLOORS = [1, 3, 5, 8, 11, 14];
const CAPS = [1, 6, 9, 12, 15, 16];

export function defaultTown() {
  return { anchor: { ...ANCHOR, stage: 1 }, crowd: 1 };
}

export function districtLevel(unlocked = []) {
  const has = (id) => unlocked.includes(id);
  let level = 0;
  if (has('district-leak') || has('rite-hum')) level = 1;
  if (has('district-seating')) level = Math.max(level, 2);
  if (has('district-broadcast') || has('rite-hum')) level = Math.max(level, 3);
  if (has('district-field')) level = Math.max(level, 4);
  if (has('district-ordinance') || has('rite-plenty')) level = 5;
  return level;
}

export function townFloor(level) {
  return FLOORS[level] || 1;
}

export function townCap(level) {
  return CAPS[level] || 1;
}

export function stepTown(town, level, day, { tick = true } = {}) {
  const base = town?.anchor ? town : defaultTown();
  let stage = Math.max(1, Number(base.anchor.stage) || 1);
  const floor = townFloor(level);
  const cap = townCap(level);
  if (stage < floor) stage = floor;
  if (tick && level > 0 && day % Math.max(2, 6 - level) === 0 && stage < cap) stage += 1;
  if (stage > 16) stage = 16;
  const crowd = Math.max(1, stage <= 2 ? 1 : stage - 1);
  return { anchor: { ...ANCHOR, stage }, crowd, faces: base.faces || {} };
}

const HEADLINES = [
  [
    'River Signal leads with the tram and a jacket that still buttons.',
    'The evening desk is a slim suit and a city that still fits its chairs.',
    'Nessa Quill reads a bake sale and a delay. The suit closes.',
  ],
  [
    'River Signal: cafeteria portions are up again, and nobody is calling it a holiday.',
    'A tailor on the tram says the week’s alterations are all letting out.',
    'The evening brief mentions rising weight among adult women and then moves on, too quickly.',
  ],
  [
    'Benches at the tram stop were replaced overnight. The new ones do not pretend.',
    'Second Shelf lost three chairs and gained two that can be sat in.',
    'River Signal mentions wider seating in the same breath as the obesity figures.',
  ],
  [
    'Nessa Quill reads the figures without a crop. The jacket does not close.',
    'Shops are posting new door widths. The story is no longer a trend piece.',
    'River Signal: adult women in the district are gaining faster than the chairs.',
  ],
  [
    'Helix calls it a persistence field. The radius is the district, which they do not say on air.',
    'The women on the tram take the whole shelter. River Signal films them without apologizing.',
    'Nessa Quill’s desk was rebuilt. She reads the field report from inside it.',
  ],
  [
    'The civic ordinance is posted on the doors: width, not willpower.',
    'Every adult woman in the background of the broadcast is vast. The city rebuilt itself around that.',
    'Turnstiles, booths, and the news desk are the same measurement now. Nessa Quill says the number and stays.',
  ],
];

export function crowdLine(stage) {
  if (stage <= 2) return 'The women on the tram still fit the morning the city printed.';
  if (stage <= 5) return 'Coats on the tram are buttoned late. The bakery line takes more room than it used to.';
  if (stage <= 8) return 'The women waiting for the tram fill the shelter. A chair at Second Shelf is a negotiation.';
  if (stage <= 12) return 'The district’s women are fat in public. Doors and booths have started to admit it.';
  return 'Every adult woman on the street is vast. The ordinance is no longer a rumor. The street was rebuilt around them.';
}

export function tramMemory(faces) {
  if (!faces) return '';
  const lines = [];
  if (faces.petra != null) lines.push('Petra Lang has taken your hand at this bar before. She does not relearn the offer.');
  if (faces.helen != null) lines.push('Helen Cho has seen you past the platform. She does not restart the introduction.');
  if (faces.marisol != null) lines.push('Marisol Peck clocks you and looks away, the way she did last time.');
  if (faces.ruth != null) lines.push('Ruth Adeyemi knows the distance you keep. She does not teach it again.');
  return lines.join(' ');
}

export function tramView(level, stage, faces) {
  const body = stage >= 14
    ? 'Petra Lang is 41 and the turnstile is a formality she no longer fits, ordinance or not. The coat is a drape. Her belly leads. Thighs meet the posts on both sides. She stops because the bar, even widened, meets her and stays. One hand braces the post. The other rests on the swell. The queue behind her is women of the same measure, waiting without pretending this is unusual.'
    : stage >= 8
      ? 'Petra Lang is 41 and fat enough that the morning bar has an opinion. The coat will not close. Her belly meets the steel before her hip finishes the turn. One boot is through. The other is still on the platform. Breath goes loud. She looks at the bar, then at the queue, then at you, and does not apologize.'
      : stage >= 4
        ? 'Petra Lang is 41 and the coat is losing an argument at the hip. She turns sideways for the bar. It holds, barely. A soft roll shows above the belt she stopped buckling on the platform. She gets through and tugs the coat once, annoyed at the tug.'
        : 'Petra Lang is 41 and the coat still buttons. She taps the card, turns through the bar, and is on the tram before the queue notices her. The district has not reached her yet.';
  const queue = stage >= 14
    ? 'Behind her, the queue has names. Helen Cho, 36, is pressed to Petra’s back, coat a drape, belly against belly because the bar will not take two widths. Marisol Peck, 44, fills the gap and still stops, one hand on the post, sweater gone above the swell. Ruth Adeyemi, 52, has sat on the rebuilt bench. Standing through another cycle is the thing she refused today. They are the same measure.'
    : stage >= 8
      ? 'The queue has names. Helen Cho, 36, is stuck one body behind Petra. Her coat will not close, and her belly meets Petra’s back. Marisol Peck, 44, already forced the bar once and stands on the far side, sweater rucked, breathing. Ruth Adeyemi, 52, waits with her coat open. “Don’t shove,” she says. “The bar learns, or it doesn’t.”'
      : stage >= 4
        ? 'Helen Cho, 36, turns sideways behind her. The work coat gaps at the hip and she pretends the turn is manners. Marisol Peck, 44, gets through and tugs a sweater down over a roll the belt no longer hides. Ruth Adeyemi, 52, sits, and the seat takes her thighs to the edge.'
        : 'Helen Cho, 36, still buttons a work coat and is already on the car. Marisol Peck, 44, taps through without turning. Ruth Adeyemi, 52, takes a seat, and the seat is enough.';
  const gate = level >= 5
    ? 'The bar was moved when the ordinance was posted. The new gap is honest. At this size it is still a negotiation, and the negotiation is public.'
    : stage >= 8
      ? 'The bar is the old width. It catches her and does not apologize. Nobody has posted the ordinance on this platform yet.'
      : 'The bar is the old width, and this morning it does not have to prove it.';
  const memory = tramMemory(faces);
  return [body, queue, gate, memory].filter(Boolean).join('\n\n');
}

export function tramFollow(level, stage) {
  if (stage >= 14) {
    return {
      who: 'ruth',
      label: 'Walk with Ruth as far as the bakery door.',
      reply: 'Ruth Adeyemi, 52, lets you walk behind her and no closer. The bakery door was widened with the ordinance, and it still meets her belly and both hips. She stops, one hand on the frame. “This is as far as the morning goes,” she says. “Don’t help unless I point.” Helen is still at the bar. Marisol has sat where Ruth sat.',
    };
  }
  if (stage >= 8) {
    return level >= 5
      ? {
          who: 'ruth',
          label: 'Walk with Ruth as far as the bakery door.',
          reply: 'Ruth Adeyemi, 52, lets you walk behind her. The bakery door is the new width. She passes, coat open, one hand on the frame out of habit, and the bell rings. “Don’t make it a rescue,” she says. “The door did its job.” Helen is still at the bar. Marisol watches from the step.',
        }
      : {
          who: 'ruth',
          label: 'Walk with Ruth as far as the bakery door.',
          reply: 'Ruth Adeyemi, 52, says you can walk behind her. The bakery door is the old width. Her open coat and her belly meet the frame together, and she sticks the way Petra stuck at the bar. “Don’t shove,” she says, to the door. “And don’t you lift.” She backs out. The bell never rings. Helen is still on the platform. Marisol watches from the tram step.',
        };
  }
  if (stage >= 4) {
    return {
      who: 'ruth',
      label: 'Walk with Ruth as far as the bakery.',
      reply: 'Ruth Adeyemi, 52, lets you come as far as the door and no farther. She turns sideways. The frame takes the coat and the new width of her thighs, and then she is in, already at the counter. “That’s the whole acquaintance,” she says. Helen and Marisol are on the tram without you.',
    };
  }
  return {
    who: 'helen',
    label: 'Follow Helen onto the car.',
    reply: 'Helen Cho, 36, is already seated, work coat buttoned, a lap that does not yet argue with the seat. She sees you and gives you nothing to continue. Marisol Peck is standing. Ruth Adeyemi has the window. The car is still the old car.',
  };
}

export function tramCompanions(level, stage) {
  const wide = level >= 5;
  const helen = stage >= 14
    ? {
        who: 'helen',
        label: 'Walk Helen as far as the office door.',
        reply: 'The bar gives, eventually. Helen Cho, 36, lets you walk behind her to a plain office two streets up and no farther. The door was widened and it still meets her belly and the open coat. She stops with one hand on the frame. “I have a shift. Don’t help unless I point. And don’t come inside.”',
      }
    : stage >= 8
      ? wide
        ? {
            who: 'helen',
            label: 'Walk Helen as far as the office door.',
            reply: 'The bar gives. Helen Cho, 36, walks to the office with you behind her. The door is the new width. She passes, coat open, and turns on the threshold. “Don’t come to my work. The door did its job.”',
          }
        : {
            who: 'helen',
            label: 'Walk Helen as far as the office door.',
            reply: 'The bar gives. Helen Cho, 36, walks two streets to a plain office, and the old door catches the open coat and her belly the way the bar did. She sticks. “Don’t lift. I have a shift. The door can have one minute. You can’t.” She backs out and tries sideways, furious and quiet, until the frame allows her.',
          }
      : stage >= 4
        ? {
            who: 'helen',
            label: 'Walk Helen as far as the office door.',
            reply: 'Helen Cho, 36, lets you come as far as a plain office door. She turns sideways. The frame takes the gapped work coat and the new width of her, and then she is in. “That’s the building. This is where you stop.”',
          }
        : {
            who: 'marisol',
            label: 'Stand with Marisol.',
            reply: 'Marisol Peck, 44, is standing in the aisle, coat still closed, a hand on the pole and nothing to confess. She sees you looking and looks at the window instead. There is no story in her yet. The seat would still take her.',
          };
  const marisol = stage >= 14
    ? {
        who: 'marisol',
        label: 'Follow Marisol onto the car.',
        reply: 'Marisol Peck, 44, is already through the bar and filling the aisle. The pole disappears into her hand and the side of her belly. The widened door let her on. The aisle did not grow. People go around her. “Don’t offer a seat,” she says. “I tried the seat. The seat lost.”',
      }
    : stage >= 8
      ? {
          who: 'marisol',
          label: 'Follow Marisol onto the car.',
          reply: 'Marisol Peck, 44, is on the far side of the bar, sweater rucked above the swell. She boards. The seat will not take her hips. She stands at the pole, one hand high, breath still loud from the bar. “Don’t offer. I tried. I’m standing.”',
        }
      : stage >= 4
        ? {
            who: 'marisol',
            label: 'Follow Marisol onto the car.',
            reply: 'Marisol Peck, 44, tugs the sweater down and sits. The seat takes her thighs to the edge and complains. She stays anyway. “Don’t narrate the hip. The hip knows.” Helen and Ruth are still on the platform.',
          }
        : null;
  return [helen, marisol].filter(Boolean);
}

export function broadcastView(level, stage, faces) {
  const fit = stage >= 14
    ? 'Nessa Quill is 34 and immobile in the only way a live desk allows. The structural drape shines over a belly that has become the set. The chair is a platform. Breasts rest on the upper swell. She does not stand for the sign-off. An aide holds the copy where her arms can reach it.'
    : stage >= 10
      ? 'Nessa Quill is 34 and the commissioned wrap is already losing. Her belly rests on the desk and spills past the arms of a chair that was rebuilt once. Thighs spread until the lower frame disappears. Standing for the toss to weather is a production she has started skipping. She is fat because the city is, and she reads that sentence without flinching.'
      : stage >= 7
        ? 'Nessa Quill is 34 and the evening jacket is open because closed is a lie. Her belly meets the desk. The blouse pulls across her breasts and a gap shows when she turns to the graphic. She is fat, and the copy in front of her is about other women becoming so. She does not suck in.'
        : stage >= 4
          ? 'Nessa Quill is 34 and the jacket will not quite meet. A soft thumb of stomach shows when she reaches for the graphic. The chair has a new creak. She keeps reading. She does not mention the button.'
          : 'Nessa Quill is 34 and the evening suit is cut for the woman who got the job. The jacket buttons. The desk hides nothing because there is nothing yet to hide. She reads a tram delay and looks past the camera as if the district were still the size it was printed.';
  const room = level >= 5
    ? 'The studio door is the ordinance width. She comes through without a scrape. The camera has already pulled back to the distance that fits her, and the distance that fits the women in the street shot behind her.'
    : stage >= 8
      ? 'The old studio door catches her on the way in. One hip is through. The belly is still deciding. A grip looks at the frame, then at her, and does not say the frame is the only problem. The ordinance has not been posted yet.'
      : 'The studio is still the old width. The door, the chair, and the crop are the city’s old measurements. They have not been asked to change.';
  const known = faces?.nessa != null
    ? 'She has seen you stay for a sign-off. The camera does not get an introduction.'
    : '';
  return [fit, room, `${anchorLine(stage)} ${crowdLine(stage <= 2 ? 1 : stage - 1)}`, known].filter(Boolean).join('\n\n');
}

export function anchorLine(stage) {
  const name = ANCHOR.name;
  const label = stageName(stage).toLowerCase();
  if (stage <= 2) return `${name}, ${ANCHOR.age}, reads the evening news in a suit that still closes.`;
  if (stage <= 5) return `${name} is ${label} on the evening desk. The jacket argues, and she keeps reading.`;
  if (stage <= 8) return `${name} is ${label}. River Signal stopped cropping her. The suit will not close.`;
  if (stage <= 12) return `${name} is ${label} at a desk that was rebuilt twice. She reads the figures as weather.`;
  return `${name} is ${label}. The broadcast is her, the chair, and a city that finally measured itself.`;
}

export function tickerFor(level, day, town) {
  const lines = HEADLINES[level] || HEADLINES[0];
  const headline = lines[(Math.max(1, day) - 1) % lines.length];
  const stage = town?.anchor?.stage || townFloor(level);
  return `${headline} ${anchorLine(stage)} ${crowdLine(town?.crowd || 1)}`;
}

export const ACCOMMODATIONS = [
  { level: 1, id: 'portions', text: 'Cafeterias post the new portions. The cards do not apologize.' },
  { level: 2, id: 'seating', text: 'Tram benches and café chairs are cut for the bodies that are actually here.' },
  { level: 3, id: 'desk', text: 'The River Signal desk is wider. The camera pulled back and stayed there.' },
  { level: 4, id: 'field', text: 'Shop windows carry a small notice: the field is on. Weight is staying.' },
  { level: 5, id: 'ordinance', text: 'Door widths are law. Turnstiles, booths, and counters match the ordinance.' },
];

export function accommodationsFor(level) {
  return ACCOMMODATIONS.filter((row) => row.level <= level);
}

export const TOWN_EVENTS = {
  'district-leak': {
    title: 'The portions',
    prose:
      'The cafeteria card at the tram changes between one train and the next. The new number is larger, and the woman ahead of you, thirty and tired from a shift, takes it without performing surprise. River Signal runs the figure under Nessa Quill’s face. She is still slim. The jacket still closes. She says “adult women” like a category that has not reached the desk yet. It will.',
  },
  'district-seating': {
    title: 'The new benches',
    prose:
      'The tram stop’s old benches are gone. The new ones are honest. Two women who were strangers this morning sit without negotiating a hip, and both of them are softer than the poster behind them. A carpenter chalks a door at Second Shelf and mutters that the frame was a lie. Nessa Quill films the chalk, not the smile.',
  },
  'district-broadcast': {
    title: 'No crop',
    prose:
      'Nessa Quill turns, and the jacket does not come with her. A button has already given up at the desk. She looks at it, looks at the camera, and reads the obesity brief without sucking in. The control room does not cut. For the first time the evening news is a fat woman telling the district what it has been pretending not to measure.',
  },
  'district-field': {
    title: 'The field',
    prose:
      'Helix calls it a persistence field and prints a radius that is, if you know the map, the whole river district. Nobody aims it. The baker’s scale and the anchor’s tailor agree by the end of the week. Women who never enrolled still keep what they eat. Nessa Quill says the word field once, then says the number, then lets the desk show.',
  },
  'district-ordinance': {
    title: 'The widths',
    prose:
      'The ordinance is a width, posted on doors. Turnstiles are rebuilt. Booths lose their arms. The news desk is a platform with a chair that was commissioned, not inherited. Every adult woman in the street shot is fat, and the shot is no longer a warning. Nessa Quill is vast in the frame she used to be cropped out of. She reads the last figure and stays where she is.',
  },
  'rite-hum': {
    title: 'A sweetness',
    prose:
      'The district smells like bread at the wrong hour. River Signal calls it weather. Nessa Quill’s jacket misses a button on the sign-off, and she laughs once, surprised, then finishes the sentence. Bakeries sell out of the size they used to throw away. The hum is not a spell with a target. It is a room the whole town is standing in.',
  },
  'rite-plenty': {
    title: 'Plenty',
    prose:
      'The rite does not pick a woman. It picks the district. Plates are stubborn. Doors are ashamed of their old width. Nessa Quill reads the evening from a body the suit cannot argue with, and behind her the tram shelter is full of women the city finally has furniture for. Plenty is not a secret. It is the new ordinary.',
  },
};

export const RITES = [
  { id: 'rite-spark', name: 'Hearth spark', branch: 'magic', cost: 40, requires: [], scope: 'person', blurb: 'A cup stays hot. She decides whether that is allowed to become a meal.' },
  { id: 'rite-portion', name: 'Second portion', branch: 'magic', cost: 90, requires: ['rite-spark'], scope: 'person', blurb: 'The plate finishes and then refuses to be finished. She can say no.' },
  { id: 'rite-mend', name: 'Kind seam', branch: 'magic', cost: 80, requires: ['rite-spark'], scope: 'person', blurb: 'A straining seam holds one stage longer. A burst is still a purchase.' },
  { id: 'rite-threshold', name: 'Kind threshold', branch: 'magic', cost: 130, requires: ['rite-mend'], scope: 'person', blurb: 'Tonight the apartment door lets her through. Tomorrow it remembers her size.' },
  { id: 'rite-mirror', name: 'True mirror', branch: 'magic', cost: 150, requires: ['rite-portion'], scope: 'person', blurb: 'She sees the size she is, not the size she is arguing for. No one is fed.' },
  { id: 'rite-table', name: 'Table blessing', branch: 'magic', cost: 170, requires: ['rite-portion'], scope: 'table', blurb: 'The long table, if you sit it tonight, comes back heavier.' },
  { id: 'rite-hum', name: 'District hum', branch: 'magic', cost: 240, requires: ['rite-mirror', 'rite-threshold'], scope: 'town', blurb: 'The rite leaves the apartment. Bread, news, and strangers keep the warmth.' },
  { id: 'rite-plenty', name: 'Ordinance of plenty', branch: 'magic', cost: 360, requires: ['rite-hum', 'district-leak'], scope: 'town', blurb: 'Low magic and the civic field agree. The district stops treating plenty as a private habit.' },
];

export const RITE_MAP = Object.fromEntries(RITES.map((rite) => [rite.id, rite]));

export const RITE_LINES = {
  'rite-spark': {
    default: '{name} lets the cup stay hot and drinks it. The evening is a little heavier, and she noticed.',
    pride: '{name} holds the cup up so you can see the steam and her. “Again. I like a trick that feeds me.”',
    defiance: '{name} covers the cup. “Ask. A charm is not a yes.”',
    embarrassed: '{name} drinks with her eyes down. “It stayed hot. Don’t narrate the trick.”',
  },
  'rite-portion': {
    default: 'The plate is done and then it is not. {name} looks at you, then takes the second serving like a decision.',
    pride: '{name} laughs and pulls the plate back. “Good. I was going to ask. You saved me the sentence.”',
    defiance: '{name} puts her hand on the plate. “No. Ask in words. I don’t eat a spell.”',
    embarrassed: '{name} eats the second serving and will not look at the empty that came back. “Don’t count it.”',
  },
  'rite-mend': {
    default: 'You put a palm on the seam. {name} feels it hold. “One more day,” she says. “Then you buy the next size.”',
    pride: '{name} watches the seam settle and smiles. “Useful. Don’t pretend it made me smaller.”',
    defiance: '{name} steps back from your hand. “I didn’t ask you to mend me. The cloth can wait.”',
    embarrassed: '{name} lets you, then covers the place. “It held. Don’t make it a story.”',
  },
  'rite-threshold': {
    default: 'The apartment door forgets to catch {name} tonight. She feels the lack of a scrape and does not thank the frame.',
    pride: '{name} walks through and turns, pleased. “Again tomorrow if it forgets. I won’t diet for a door.”',
    defiance: '{name} stops in the doorway on purpose. “I can take a door. Don’t charm my way through it.”',
    embarrassed: '{name} slips through and exhales. “Don’t clap. It was a door.”',
  },
  'rite-mirror': {
    default: '{name} sees the size she is. The mirror does not argue, and neither do you. Nobody is fed.',
    pride: '{name} meets her own eyes and stays. “There. That’s the record. Don’t soften it.”',
    defiance: '{name} looks, then looks at you. “I already knew. A mirror is not a management plan.”',
    embarrassed: '{name} lasts three seconds and then laughs once, shaky. “Okay. I saw it. Don’t narrate the seeing.”',
  },
};
