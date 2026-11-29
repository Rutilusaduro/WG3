export const SHELF_AFTER = {
  friend: {
    embarrassed: '“The annex was a smaller room than this. You already saw the seam. {worn} Don’t make me introduce it a second time.”',
    denial: '“We heard a poet. This is a café. {worn} I am not building a thesis out of both.”',
    pride: '“You sat in the back with me. {worn} This counter can have the same honesty.”',
    defiance: '“Eliot kept the program. This counter is not his. {worn} Sit.”',
    dependency: '“I wanted you in that room. I want you in this one more. {worn}”',
    hunger: '“The reading had no tray. This one does. {worn} I’m glad the food is ours.”',
  },
  go: {
    embarrassed: '“I went to the annex without you. {worn} The café is easier if you don’t ask me to rank the rooms.”',
    denial: '“The reading was a reading. This is the tray. {worn} Don’t connect them for me.”',
    pride: '“I stood in the back, and then I came here. {worn} I pick the room that knows my name.”',
    defiance: '“He offered a chair. I left. {worn} You don’t get to offer me the same mistake.”',
    dependency: '“I told you about the annex before the group chat. {worn} Stay for the tray.”',
    hunger: '“I was hungry at the reading and I didn’t eat. {worn} That was the mistake. This tray isn’t.”',
  },
  ask: {
    embarrassed: '“I told him no. {worn} I would like this night to be about the tray.”',
    denial: '“There is no reading to discuss. {worn} There is a tray. Sit.”',
    pride: '“I said no where he could hear it. {worn} This is the night I kept.”',
    defiance: '“Don’t hand the reading back. I already put it in the bin. {worn}”',
    dependency: '“The no was for you as much as for me. {worn} So sit where I can see it land.”',
    hunger: '“I was hungry when I refused him. {worn} Feed the night we actually have.”',
  },
};

export const RIVAL_AFTER = {
  go: {
    early:
      '“The annex was a room and a poet. Eliot saved a chair. I sat in {garment} and the chair had no opinion. He talked through the second poem. I came home. He is still not a plot.”',
    mid:
      '“He noticed {garment} before he noticed the poet. He was polite, which meant he looked and then studied the program as if the looking could be undone. The chair took me and argued. I left at the break.”',
    late:
      '“The annex does not have a chair for this body. I stood at the back in {garment}. Eliot offered his seat twice. It could not have held me, and he offered it anyway. I left before the last poem. The room was the plot.”',
    feel: {
      embarrassed: '“I would rather {garment} had been a smaller part of the story.”',
      denial: '“It was a reading. The rest is people inventing a second subject.”',
      pride: '“Let the room have seen {garment}. I was not there to be edited.”',
      defiance: '“If anyone wants a thesis about my size, they can write it without me.”',
      dependency: '“I wanted to tell you before I told anyone else.”',
      hunger: '“I was hungry the whole time. I am telling you, not him.”',
    },
    choices: [
      {
        label: 'I’m glad you heard the poet.',
        effects: { trust: 1 },
        reply: 'She almost smiles. “The poet was the easy part. {garment} was the part the room kept.”',
      },
      {
        label: 'I wish I had been there.',
        effects: { affection: 1 },
        reply: '“Then next time don’t send me alone and call it generosity.” She says it without heat. That is how she says the true version.',
      },
      {
        label: 'Did he ask again?',
        effects: { trust: 1 },
        reply: '“Not yet. If he does, you’ll hear it from me. Not from a sticker.”',
      },
    ],
  },
  ask: {
    early:
      '“I told him no this morning, in the doorway, with {garment} buttoned and nothing to explain. He said okay the way a classmate says okay. The sticker is in the bin. I wanted you to know the no happened out loud.”',
    mid:
      '“He asked if the no was the weight. I said it was you. He looked at {garment} and decided the dress was an easier theory. I did not correct him in the hallway. I am correcting it here.”',
    late:
      '“He said the reading would have a chair. I said the chair was not the offer I was refusing. I had {garment} on while I said it. He has not texted. The no is still the no.”',
    feel: {
      embarrassed: '“I would rather {garment} had been a smaller part of the story.”',
      denial: '“It was a reading I did not attend. That is the whole report.”',
      pride: '“Let him have seen {garment}. The no did not need a smaller body.”',
      defiance: '“If he wanted a thesis, he can write it to someone who asked.”',
      dependency: '“I wanted the no to reach you before it reached the group chat.”',
      hunger: '“I was hungry when I said it. The hunger was not his question.”',
    },
    choices: [
      {
        label: 'Thank you for saying it out loud.',
        effects: { trust: 2 },
        reply: 'She nods. “Out loud is the only way a no stays a no.”',
      },
      {
        label: 'You didn’t owe me that.',
        effects: { affection: 1 },
        reply: '“I didn’t do it as a debt. I did it so the story wouldn’t get written without me.”',
      },
      {
        label: 'If you want the reading, go.',
        effects: { affection: -1 },
        reply: 'The sticker is already in the bin. She looks at the place it was. “Don’t hand the night back like a favor you can return.”',
      },
    ],
  },
  friend: {
    early:
      '“You sat in the back. Eliot saw you and did the math without making me do it. The poems were fine. {garment} was just clothes. I liked that the night stayed that small.”',
    mid:
      '“He kept looking at the seam of {garment}. You didn’t. When the chair pinched I stood, and you stood, and he stayed with the program. I counted that. It was not a date. I am still careful about the word.”',
    late:
      '“The annex had nowhere for me to sit. We stood. Eliot offered his chair twice and then stopped, which was the kindest thing he managed. {garment} did the talking I didn’t ask for. I wanted the night to be yours. It was.”',
    feel: {
      embarrassed: '“I would rather {garment} had been a smaller part of the story.”',
      denial: '“We heard a poet. I don’t owe the rest of it a name.”',
      pride: '“Let the room have seen {garment}. I was not there to be edited.”',
      defiance: '“He can keep the program. I already know what my body is doing.”',
      dependency: '“I wanted you in the room. That is the part I trust.”',
      hunger: '“I was hungry, and I did not make a poem out of it.”',
    },
    choices: [
      {
        label: 'I liked sitting with you.',
        effects: { affection: 2 },
        reply: '“Good. Stay a friend in the rooms that aren’t ours. I can tell the difference.”',
      },
      {
        label: 'He was polite.',
        effects: { trust: 1 },
        reply: '“Polite is a look with manners. You didn’t do that. Keep not doing it.”',
      },
      {
        label: 'Next time we pick the room.',
        effects: { trust: 1 },
        reply: '“Next time the chairs are a question I ask before I put {garment} in them.”',
      },
    ],
  },
};
