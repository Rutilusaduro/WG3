function scene(prose, choices, extra = {}) {
  return {
    start: 'a',
    ...extra,
    nodes: {
      a: { prose, choices, end: true },
    },
  };
}

export const POLY = {
  prose:
    'Two of them have said yes to dating you, and the river district is too small for that to stay in separate rooms. You asked each woman, on her own night, to make this something. The something now has a second chair. No one has been handed a lie yet. That luck will not survive a weekend. Whoever already holds a key to your days is in this talk, and she will answer in her own mouth.',
  lines: {
    mira: '“I can share a life. I can’t be a secret, and {garment} isn’t one either.”',
    sable: '“I don’t do closets. If there’s a second name, {garment} hears it too.”',
    june: '“Say it plain, in {garment}. If I’m sharing you, I hear it here.”',
    liora: '“This needs a term we both sign. {garment} is not an undisclosed variable.”',
    rosa: '“I can set another plate. I won’t set {garment} on a lie.”',
  },
  choices: [
    {
      label: 'We are open.',
      effects: { bonds: { open: true } },
      reply:
        'You say it, and the room has to live with a true thing. Nobody cheers. Somebody nods. The next part will be harder, and at least it will be named.',
    },
    {
      label: 'I need to think.',
      effects: {},
      reply:
        'You ask for time, and time is the only honest thing in your pockets. The talk does not close. It waits, which is not the same as a yes.',
    },
    {
      label: 'I should stop.',
      effects: { bonds: { polyDeclined: true } },
      reply:
        'You say you should stop, and nobody is marched out of a life tonight. The no is yours. It does not break a woman by itself. It leaves the question uncovered.',
    },
  ],
};

const mira = {
  meeting: scene(
    'Second Shelf is down to one lemon tart and a lie of crumbs. Mira Chen is on the ladder for the top cups, cardigan sleeves over her hands, the café watch loose on her wrist. She sees you and finishes the stack before she finishes the look. “We’re closed to metaphors,” she says. “Coffee is still possible. You’re the Helix person. The owner said a badge might lurk. Lurking is a choice. Standing there like a footnote is worse.” She comes down. The cardigan slips off one shoulder and she puts it back as if the shoulder had misbehaved. Up close she is slight, ink on her thumb, eyes doing more work than her mouth. “If you’re going to be a regular, be one. If you’re going to study me, leave. I can feel a narrator from the door.”',
    [
      {
        label: 'Coffee. I’ll be a regular, not a study.',
        effects: { phase: 'met', affection: 2, trust: 2 },
        reply:
          'She slides a cup over without the foam art she gives tourists. “Regular. All right. Don’t make me regret a noun.” Her shoulder stays inside the cardigan. Mostly.',
      },
      {
        label: 'I’ll order and sit where you can ignore me.',
        effects: { phase: 'met', trust: 3, affection: 1 },
        reply:
          '“Ignore you. Sure. That’s a plan with a future.” She kills the stool’s wobble with a folded coaster, then pretends the kindness was only physics.',
      },
    ],
  ),
  smallTalk: scene(
    'She’s wiping the machine, and she talks to the cloth first. “You again. I saved the stool that doesn’t wobble. That’s not a confession.” The watch is still loose on her wrist. She asks what Helix actually pays you to do, then distrusts the question. “Don’t say participant at me. Say a true thing, or order coffee and let me be bad at this.”',
    [
      {
        label: 'Tell her the work in one plain sentence.',
        effects: { affection: 2, trust: 2 },
        reply:
          'She listens as if the sentence might sprout a metaphor, and it doesn’t. “Okay,” she says, short. “That’s a job. I can talk to a job. Sit down before I change my mind.”',
      },
      {
        label: 'Order the coffee and let the quiet stand.',
        effects: { trust: 2, affection: 1 },
        reply:
          'The quiet holds. She refills you without a speech and, at the end, flicks a glance at your hands. “You’re not narrating. Suspicious. Stay anyway.”',
      },
    ],
  ),
  accept: scene(
    'You ask if you can court her, and the word does something unfortunate to her mouth. She lines up three cups that were already lined up. “Court. That’s a novel word. I don’t hate it. I hate how much I don’t hate it.” She looks at you and flinches at being looked at while she decides. “Ask like a person. No thesis. If you narrate the yes, I’ll take it back.”',
    [
      {
        label: 'Then let me take you out. No thesis.',
        effects: { phase: 'pursuing', affection: 2, trust: 2 },
        reply:
          'She exhales through a laugh she doesn’t trust. “Fine. A date. Not a chapter.” She writes her number on a receipt and immediately regrets the handwriting. She gives it to you anyway.',
      },
      {
        label: 'Make a joke instead of asking cleanly.',
        effects: { trust: 1 },
        reply:
          'The joke dies on the counter. “Don’t dodge. If you want to court me, use the verb. I’m not picking it up for you.” She turns back to the machine. The yes is still available. You just didn’t say it.',
      },
    ],
  ),
  reject: scene(
    'She hears the ask and her ears go red before the sentence does. “No. Not yet. I like you in a specific, annoying way, and that is not the same as agreeing to be courted.” She folds the cardigan tighter over nothing that needs hiding. “Don’t turn the no into a scene. Come back as a customer. I’m good at customers. I’m not ready to be a plot.”',
    [
      {
        label: 'I’ll wait. Coffee is enough.',
        effects: { trust: 1 },
        reply:
          'Her shoulders drop a fraction. “Good. Be a customer who can hear a sentence.” She pours the coffee. The no stays a no. It is not a punishment.',
      },
      {
        label: 'Then I’ll come back only when you ask.',
        effects: { affection: 1 },
        reply:
          '“That’s dramatic, and also fine.” She won’t look up. “The bell works. So do I. Don’t stand in the door making the no heavier than it is.”',
      },
    ],
    { final: 'Ask again and I will mean the no. Give the stool to someone who can hear it.' },
  ),
  official: scene(
    'The first date is already behind you, and she knows why you are standing at the counter like a person hauling a speech. She cuts it off. “If you want this to be something, say the something. Girlfriend is a ridiculous word and I will accept it if you don’t decorate it.” Her hand is on the tap. It is not shaking. She is watching it to be sure.',
    [
      {
        label: 'Be my girlfriend. I’ll say it once.',
        effects: { phase: 'dating', affection: 3, trust: 2 },
        reply:
          'She nods, too fast, then slower. “Girlfriend. Okay. Don’t narrate it.” A smile gets out anyway. She kills it against the cup and fails. “I’m keeping the word. Don’t get proud of yourself.”',
      },
      {
        label: 'If you want to wait, we can wait.',
        effects: { trust: 2 },
        reply:
          '“Waiting I understand. Vague I don’t.” She caps the tap. “Ask when you can say the word without a cushion. I’ll still be here. I’m not a limited-time tart.”',
      },
    ],
  ),
  commit: scene(
    'She has a paperback open and she is not reading it. “Partner is a bigger word than girlfriend, and I have been trying not to want it out loud.” She shuts the book on her thumb. “I can be yours. I can be only yours, if you say that without a sonnet. I flinch. I’m still asking you to see me while I do it. Don’t look away to make it easier.”',
    [
      {
        label: 'Be with me.',
        effects: { phase: 'partner', affection: 3, trust: 2 },
        reply:
          'She laughs once, frightened and glad. “With you. Not instead of me.” She takes your wrist, the café watch cold between you, then lets go before it becomes a speech. “Okay. That’s the vow. Don’t gild it.”',
      },
      {
        label: 'Be with me, only you.',
        effects: { phase: 'partner', exclusiveId: 'mira', affection: 2, trust: 3 },
        reply:
          'The only-you lands, and she goes very still, then very sure. “Say it again so I know it isn’t a chapter title.” You do. “All right. I’m the one. I wanted that. Don’t narrate the wanting.”',
      },
    ],
  ),
  breakup: scene(
    'You say it in the café after close, which she will later call a cruel sense of setting. She listens with her hands flat on the counter, cardigan buttoned to the throat. “Okay,” she says, and the okay is small. “Don’t narrate the ending. Pick a way to leave and then leave. I’ll do the dishes like a person who still has a shift.”',
    [
      {
        label: 'I care about you. I still have to end it.',
        effects: { trust: 2 },
        reply:
          'She nods at the kindness and hates that she needs it. “Thank you for not making it ugly.” Her eyes shine. “Go before I invent a metaphor. The metaphor would be worse than the door.”',
      },
      {
        label: 'This is over.',
        effects: { affection: -4 },
        reply:
          'The short version hits like a dropped cup. “Fine.” She turns to the sink. “Don’t explain it. Explanations are for people who are staying. You aren’t. The bell is behind you.”',
      },
    ],
  ),
  return: scene(
    'Six days is long enough that the tart in the case is a different tart. Mira sees you and does not smile, which is its own honesty. “You can come in. I’m not picking the plot up where you dropped it.” She sets a cup on the steady stool. “Coffee. That’s the offer. Don’t be grateful in a paragraph. I’m not there yet, and I might not get there.”',
    [
      {
        label: 'I missed you. Coffee is enough to start.',
        effects: { phase: 'met', affection: 2, trust: 1 },
        reply:
          'She pushes the cup an inch closer. “Missed is a big verb. I’ll allow coffee.” She almost smiles, then suspects it. “Sit. Don’t call this a reunion. Call it a Tuesday.”',
      },
      {
        label: 'If you still want the space, I’ll go.',
        effects: { trust: 1 },
        reply:
          '“Space I asked for. Space I got.” She doesn’t send you out. She also doesn’t ask you to sit. “Come back another day if you can do it without a speech. Today can just be the door.”',
      },
    ],
  ),
  gift: scene(
    'The book is used, a feast novel with someone else’s pencil in the margin. She knows the title before you finish the sentence and gets briefly angry at knowing it. “You listened. That’s worse than flowers.” She finds a stranger’s note that agrees with her and her mouth goes soft, then suspicious. “Don’t watch me like this is a chapter. Say you thought of me, and stop.”',
    [
      {
        label: 'I thought of you. That’s the whole speech.',
        effects: { affection: 2, trust: 2 },
        reply:
          'She holds the book against her cardigan like it might escape. “Good speech. Short.” A breath. “I’ll read the margins and pretend I’m only mad at the previous owner. Thank you. Don’t add a bow.”',
      },
      {
        label: 'You can put it back if it’s too close.',
        effects: { trust: 2 },
        reply:
          '“It’s close. I’m keeping it.” She tucks it under the counter, then has to check that you saw her keep it. “Don’t offer me an exit from a gift you meant. That’s a different insult.”',
      },
    ],
  ),
  borrow: scene(
    'The borrowed knit actually meets over her stomach, and she plucks the seam like it might be a trick. “It fits. Don’t make a moral out of a loan. I’ll give it back before it learns my name.”',
    [
      {
        label: 'It looks like it was yours already.',
        effects: { acceptance: 2, affection: 1 },
        reply:
          'She tugs the hem and refuses the compliment by shrinking it. “It looks like it closes. That’s the review.” A beat. “Thank you. Don’t watch me enjoy it.”',
      },
      {
        label: 'I’ll walk you back with it before the day ends.',
        effects: { trust: 2 },
        reply:
          '“A return plan. How unromantic. Good.” She buttons what will button. “Stay near the stairs. If I narrate myself, you have permission to tell me to stop.”',
      },
    ],
  ),
  'stood-up': scene(
    'She is still in the cardigan from the shift you missed, and she looks at the clock before she looks at you. “You said you’d come. The tart went to someone who was actually in the room.”',
    [
      {
        label: 'I’m sorry. I should have been in the room.',
        effects: { trust: 2, affection: 1 },
        reply:
          'She lets the sorry land and doesn’t decorate it. “Next time, come or cancel. I’m not a plot you can leave on a shelf.” The coffee she pours is a truce, not a forgiveness.',
      },
      {
        label: 'The day got away from me.',
        effects: { affection: -1 },
        reply:
          '“Days do that. People still send a sentence.” She wipes a clean cup. “Don’t explain the city to me. I live here. Tell me the next plan, or don’t make one.”',
      },
    ],
  ),
  rival: scene(
    'Mira has a paperback she is not reading, and a sticker from the annex reading series stuck crooked on the counter. “Eliot asked me,” she says. “He’s twenty-five. He’s in my cohort. He wants a plus-one for a reading, which is the literary way to say he noticed I exist.” She watches your face, then distrusts the watching. “It’s a room and a poet. Not a plot. I haven’t said yes. I wanted you to hear it from me before the group chat invented a theory.”',
    [
      {
        label: 'Go. You should hear the poet.',
        effects: { affection: -2, rival: 'go' },
        reply:
          'She nods, almost relieved to be released. “Then it’s a reading. I’ll sit in the back and I won’t make the poems a metaphor.” She bags the book. She does not ask you to wait up.',
      },
      {
        label: 'Don’t go. Stay with the night you already have.',
        effects: { trust: 1, rival: 'ask' },
        reply:
          'She is quiet long enough to count as an answer. “I’ll tell him tomorrow. What I tell him depends on whether this was you being careful or you being late.” The sticker stays on the counter, undecided.',
      },
      {
        label: 'I’ll come with you, as a friend.',
        effects: { affection: 2, rival: 'friend' },
        reply:
          'Something in her face unclenches, then suspects the unclenching. “A friend. You can sit in the back. If you narrate the poems I will leave you there.” It is not a date. She is careful to leave it that way.',
      },
    ],
  ),
};

const sable = {
  meeting: {
    start: 'a',
    nodes: {
      a: {
        prose:
          'Low Orbit keeps the dark on purpose. Sable Voss is at the host stand in a black dress, gold at her throat, hip and bust already an argument she intends to win. She looks at your badge the way she looks at a watch she might accept. “Helix,” she says, pleased and insulted, which in her mouth is a kind of affection. “The badge is ugly. You, possibly, are not. I don’t do interviews on the rope. If you want a booth, ask like a person with a wallet and a spine.” She turns. The dress pulls, satisfied, across her hip. She lets it. “Well? The room is not going to court you for me.”',
        choices: [
          {
            label: 'A booth. And your name, said properly.',
            effects: { phase: 'met', affection: 2, trust: 2 },
            reply:
              '“A booth, and my name.” She tastes the sentence and allows it. “Sable. Don’t shorten it. Sit where I can reach you if you become dull.”',
          },
          {
            label: 'I’ll stay at the bar until you decide.',
            effects: { phase: 'met', trust: 2, affection: 1 },
            reply:
              'She snorts, gold flashing. “The bar. How penitent.” She pours the cheap good thing anyway. “Stay in my sight line. I don’t trust humility without supervision.”',
          },
        ],
        end: true,
      },
      rosa: {
        prose:
          'Rosa walks you under the gold rope with flour on her thumb. “Meet this one properly,” she tells the booth, then stops. Sable looks up in black and gold, one brow lifted. She pats the cushion beside a hip she likes. “Brought, and early. Sit, before I decide this is charming.”',
        choices: [
          {
            label: 'I’ll sit. Thank you for the rope.',
            effects: { phase: 'met', affection: 2, trust: 1 },
            reply:
              'She pats the cushion, pleased to be obeyed. “Manners, delivered by a cook. Dangerous. Don’t waste the first drink on the weather. I have a low tolerance for climate.”',
          },
          {
            label: 'What do you drink when you aren’t performing?',
            effects: { phase: 'met', trust: 2, affection: 2 },
            reply:
              '“A stupid question. I respect it.” She names something bitter and orange and watches for a flinch. “Rosa has taste. Let’s see if she brought me any along with you.”',
          },
        ],
        end: true,
      },
    },
  },
  smallTalk: scene(
    'She puts you in the booth and lets her knee decide the distance. “You came back. Taste, or a lack of imagination. I’m hoping for taste.” Two fingers dismiss a server who knows better than to linger. “Talk like a person, darling, not a tab. Tell me something that isn’t how good I look. I already own that information, and I like it.”',
    [
      {
        label: 'Tell her a true thing that isn’t a compliment.',
        effects: { trust: 2, affection: 2 },
        reply:
          'She listens with her chin on her hand, gold against her cheek, and does not interrupt. “Useful,” she says. “You’re allowed back. Don’t lead with flattery. I’ll price it as fear.”',
      },
      {
        label: 'Tell her the dress is winning, and so is she.',
        effects: { affection: 2, acceptance: 2 },
        reply:
          'Pleasure moves through her like a good song. She smooths the black over her hip on purpose. “Correct. You may live. Next time bring a better verb than winning. I’m past qualifying rounds.”',
      },
    ],
  ),
  accept: scene(
    'You ask to court her and she laughs, delighted, one hand on the gold at her throat. “Court. Finally a verb with tailoring.” She leans in until the booth smells like orange peel and warm skin. “Yes. I am not a secret you keep from the rope. If you take me out, the district gets to see you try. I intend to enjoy being chosen. Keep up.”',
    [
      {
        label: 'Then I’ll court you where the room can see.',
        effects: { phase: 'pursuing', affection: 3, trust: 1 },
        reply:
          '“Where they can see. You can follow an instruction.” She kisses the air beside your cheek, a promise more than a touch. “Thursday. Wear something I can grab. Don’t be late. Latent is not a look.”',
      },
      {
        label: 'Ask if she would rather keep it quiet.',
        effects: { trust: -1 },
        reply:
          'The laugh cools. “Quiet is a closet, darling, and I don’t hang my dresses in those.” She sits back. “Ask again when you can stand a witness. The yes is real. The hiding is not.”',
      },
    ],
  ),
  reject: scene(
    'Her smile stays on. The welcome leaves it. “No. Not on that ask, and not tonight.” She straightens the gold at her throat as if you had smudged the idea of it. “I like appetite. I don’t like being hurried by a badge. Come back when you can stand at my rope without spending me. I’ll be magnificent. I’ll also be busy.”',
    [
      {
        label: 'I’ll come back when I can stand the rope.',
        effects: { trust: 2 },
        reply:
          '“Better.” She returns the smile to full power for the room, not for a pardon. “Drink somewhere else tonight. Practice wanting a person instead of a yes. I’m not a slot.”',
      },
      {
        label: 'Then I’ll stop taking the booth for granted.',
        effects: { affection: 1 },
        reply:
          '“Granted is an ugly word. Good that you heard it.” She waves you toward the door with two fingers. “The rope will know you next time. Whether I do is still my business.”',
      },
    ],
    { final: 'Three nos and I stop being polished. Find another booth to practice in.' },
  ),
  official: scene(
    'The first date went well enough that she is performing casual, which on Sable is still a production. She turns a ring and looks at you over it. “Girlfriend is a small word for what I do to a room. I’ll wear it if you say it where the staff can hear. I don’t do closets, darling. I do entrances. Make this something, or stop borrowing the booth.”',
    [
      {
        label: 'Be my girlfriend. Let them hear it.',
        effects: { phase: 'dating', affection: 3, trust: 2 },
        reply:
          'She lifts her glass, and a bartender pretends not to celebrate. “Girlfriend. I’ll allow the diminutive.” Her knee finds yours under the table. “Don’t you dare whisper it next time. I was built for the room.”',
      },
      {
        label: 'I want the thing. I’m not ready for the room.',
        effects: { trust: 1 },
        reply:
          '“Then you aren’t ready for me.” She says it without cruelty and without a yes. “Date me in the open or don’t upgrade the noun. I’m not a draft, darling. I’m the night.”',
      },
    ],
  ),
  commit: {
    start: 'a',
    nodes: {
      a: {
        prose:
          'She has cleared the booth of everyone but you, which is as close as she comes to a whisper. “Partner. Say it like you mean the room to know.” Her hand rests on the curve at her waist, pleased with the handful. “I will be yours. I will not be only yours if only means hidden. There is a foolish sentence about a lock, and there is the sentence where the district watches you choose me.”',
        choices: [
          {
            label: 'Be with me.',
            effects: { phase: 'partner', affection: 3, trust: 2 },
            reply:
              'She exhales like a toast landing. “With you. Public enough for now.” Gold ticks against her throat as she laughs. “Don’t look so ambushed, darling. You asked a host for a seat. Sit in it.”',
          },
          {
            label: 'Be with me, only you.',
            effects: { exclusiveAsk: true },
            reply:
              'Her brows lift, delighted and dangerous. “Only me. Oh, we are going to have the real conversation. Stay in the booth. I’m not wasting this on the rope.”',
            next: 'exclusiveCounter',
          },
          {
            label: 'Let the room know.',
            effects: { phase: 'partner', flag: 'public-couple', affection: 2, trust: 2 },
            reply:
              'She stands, as much as the booth allows, and tells the nearest server your name beside hers. “Partner. Spread it accurately.” The gold at her throat catches. She sits back down, enormous with pleasure. “Now. That’s a beginning.”',
          },
        ],
      },
      exclusiveCounter: {
        prose:
          'She laughs, and the gold at her throat answers it. “Only me, in my own building. Darling, I am a room, not a closet. I will be your partner in front of the staff, the sad men, and anyone with a reservation. I will not be your secret, and I will not pretend this city has one woman in it. Choose the version where I am seen, or go back to dating and keep your little lock.”',
        choices: [
          {
            label: 'Then be my partner, and let them see.',
            effects: { phase: 'partner', affection: 2, trust: 2 },
            reply:
              '“Seen. Yes.” She kisses you once, precise as a period, and waves the server over to hear the noun. “No lock. A partner. Try not to look relieved. It insults the gold.”',
          },
          {
            label: 'If it has to be a lock, I’ll wait.',
            effects: { trust: 1 },
            reply:
              '“Then you’ll wait.” She says it kindly, which is worse. “I’m not shrinking my city to fit a promise you’re afraid to say out loud. Dating remains. The lock does not get a key from me.”',
          },
        ],
        end: true,
      },
    },
  },
  breakup: scene(
    'You end it in the booth, because she would have hated a hallway. Sable listens with her chin up and her smile put away, which is the most serious you have seen her. “All right.” She touches the gold at her throat once. “Don’t make me small on the way out. Say it clean or say it clumsy. I’ll have the room reset. I don’t do lingering. I do last call.”',
    [
      {
        label: 'You mattered. I’m still ending it.',
        effects: { trust: 2 },
        reply:
          'She nods, regal and a little wrecked. “Mattered is acceptable. Don’t add a ballad.” She fixes her mouth. “Go while I still like you enough to let you. The rope will be told I’ve closed.”',
      },
      {
        label: 'This is over.',
        effects: { affection: -4 },
        reply:
          '“Blunt. How rustic.” The insult doesn’t quite cover the hit. She gestures at the door with two fingers. “Take your coat. Leave the glass. I have a room to run, and you are no longer furniture.”',
      },
    ],
  ),
  return: scene(
    'The rope parts because she told it to, not because you earned the parting. Sable looks you over from the booth, gold steady, dress sure of her hip. “Six days. I spent them being magnificent without you, which was easy and a little dull.” She taps the cushion. “You may sit. We are not what we were. We are two adults and a drink. Don’t waste the first line on a soggy sorry.”',
    [
      {
        label: 'I missed the room, and I missed you in it.',
        effects: { phase: 'met', affection: 2, trust: 1 },
        reply:
          '“Both. Honest. Irritating.” She lets you sit. “We are met, darling, not repaired. Order something with a spine. If you behave, I might remember why I kept the cushion empty.”',
      },
      {
        label: 'If the dullness was a relief, I’ll go.',
        effects: { trust: 1 },
        reply:
          '“Don’t put words in my gold-plated mouth.” She doesn’t offer the cushion. “Come back when you can sit without managing me. Tonight the magnificent version is off duty to you.”',
      },
    ],
  ),
  gift: scene(
    'The chain is thin and gold and exactly her dialect. She doesn’t gasp. She turns so you can see the clasp, trust dressed up as theater. “You didn’t buy a confession. You bought a line of light.” It sits at her throat, where she is already pleased to be soft. “I’ll wear it on the rope. If you wanted a secret present, you picked the wrong throat, darling.”',
    [
      {
        label: 'Wear it where they can see. That was the point.',
        effects: { affection: 2, acceptance: 2 },
        reply:
          'She fastens it herself and checks the mirror of a spoon. “Point taken, and taken well.” A server gets the full effect. “You may stay for the second song. Don’t look so stunned that I like a gift.”',
      },
      {
        label: 'If it’s too much, the box still closes.',
        effects: { trust: 1 },
        reply:
          '“Too much is my native climate.” She puts it on anyway. “Don’t offer me a refund on a beautiful idea. Sit there and watch it work. That is your entire job.”',
      },
    ],
  ),
  borrow: scene(
    'Someone else’s black actually closes over her hip, and she treats the loan like a guest, not a wound. “It fits, which is more than I say for most people. I’ll give it back before it thinks it owns me.”',
    [
      {
        label: 'You make even a loan look commissioned.',
        effects: { affection: 2, acceptance: 1 },
        reply:
          '“Flattery, but accurate.” She smooths the borrowed hip and smirks. “I’ll allow the clothing. I will not allow you to get sentimental about a seam. Pour the drink.”',
      },
      {
        label: 'I’ll have it back to her before tomorrow night.',
        effects: { trust: 2 },
        reply:
          '“Punctual. I could kiss a calendar.” She doesn’t. “Walk me to the rope so the room sees a choice, not an accident. Then we return the dress like adults.”',
      },
    ],
  ),
  'stood-up': scene(
    'She is still dressed for the night you missed, gold at her throat, smile sharpened. “I held a booth. It was more punctual than you. Sit and be worth the ice, or tip the room for your absence.”',
    [
      {
        label: 'I’m sorry. The booth deserved better, and so did you.',
        effects: { trust: 2, affection: 1 },
        reply:
          '“Apology accepted on a probation I invented just now.” She lets the smile thaw half a degree. “Next time you cancel before the ice melts. I am not a woman you leave under a rope.”',
      },
      {
        label: 'Something came up. I’m here now.',
        effects: { affection: -1 },
        reply:
          '“Something came up. How mysterious. How dull.” She looks past you at the room she kept warm. “Order or leave. ‘Here now’ is not a personality, darling. It’s a timestamp.”',
      },
    ],
  ),
};

const june = {
  meeting: scene(
    'The river gate is a shack, a clipboard, and June Hale in ranger greens, belt honest, hair buzzed damp from the spray. She looks at your badge the way she looks at a dog off a leash. “Helix. Stay on the gravel. The ridge eats people who read while they walk.” She hangs the clipboard on a nail. “You want a permit, a trail, or a person. Pick. I don’t do the third one for free, and I don’t do it pretty.” Wind moves the map. She doesn’t fix it. “Well?”',
    [
      {
        label: 'A person. I’ll earn the rest on the gravel.',
        effects: { phase: 'met', trust: 2, affection: 1 },
        reply:
          'She nods once, like you ordered a part that exists. “A person. Fine. Be here when you say you will. That’s the whole audition. Don’t bring flowers. They die, and I have to pick them up.”',
      },
      {
        label: 'Show me the gate. I’ll stay off the trail.',
        effects: { phase: 'met', trust: 3 },
        reply:
          '“The gate I can do.” She walks you the gravel, hands in her pockets. “Trail’s closed to speeches. You can look at the river. The river doesn’t care about your badge. I like that about the river.”',
      },
    ],
  ),
  smallTalk: scene(
    'No permit in your hand, which she respects more than a speech. June pours bad coffee into a second tin cup and doesn’t ask how you take it. “You keep showing up. Habits make trails. They also get people lost.” She squints at the water. “Say what you want from the day. Short words. I’ve got a truck to fuel and a log that’s already lying about the weather.”',
    [
      {
        label: 'I wanted to see you. That’s the whole errand.',
        effects: { affection: 2, trust: 2 },
        reply:
          'She snorts into the coffee. “Short enough.” The truck ticks as it cools. “You can ride as far as the fuel cans. Don’t talk the whole way. The gravel’s doing that.”',
      },
      {
        label: 'Put me on the log. I’ll take a real task.',
        effects: { trust: 3, affection: 1 },
        reply:
          '“Finally, a useful impulse.” She shoves the clipboard at your chest. “Plates, times, no adjectives. If you last the hour, I’ll admit you’re not only a badge.”',
      },
    ],
  ),
  accept: scene(
    'You ask to court her and she barks a laugh that surprises the gravel. “Court. That’s a church word.” She kicks a stone, buying a second. “Fine. Ask like you’d ask someone to split a shift. No flowers. No speech on the ridge. Try it on a day I’m not mud to the knee. I’ll say yes. Don’t make me say it twice.”',
    [
      {
        label: 'Split the day with me. That’s the ask.',
        effects: { phase: 'pursuing', trust: 2, affection: 2 },
        reply:
          '“Shift-shaped. I can do that.” She almost smiles and turns it into a squint. “Thursday, if the ridge is open. Boots, not opinions. I’ll bring the coffee. You’ll pretend it’s good.”',
      },
      {
        label: 'Soften it into something prettier than a shift.',
        effects: { affection: -1 },
        reply:
          '“No.” The stone she kicked is still moving in her head. “Pretty is how people get vague. Ask me plain or don’t ask today. I’m not mad. I’m busy. Those are different.”',
      },
    ],
  ),
  reject: scene(
    '“No.” She says it the way she closes the gate, both hands, no slam. “I don’t hate your face. That’s not a yes.” The river is loud enough to hide a softer answer, and she doesn’t offer one. “Come by for the log if you want work. Don’t come by to renegotiate. I said the word. Hear it.”',
    [
      {
        label: 'I hear it. I’ll take the log and nothing else.',
        effects: { trust: 2 },
        reply:
          '“Good ears.” She hands you the clipboard like a ceasefire. “Write plates. Don’t write hope in the margin. Hope isn’t a column. The no can just sit there.”',
      },
      {
        label: 'I’ll come back when the river’s quieter.',
        effects: { affection: 1 },
        reply:
          '“The river doesn’t do quieter for you.” A breath. “Come back anyway, if you can do it without the question. I like the company. I don’t like a rerun.”',
      },
    ],
    { final: 'That’s the third no. Stop asking. The gate is not a second chance.' },
  ),
  official: scene(
    'The ridge hour is done and she is cleaning mud off a boot with a stick, which is June for nervous. “You want to call this something. Say it. Girlfriend is a silly word and I’ll wear it if you don’t put it on the radio.” She flicks mud into the weeds. “I don’t share easy, and I don’t perform. If we’re doing this, we do it plain, where I can still work.”',
    [
      {
        label: 'Be my girlfriend. Off the radio. On purpose.',
        effects: { phase: 'dating', affection: 2, trust: 3 },
        reply:
          'She nods at the boot, then at you. “Girlfriend. All right. Don’t buy a balloon.” The stick gets thrown into the weeds. “You can kiss me once, if you want. Then I’ve got a truck to lock.”',
      },
      {
        label: 'I like this. I don’t need a word yet.',
        effects: { trust: 1 },
        reply:
          '“Then don’t spend the word.” She isn’t unkind. She also isn’t moved. “Come back and work a gate with me. When you want the noun, bring the noun. I don’t do hints. Hints rot.”',
      },
    ],
  ),
  commit: scene(
    'She’s on the gatehouse porch with two cups and a face like a front coming in. “Partner is a big ask. I’ll make it if you don’t turn me into a story you tell in town.” The belt is in her hands because her hands need a job. “I can be yours. Only-yours is a fence, and I don’t love a fence. There’s also the version where the ridge never hears your name. Pick a true thing.”',
    [
      {
        label: 'Be with me.',
        effects: { phase: 'partner', affection: 2, trust: 3 },
        reply:
          'She breathes out through her nose, relief disguised as weather. “With you. Okay.” The belt goes back through its loops. “Don’t make a speech on the porch. Come inside. The coffee’s bad. You’re having some.”',
      },
      {
        label: 'Be with me, only you.',
        effects: { exclusiveAsk: true, trust: 1 },
        reply:
          'June looks at the ridge, not at you. “Only me is a lock. I’ll be yours. I won’t fence your whole life. Need the lock today, and we’re still dating. Otherwise say the smaller sentence.”',
      },
      {
        label: 'Keep it off the ridge.',
        effects: { phase: 'partner', flag: 'private-couple', trust: 3, affection: 1 },
        reply:
          '“Off the ridge. Yeah.” Her shoulders drop like a pack set down. “The crew doesn’t need your name. I do.” She bumps your boot with hers. “Partner, then. Quiet. Don’t confuse quiet with shame. I’m not ashamed. I’m private.”',
      },
    ],
  ),
  breakup: scene(
    'You tell her on the gravel, not in the shack, because a roof would have felt like a corner. June listens with her arms folded and her jaw working. “All right.” The river keeps moving, and she seems grateful it doesn’t ask questions. “Don’t hug it unless I ask. Say the kind version or the short one. Then let me finish the shift. I still have a gate.”',
    [
      {
        label: 'You’ve been good to me. I’m still done.',
        effects: { trust: 2 },
        reply:
          'She nods, angry first, soft a second later. “Decent.” She looks at the river so you don’t have to watch her eyes. “Go on. I’ve got plates to log. Don’t wait at the truck like a scene.”',
      },
      {
        label: 'This is over.',
        effects: { affection: -4 },
        reply:
          '“Heard.” The word is a slammed tailgate. She picks up the clipboard. “Don’t explain. The gravel’s heard enough. Gate’s that way for you, and it’s one way today.”',
      },
    ],
  ),
  return: scene(
    'She sees you from the window and comes out anyway, which is more welcome than a wave. “Six days. The ridge didn’t care. I did, a little, and I’m not writing you a poem.” She holds out the clipboard, not the cup. “You can stand here. We’re not back to whatever that was. Two people and a log. Start with the truth. One sentence.”',
    [
      {
        label: 'I missed you. I’ll take the log if you’ll have me near it.',
        effects: { phase: 'met', trust: 2, affection: 1 },
        reply:
          '“Missed is a big word. I’ll allow the log.” She puts the clipboard in your hands so neither of you has to figure out your arms. “We’re met. Don’t skip ahead. Write the next plate.”',
      },
      {
        label: 'If a poem’s too much, I can just go.',
        effects: { trust: 1 },
        reply:
          '“I didn’t ask for a poem or a retreat.” She squints, tired. “Come back on a day you can stand still. Today the gate’s enough company. That’s not a punishment. It’s a shift.”',
      },
    ],
  ),
  gift: scene(
    'The map is paper, folded wrong, the ridge drawn by somebody who walked it. June goes quiet in a way that isn’t anger. She spreads it on the truck’s hood and finds a spur with her thumb. “You didn’t buy a thing with batteries. Good.” She makes a new crease, careful. “I’ll use it. Don’t wait for a speech. The speech is that it lives in the truck door.”',
    [
      {
        label: 'Use it. I don’t need a speech.',
        effects: { trust: 3, affection: 1 },
        reply:
          '“Then we’re agreed.” She slides the map into the door pocket like it belongs to the truck already. “There’s a spur I’ve been avoiding. Maybe not forever. Don’t get misty. It’s paper.”',
      },
      {
        label: 'If the ridge on it is wrong, say so.',
        effects: { trust: 2 },
        reply:
          '“One switchback is optimistic. The rest is honest.” She almost smiles. “I’ll mark the lie later. You can come if you can keep up and keep quiet. That’s the thanks. Take it.”',
      },
    ],
  ),
  borrow: scene(
    'The borrowed flannel closes over her stomach, and she hates how relieved her shoulders look. “It fits. Don’t fuss. I’ll wash it and give it back before the next shift. That’s the whole thank-you.”',
    [
      {
        label: 'No fuss. It fits, and that’s the job.',
        effects: { acceptance: 1, trust: 2 },
        reply:
          '“Yeah.” She rolls the cuffs once, practical. “Don’t stare at the buttons like they did a trick. They closed. End of report. You can walk me to the truck.”',
      },
      {
        label: 'I’ll take it back so you don’t have to make a trip.',
        effects: { trust: 2, affection: 1 },
        reply:
          '“Useful.” She nods at the plan. “Leave it folded, not heroic. And don’t tell the crew. The crew doesn’t need a clothing story. I need a shift.”',
      },
    ],
  ),
  'stood-up': scene(
    'She’s still in greens, mud dried on the cuff, and the second cup is empty because she drank your share. “You said you’d come by. I waited through one pot. Don’t do that again. I’m not a porch light.”',
    [
      {
        label: 'I’m sorry. You shouldn’t have waited on a pot.',
        effects: { trust: 2, affection: 1 },
        reply:
          '“Correct.” The anger stays, but it sits down. “Next time, a text before the coffee dies. I can handle a change. I can’t handle being furniture on my own porch.”',
      },
      {
        label: 'The ridge weather ate the afternoon.',
        effects: { affection: -1 },
        reply:
          '“I know the weather. I work in it.” She rinses the empty cup hard. “Don’t blame the river for your feet. Show up, or tell me you’re not coming. Those are the options.”',
      },
    ],
  ),
};

const liora = {
  meeting: scene(
    'The Helix atrium smells like cold stone and orange cleaner. Dr. Liora Venn stands at the desk in a lab coat that still meets at her waist, hair in a clip, her own badge turned face-down. She reads your name off a screen before she offers you her eyes. “You’re the liaison. Ordinance Seven is the persistence protocol, not a mood. I can activate your clinic access and log that you requested it, or we can pretend this is only social and both be less accurate.” She stops. The next sentence is shorter. “You skipped lunch. That isn’t a finding. That’s me. Annoying.”',
    [
      {
        label: 'Log it. I want the badge live.',
        effects: { phase: 'met', grantBadge: true, trust: 2 },
        reply:
          'She types, precise, and the badge wakes in your pocket. “Logged. You asked. I granted.” A human beat. “Now sit, if you’re going to, and stop looking like a form I have to complete.”',
      },
      {
        label: 'Skip the log. Have the coffee with me.',
        effects: { phase: 'met', affection: 2, trust: 1 },
        reply:
          'The log stays closed. She almost smiles. “Coffee, then. A social call, undocumented.” She hears herself. “I wanted the undocumented version. Don’t quote that in the atrium. The atrium keeps minutes.”',
      },
    ],
  ),
  smallTalk: scene(
    'You find her in the atrium with a cooling cup and a log she is not filling. “You came back without an appointment. I allowed it. I’ll call that inefficient if anyone asks.” She studies your face, then spends a shorter sentence on purpose. “Tell me something that isn’t the protocol. Weather. Lunch. Lunch is an acceptable variable. I am tired of being only a method.”',
    [
      {
        label: 'Tell her what you ate, and what the rain did.',
        effects: { affection: 2, trust: 2 },
        reply:
          'She listens as if weather were data worth having, then remembers to be a person. “Good. Ordinary. I needed ordinary.” She warms her hands on the cup. “You can stay through the next page. I won’t log the staying.”',
      },
      {
        label: 'Ask what she would write if the log were hers alone.',
        effects: { trust: 3, affection: 1 },
        reply:
          'The question lands in the human part. “That I am lonely in accurate rooms.” She blinks, startled by herself. “That sentence stays here. You may sit. Don’t repair it. I said it on purpose.”',
      },
    ],
  ),
  accept: scene(
    'You ask to court her and she sets the pen down in a perfect line with the log. “Courtship is an informal contract. I can enter it.” A breath. “I want to.” She looks nearly irritated by the want, then lets it stay. “Ask in ordinary language. I won’t be an undocumented effect. If you can say the thing plainly, the answer is yes. I am, inconveniently, eager.”',
    [
      {
        label: 'Then I’ll court you, plainly, on purpose.',
        effects: { phase: 'pursuing', trust: 3, affection: 2 },
        reply:
          '“Accepted.” The word is formal and her mouth isn’t. “Thursday. Food you didn’t optimize. I’ll be there as a person, not a co-author. Don’t make me regret the eagerness. I meant it.”',
      },
      {
        label: 'Frame it as a hypothesis instead of an ask.',
        effects: { trust: -1 },
        reply:
          '“No. A hypothesis can fail without a witness. An ask cannot hide.” She picks the pen back up. “Return with a sentence that has a verb and a person in it. I will not court a draft.”',
      },
    ],
  ),
  reject: scene(
    '“Not yet.” She caps the pen, which is Liora for a shut door. “The interest is noted. The trust is not at the threshold I require, and I will not round up to spare us.” Her voice softens one degree, no more. “Come to the atrium. Bring lunch you don’t have to justify. Don’t bring this question until I invite it. That is the refusal.”',
    [
      {
        label: 'I’ll bring lunch. I won’t bring the question.',
        effects: { trust: 2 },
        reply:
          '“Correct boundary.” She uncaps the pen again, relieved to have a rule. “Lunch is welcome. Courtship is not, today. I am not angry. I am precise. Please stay on the precise side of the door.”',
      },
      {
        label: 'Then I’ll wait for you to invite it.',
        effects: { affection: 1, trust: 1 },
        reply:
          '“Waiting is acceptable. Hovering is not.” A smaller line, almost kind. “I will say when the threshold moves. Until then, be a person in the atrium, not a second copy of the question.”',
      },
    ],
    { final: 'This is the third refusal. I am logging it as final. Please stop asking.' },
  ),
  official: scene(
    'The lab tour is over and she is walking you out like a colleague, which fools neither of you. “If you want to name this, the name is girlfriend, and I will answer it.” She adjusts her clip, a stall she notices and allows. “I need the word said out loud, where I can meet it. I don’t do implied methods. Say the thing. Then I can be eager without pretending I guessed.”',
    [
      {
        label: 'Be my girlfriend. I’m saying it out loud.',
        effects: { phase: 'dating', affection: 2, trust: 3 },
        reply:
          '“Girlfriend. Recorded, if only in this hallway.” She laughs once, short and bright. “I’m pleased. That’s the human sentence. Don’t make me translate it back into a method before I’ve finished feeling it.”',
      },
      {
        label: 'I want you. I’d like to leave it unnamed.',
        effects: { trust: 1 },
        reply:
          '“Unnamed is how people disappear a woman into a mood.” She stops walking. “I won’t do it. Ask with the noun when you can. Until then we are what the last agreement said, and no further.”',
      },
    ],
  ),
  commit: scene(
    'Her office door is shut, which she mentions for the record and then ignores. “Partner is a status change. I want it.” The want sits there, bare, and she does not retract it. “I can be with you. I can be only with you, if the exclusivity is named and not assumed. Consent is the record. Once it’s spoken, I don’t intend to be shy about keeping it.”',
    [
      {
        label: 'Be with me.',
        effects: { phase: 'partner', affection: 2, trust: 3 },
        reply:
          '“Partner. Consented.” Her eyes shine and she lets them. “Come here.” The kiss is brief and decided. “That’s not a method. That’s me, glad. You can write it down in the human notebook. Not the lab one.”',
      },
      {
        label: 'Be with me, only you.',
        effects: { phase: 'partner', exclusiveId: 'liora', affection: 2, trust: 3 },
        reply:
          'She repeats it so the air holds a copy. “Only me. Named, not implied. Yes.” A breath that shakes and then steadies. “I want the clarity. I want you. Both of those can be true without a footnote.”',
      },
    ],
  ),
  breakup: scene(
    'You end it in her office with the door shut, because she would have hated a public variable. Liora folds her hands and is quiet for one full breath. “Understood.” Her eyes are bright, angry, and accurate. “Say whether this is a kind ending or a blunt one. I will not be an undocumented breakup. Then go. I have a page to close while I can still see it.”',
    [
      {
        label: 'This is a kind ending. You didn’t do anything wrong.',
        effects: { trust: 2 },
        reply:
          'She nods, and it costs her. “Kind, and still an ending. Thank you for the distinction.” She stands. “Please go. I’ll close the day properly. That is care, not coldness.”',
      },
      {
        label: 'This is over.',
        effects: { affection: -4 },
        reply:
          '“Blunt. Also complete.” Her mouth tightens. “I would have preferred a reason I could file beside the hurt. You didn’t offer one. The door is behind you. Don’t linger and call it kindness.”',
      },
    ],
  ),
  return: scene(
    'She buzzes you into the atrium and does not stand to do it. “The interval was six days. I kept it.” A smaller voice. “I didn’t like it.” She turns a blank page toward you, not a form, just paper. “We can be met again. We are not dating. If you apologize, use one sentence and then let me answer. I will not be rushed back into a status.”',
    [
      {
        label: 'I’m sorry. I’ll sit at met, and I won’t rush the rest.',
        effects: { phase: 'met', trust: 2, affection: 1 },
        reply:
          '“Accepted, at that rank and no higher.” She lets out a breath she had measured. “Sit. Tell me one ordinary thing. If we are going to be people again, we start with lunch, not with a title.”',
      },
      {
        label: 'If the status has to stay closed, I’ll leave the page blank.',
        effects: { trust: 2 },
        reply:
          '“The page can stay blank today.” She doesn’t buzz you back out. “You may finish the coffee. You may not renegotiate while the cup is still warm. That is the condition. It is not a riddle.”',
      },
    ],
  ),
  gift: scene(
    'The notebook is bound, blank, and visibly not Helix stock. She knows the difference with her thumb. Something in her face opens and then tries to become a method again. “This isn’t a company page.” She holds it to her chest a second too long. “I’ll write what I don’t put in the log. That’s intimate. Don’t joke about it. Say you chose it, and I’ll thank you like a person.”',
    [
      {
        label: 'I chose it because the log isn’t the only place you live.',
        effects: { trust: 3, affection: 2 },
        reply:
          '“Correct. And kinder than correct.” She opens to the first blank and doesn’t write yet. “Thank you.” The human sentence, bare. “I’ll start it tonight. You don’t get to read it unless I offer. That’s the consent.”',
      },
      {
        label: 'If a blank book is too loaded, I can take it back.',
        effects: { trust: 1 },
        reply:
          '“It is loaded. I’m keeping the load.” She tucks it into her coat, away from the lab binder. “Don’t rescue me from a gift that understood the assignment. Sit there. Be quiet. I’m having a feeling.”',
      },
    ],
  ),
  borrow: scene(
    'The borrowed coat closes, and she checks the buttons the way she checks a measurement she did not take. “It fits. I’ll return it on the day we named. Thank you for not making the loan into a diagnosis.”',
    [
      {
        label: 'It’s a coat, not a chart. I’m glad it closes.',
        effects: { acceptance: 2, trust: 1 },
        reply:
          '“A coat. Yes.” She smooths the front and allows the relief. “I feel more like a person leaving the building and less like a result. Walk with me to the door. That’s plenty.”',
      },
      {
        label: 'I’ll mark the return day so it doesn’t get lost.',
        effects: { trust: 2 },
        reply:
          '“A date and a time. Good.” She almost laughs. “You may put it in your phone, not in Helix’s system. This loan is personal. I would like it to remain that way.”',
      },
    ],
  ),
  'stood-up': scene(
    'The stool is still out, and the coffee has grown a skin. “You confirmed a visit. You did not arrive. That is a broken agreement and a hurt. Sit, or tell me the next time will be real.”',
    [
      {
        label: 'I’m sorry. The next time will be real, or I won’t promise it.',
        effects: { trust: 2, affection: 1 },
        reply:
          '“That is an acceptable correction.” She pours the skinned coffee out, a small funeral. “Sit. We can talk about ordinary things. The hurt remains on the record. So does the apology. Both can exist.”',
      },
      {
        label: 'Helix ran long. I didn’t have a clean minute.',
        effects: { affection: -1, trust: -1 },
        reply:
          '“Helix is not weather. It is a building full of clocks.” Her mouth goes thin. “Don’t blame my employer for a message you didn’t send. I will calm down. I am not calm yet.”',
      },
    ],
  ),
};

const rosa = {
  meeting: scene(
    'Cazuela is chile, orange peel, and a pot loud enough to talk over. Rosa Delgado stands at the pass in a soft chef’s coat, curls losing their pin, already rounded from a life of tasting. She points a wooden spoon like a verdict. “Sit. If you’re Helix, be Helix after you eat. Empty mouths bore me.” She tastes, salts, and holds the spoon out. Her hip rests easy on the counter. “Honey— no. I don’t know you. Stranger. Open your mouth, or tell me why you’re in my kitchen.”',
    [
      {
        label: 'Open your mouth for the spoon and stay.',
        effects: { phase: 'met', weight: 4, affection: 2, trust: 1 },
        reply:
          'The spoon is hotter than pride. She watches your face the way she watches a ticket. “Good. Stay. A second spoon is how a stranger becomes a problem I like. Don’t talk with your mouth full. I will.”',
      },
      {
        label: 'I’ll wait until you know my name.',
        effects: { phase: 'met', trust: 3, affection: 1 },
        reply:
          'She lowers the spoon, impressed against her will. “Name first. All right.” You give it. She tests it once, serious. “Sit anyway. The pot can survive your patience. So can I. Barely.”',
      },
    ],
  ),
  smallTalk: scene(
    'The board is clear and she is eating standing up, which she calls quality control. “You came back. Good. I hate wasting a good annoyed mood on an empty door.” She tears you the heel of the bread and doesn’t comment on the tenderness. “Talk while I eat. If you only came to watch the stove, say so. I’ll still feed you. I want the truth in the room with the salt.”',
    [
      {
        label: 'I came back for you, not for a review of the stove.',
        effects: { affection: 3, trust: 1 },
        reply:
          'The heel pauses halfway to her mouth. “Dangerous sentence. I like it.” She eats, then points at a stool with the crust. “Stay through the quiet. You don’t have to be useful. You have to be here.”',
      },
      {
        label: 'I’ll wash the pan while you eat.',
        effects: { trust: 2, affection: 2 },
        reply:
          '“Useful and a little evasive. Fine.” She bumps your hip with hers on the way to the sink, soft on purpose. “Scrub the corner. Then sit. People who only work in my kitchen miss the actual meal.”',
      },
    ],
  ),
  accept: scene(
    'You ask to court her over the pass, which is the right altar. Rosa laughs, curls jumping, and goes shy only in the eyes. “Court. Ay. Say it like dinner, not a speech.” She pushes a plate an inch toward you. “Yes. I’ll let you try. The food is how I say stay. Eat when I tell you. Call me honey only after I’ve said it first, on purpose.”',
    [
      {
        label: 'Then let me court you over dinner. I’ll wait for honey.',
        effects: { phase: 'pursuing', affection: 2, trust: 2, dependency: 1 },
        reply:
          '“Listen to you, learning.” She grins, bright and a little undone. “Tomorrow, after the rush. You’ll eat what I point at. If you behave, I might let honey slip. Don’t reach for it early.”',
      },
      {
        label: 'Turn it into a joke about the spoon.',
        effects: { affection: -1 },
        reply:
          'The grin drops into a pout. “No. The spoon isn’t the ask. I am.” She takes the plate back an inch. “Try again when you can say dinner without hiding in a punchline. I’m still here. The yes can wait.”',
      },
    ],
  ),
  reject: scene(
    'She puts the spoon down, which is serious. “No, honey. Not yet.” The honey slips out and she winces, then owns it. “I feed people I might love. That is not the same as saying you can have me.” She wraps a tamale you did not order. “Take that. Come back hungry and polite. Don’t ask again until I ask what you’re doing on a Friday. That’s the no.”',
    [
      {
        label: 'I’ll take the tamale and the no.',
        effects: { trust: 2 },
        reply:
          '“Good.” The pout eases into something warmer and still firm. “Eat it while it’s honest. Come back as a person, not a second attempt. I’ll know the difference. I always know the difference.”',
      },
      {
        label: 'Then I won’t ask until you mention Friday.',
        effects: { affection: 1, trust: 1 },
        reply:
          '“That’s the deal.” She taps the wrapped tamale into your hands. “Friday is mine to open. If I don’t, you don’t. You can still sit at the counter. Sitting isn’t a proposal.”',
      },
    ],
    { final: 'Third time. I mean the no. Eat somewhere else until you can hear it.' },
  ),
  official: scene(
    'Family meal is over and she is on a milk crate, coat open, soft and sure. “You want this to be something. I want it too, so don’t make me drag it out of you.” She toes the crate’s twin toward you. “Girlfriend. Say it in my kitchen, where I can hear if it’s real. I’ll say it back with a full mouth if I have to. Then you stay for the dishes. That’s the rite.”',
    [
      {
        label: 'Be my girlfriend. I’ll stay for the dishes.',
        effects: { phase: 'dating', affection: 3, trust: 2 },
        reply:
          '“Girlfriend.” She says it, then laughs at herself, eyes bright. “Ay. Okay. Come here.” The kiss tastes like chile and a decision. “Dishes. Now. Romance doesn’t scrape the pan. You do.”',
      },
      {
        label: 'I want to keep coming back without the word.',
        effects: { trust: 1 },
        reply:
          'The pout arrives right on time. “Then keep coming back, and don’t ask me to cook a title you won’t serve.” She stands. “The word can wait. The dishes can’t. Wash, or go home hungry for more than food.”',
      },
    ],
  ),
  commit: scene(
    'She sent the dishwashers home and left the pot warm, which means the talk matters. “Partner.” She tastes the word like a sauce she might keep. “I’ll be that. I’ll be only that, if only is a promise and not a cage you spring later.” A pout threatens. She feeds you a bite so she doesn’t have to look tender empty-handed. “Honey. I said it on purpose. Don’t be vague in my kitchen.”',
    [
      {
        label: 'Be with me.',
        effects: { phase: 'partner', affection: 3, trust: 2 },
        reply:
          '“With you. Good.” She kisses you with a clean mouth she planned. “Partner is a big pot. We’ll feed it. Stay the close. I don’t want an empty kitchen after that word.”',
      },
      {
        label: 'Be with me, only you.',
        effects: { phase: 'partner', exclusiveId: 'rosa', affection: 2, trust: 3 },
        reply:
          'She goes still, then nods, serious as a salt. “Only me. One plate, said out loud. I can do that.” The pout flickers and becomes a smile. “Honey. You get the promise and the last bite. Don’t waste either.”',
      },
    ],
  ),
  breakup: scene(
    'You tell her after close, and the kitchen is too quiet without the ticket machine. Rosa nods, eyes shining, and turns to the pot so you get her shoulder and not the first tear. “Okay.” She wraps bread you are not sure you may keep. “Say it kindly or say it plain. Don’t say it while you compliment the mole. The mole didn’t do this. Then go. I’ll feed the night and pretend that’s fine.”',
    [
      {
        label: 'You fed me a real life. I’m still ending it.',
        effects: { trust: 2 },
        reply:
          'A tear gets out. She lets it, angry at it and not at the kindness. “Take the bread. Don’t make it a shrine.” She squeezes your wrist once. “Go while I can still like the way you said it.”',
      },
      {
        label: 'This is over.',
        effects: { affection: -4 },
        reply:
          'The pout becomes the real thing, sharp. “Then don’t touch the pot on your way out.” She puts the bread back down. “I would have packed it. You didn’t leave room. The alley door locks behind you. Use it.”',
      },
    ],
  ),
  return: scene(
    'She lets you in the alley door and puts a plate down before hello, because she is not ready for hello. “Six days. I cooked angry. The staff liked it, which annoyed me more.” She looks at you at last. “Sit. We’re not back together. We’re two people and a plate. If you apologize, apologize. If you can’t, eat and leave it clean. I haven’t picked.”',
    [
      {
        label: 'I’m sorry. I’ll sit with the plate and not call it a fix.',
        effects: { phase: 'met', affection: 2, trust: 1 },
        reply:
          '“Honey— no. Not yet.” She hears it and sighs. “Eat. We’re met, not mended.” She sits opposite, softer than her voice. “Leave one bite if you’re full. Don’t leave the table like someone who got away.”',
      },
      {
        label: 'If you haven’t picked, I can wash and go.',
        effects: { trust: 2 },
        reply:
          '“You can wash. That’s not nothing.” She slides you the sponge like a temporary peace. “Going after is allowed. Don’t use the dishes as a speech. The pan just wants to be clean.”',
      },
    ],
  ),
  gift: scene(
    'The spoon is wooden, from a kitchen that isn’t hers, worn smooth at the neck. Rosa turns it and goes quiet in the middle of service, which her cooks notice and ignore on purpose. “A tool. Not flowers. A spoon.” She tests the balance, then taps your chest with the handle, gentle. “I’ll use it tonight. Don’t buy me by the ounce. You already had a piece. This just gives it a handle.”',
    [
      {
        label: 'Use it. I wanted you to have a good handle.',
        effects: { affection: 2, trust: 2 },
        reply:
          'She stirs once and the pot agrees. “It sits right.” The look she gives you forgets to be careful. “Stay until I plate the first bowl. You don’t get a speech. You get the spoon in my hand. That’s better.”',
      },
      {
        label: 'If another kitchen’s spoon is an insult, say so.',
        effects: { trust: 1 },
        reply:
          '“It’s not an insult. It’s a cousin.” She bumps you with her hip. “Don’t rescue a good gift from my counter. Taste this. If you faint, I’ll catch you with the new spoon. Probably.”',
      },
    ],
  ),
  borrow: scene(
    'The borrowed blacks button over her stomach, and she exhales like a pot off the boil. “They fit. Bless the loan. I’ll keep the sauce off and bring them back cleaner.”',
    [
      {
        label: 'You look like you can breathe. That’s the whole point.',
        effects: { acceptance: 2, affection: 1 },
        reply:
          '“I can breathe. Don’t make it a parade.” She ties the apron higher and smiles anyway. “Honey— leave it. Thank you. Now move, before the pass thinks we’ve opened a second restaurant.”',
      },
      {
        label: 'I’ll carry them back so the sauce stays a rumor.',
        effects: { trust: 2 },
        reply:
          '“Look at you, with a laundry plan. I could keep you.” She catches the size of that and grins. “Tonight you carry clothes, not me. Don’t get ambitious in a doorway. The blacks are the loan.”',
      },
    ],
  ),
  'stood-up': scene(
    'A plate with your name on tape has gone cold on the pass. Rosa doesn’t smile. “I said come hungry. You didn’t. I hated feeding it to the pit. Sit. Explain. Then maybe you wash.”',
    [
      {
        label: 'I’m sorry. You cooked, and I wasn’t there to eat.',
        effects: { trust: 2, affection: 1 },
        reply:
          'The pout is real, and so is the thaw. “Sorry feeds nothing, but I’ll take it.” She points at the sink. “Wash the pan. Next time, show up empty and leave full.”',
      },
      {
        label: 'Service hours ran long on my side.',
        effects: { affection: -1 },
        reply:
          '“Everyone has a service. Mine includes a plate with your name going cold.” She strips the tape off harder than she needs to. “Don’t compare our nights. Text me. Then we’ll see if the stool still has your shape.”',
      },
    ],
  ),
};

export const COURT = { mira, sable, june, liora, rosa };
