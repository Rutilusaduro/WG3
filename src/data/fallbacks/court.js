import { cap, oneSentence } from './textutil.js';

const IDS = ['mira', 'sable', 'june', 'liora', 'rosa'];
const NAMES = { mira: 'Mira', sable: 'Sable', june: 'June', liora: 'Liora', rosa: 'Rosa' };

function node(prose, choices) {
  return { prose, choices };
}

function reply(id, beat, tag) {
  return cap(`${NAMES[id]} says "That is my ${beat} ${tag}," and rests a hand near her waist.`, 40);
}

function setup(id, beat, max = 80) {
  return cap(
    `${NAMES[id]} holds the ${beat} moment. She says "This ${beat} is mine to answer." Her waist stays quiet under the dress.`,
    max,
  );
}

function scene(id, beat, choices, extra = {}) {
  const max = extra.max || 80;
  const built = {
    start: 'a',
    nodes: {
      a: node(setup(id, beat, max), choices),
      ...(extra.nodes || {}),
    },
  };
  if (extra.final) built.final = extra.final;
  return built;
}

function meetingChoices(id) {
  if (id === 'mira') {
    return [
      { label: 'Stay for the leftover tart.', effects: { phase: 'met', weight: 4, affection: 1 }, reply: reply(id, 'meeting', 'tart') },
      { label: 'Ask her name and mean it.', effects: { phase: 'met', trust: 2 }, reply: reply(id, 'meeting', 'name') },
    ];
  }
  if (id === 'rosa') {
    return [
      { label: 'Taste what she saved.', effects: { phase: 'met', weight: 4, affection: 1 }, reply: reply(id, 'meeting', 'taste') },
      { label: 'Ask what the kitchen needs.', effects: { phase: 'met', trust: 2 }, reply: reply(id, 'meeting', 'kitchen') },
    ];
  }
  if (id === 'liora') {
    return [
      { label: 'Take the badge she offers.', effects: { phase: 'met', grantBadge: true }, reply: reply(id, 'meeting', 'badge') },
      { label: 'Meet her without the clearance.', effects: { phase: 'met', trust: 1 }, reply: reply(id, 'meeting', 'plain') },
    ];
  }
  return [
    { label: 'Stay and introduce yourself.', effects: { phase: 'met', affection: 1 }, reply: reply(id, 'meeting', 'stay') },
    { label: 'Ask what she does here.', effects: { phase: 'met', trust: 1 }, reply: reply(id, 'meeting', 'ask') },
  ];
}

function commitScene(id) {
  const choices = [
    { label: 'Be with me', effects: { phase: 'partner' }, reply: reply(id, 'commit', 'plain') },
  ];
  if (id === 'sable') {
    choices.push({
      label: 'Be with me, only you',
      next: 'exclusiveCounter',
      effects: {},
      reply: reply(id, 'commit', 'only'),
    });
    choices.push({
      label: 'Let the room know',
      effects: { phase: 'partner', flag: 'public-couple' },
      reply: reply(id, 'commit', 'public'),
    });
  } else if (id === 'june') {
    choices.push({
      label: 'Be with me, only you',
      effects: { exclusiveAsk: true },
      reply: reply(id, 'commit', 'yes'),
      deny: reply(id, 'commit', 'deny'),
    });
    choices.push({
      label: 'Keep it off the ridge',
      effects: { phase: 'partner', flag: 'private-couple' },
      reply: reply(id, 'commit', 'private'),
    });
  } else {
    choices.push({
      label: 'Be with me, only you',
      effects: { phase: 'partner', exclusive: true },
      reply: reply(id, 'commit', 'only'),
    });
  }
  const nodes = { a: node(setup(id, 'commit'), choices) };
  if (id === 'sable') {
    nodes.exclusiveCounter = node(
      cap(
        'Sable laughs once, gold at her throat. She says "I will not be a secret," and the dress does not apologize for her hips.',
        80,
      ),
      [
        { label: 'Then be with me, and keep your nights.', effects: { phase: 'partner' }, reply: reply(id, 'counter', 'open') },
        { label: 'Then we stay as we are.', effects: {}, reply: reply(id, 'counter', 'stay') },
      ],
    );
  }
  return { start: 'a', nodes };
}

export const POLY = {
  prose: cap(
    'A second woman has said yes. The overlap is in the room now. You can name it, delay it, or refuse the shape without breaking anyone tonight.',
    80,
  ),
  lines: {
    mira: cap('Mira says "Do not hide me in a footnote."', 25),
    sable: cap('Sable says "The room can know my name."', 25),
    june: cap('June says "Say it plain or do not say it."', 25),
    liora: cap('Liora says "Write it down or it is not real."', 25),
    rosa: cap('Rosa says "Set another plate or say so."', 25),
  },
  choices: [
    { label: 'We are open', effects: { bondsOpen: true }, reply: cap('You say the life can hold more than one, and nobody is sent home.', 40) },
    { label: 'I need to think', effects: {}, reply: cap('You ask for time. The women stay where they already stood.', 40) },
    { label: 'I should stop', effects: { polyDecline: true }, reply: cap('You say you should stop. No one is broken by the sentence.', 40) },
  ],
};

function buildCourt(id) {
  const court = {
    meeting: {
      start: 'a',
      nodes: {
        a: node(setup(id, 'meeting', 180), meetingChoices(id)),
      },
    },
    smallTalk: scene(id, 'smallTalk', [
      { label: 'Ask about her day.', effects: { affection: 1, trust: 1 }, reply: reply(id, 'smallTalk', 'day') },
      { label: 'Leave her a little quiet.', effects: { trust: 1 }, reply: reply(id, 'smallTalk', 'quiet') },
    ]),
    accept: scene(id, 'accept', [
      { label: 'Court me, then.', effects: { phase: 'pursuing' }, reply: reply(id, 'accept', 'yes') },
      { label: 'Say it once more.', effects: { phase: 'pursuing', trust: 1 }, reply: reply(id, 'accept', 'again') },
    ]),
    reject: scene(
      id,
      'reject',
      [
        { label: 'I hear the no.', effects: { court: 'reject' }, reply: reply(id, 'reject', 'hear') },
        { label: 'I will wait.', effects: { court: 'reject' }, reply: reply(id, 'reject', 'wait') },
      ],
      { final: oneSentence(cap(`${NAMES[id]} says "That was the last no," and her voice ends the ask.`, 25)) },
    ),
    official: scene(id, 'official', [
      { label: 'Yes. Make it something.', effects: { phase: 'dating' }, reply: reply(id, 'official', 'yes') },
      { label: 'Ask her to say it back.', effects: { phase: 'dating', affection: 1 }, reply: reply(id, 'official', 'back') },
    ]),
    commit: commitScene(id),
    breakup: scene(id, 'breakup', [
      { label: 'Be kind about it.', effects: { breakup: 'kind' }, reply: reply(id, 'breakup', 'kind') },
      { label: 'Be blunt.', effects: { breakup: 'blunt' }, reply: reply(id, 'breakup', 'blunt') },
    ]),
    return: scene(id, 'return', [
      { label: 'Ask to start again.', effects: { returnCourt: true }, reply: reply(id, 'return', 'yes') },
    ]),
    gift: scene(id, 'gift', [
      { label: 'Let her take it.', effects: {}, reply: reply(id, 'gift', 'take') },
    ]),
    'stood-up': scene(id, 'stood-up', [
      { label: 'Apologize without an excuse.', effects: { trust: 1 }, reply: reply(id, 'stood-up', 'sorry') },
      { label: 'Admit you lost the hour.', effects: { affection: -1 }, reply: reply(id, 'stood-up', 'lost') },
    ], { max: 40 }),
    borrow: scene(id, 'borrow', [
      { label: 'Thank her and wear it.', effects: { trust: 1 }, reply: reply(id, 'borrow', 'thanks') },
      { label: 'Promise to bring it back.', effects: { affection: 1 }, reply: reply(id, 'borrow', 'back') },
    ], { max: 40 }),
  };
  if (id === 'sable') {
    court.meeting.nodes.rosa = node(
      cap(
        'Rosa sent you to the club door. Sable says "So the cook was right," and the black dress catches gold at her throat.',
        60,
      ),
      [
        { label: 'Say Rosa was right.', effects: { phase: 'met', affection: 1 }, reply: reply(id, 'rosa', 'right') },
        { label: 'Ask to stay for one song.', effects: { phase: 'met', trust: 1 }, reply: reply(id, 'rosa', 'song') },
      ],
    );
  }
  if (id === 'mira') {
    court.rival = {
      start: 'a',
      nodes: {
        a: node(
          cap(
            'Eliot is twenty-five, a classmate, and offscreen. He asks Mira to a reading. She says "He is not a plot," and worries the cardigan at her wrists. There is no sex in this and nothing to feed.',
            120,
          ),
          [
            { label: 'Tell her to go.', effects: { rival: 'go' }, reply: reply(id, 'rival', 'go') },
            { label: 'Ask her not to.', effects: { rival: 'ask' }, reply: reply(id, 'rival', 'ask') },
            { label: 'Go with her as a friend.', effects: { rival: 'friend' }, reply: reply(id, 'rival', 'friend') },
          ],
        ),
      },
    };
  }
  return court;
}

export const COURT = Object.fromEntries(IDS.map((id) => [id, buildCourt(id)]));
