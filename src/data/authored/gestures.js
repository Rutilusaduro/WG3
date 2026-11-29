function woo(title, blurb, prose, yes, miss) {
  return {
    title,
    blurb,
    prose,
    choices: [
      { label: yes.label, effects: { affection: 3, trust: 2 }, reply: yes.reply },
      { label: miss.label, effects: { trust: 1 }, reply: miss.reply },
    ],
  };
}

export const GESTURES = {
  mira: [
    {
      id: 'tram',
      ...woo(
        'Walk her to the tram',
        'After close. No narration.',
        'The café is dark and Mira has her bag on the wrong shoulder, cardigan buttoned like armor. She will not ask you to walk her. The tram stop is four blocks of wet stone and one lie about how she is fine. If you match her pace and do not describe it, the walk can be a kindness instead of a scene.',
        {
          label: 'Walk beside her and keep the silence.',
          reply: 'She lets the silence last until the stop. “Okay,” she says, which is a whole speech. The cardigan slips. She fixes it herself. “You can do that again. Don’t announce it.”',
        },
        {
          label: 'Tell her the street looks like a novel.',
          reply: '“Don’t.” She walks faster. At the stop she is still there, which is the mercy. “The street is a street. Try again without the metaphor.”',
        },
      ),
    },
    {
      id: 'chapter',
      ...woo(
        'Read the bad paragraph and don’t fix it',
        'Her thesis, not your edit.',
        'She slides a page across the counter with the face of someone handing over a weapon. The paragraph is about hunger and it is too neat. She is waiting for you to improve her. The courtship, if there is one, is letting the sentence stay hers.',
        {
          label: 'Tell her which line you believed.',
          reply: 'She reads that line again as if it might have changed. “You didn’t fix it.” A small, suspicious smile. “That’s either respect or laziness. I’ll try respect.”',
        },
        {
          label: 'Offer a cleaner ending.',
          reply: 'She takes the page back. “I didn’t ask for a better sentence. I asked you to read.” The coffee arrives late. The invitation does not.',
        },
      ),
    },
    {
      id: 'coffee',
      ...woo(
        'Learn the coffee and stop asking',
        'The order is a trust fall.',
        'Mira takes her coffee one way and will not repeat it for a person who treats the order like a riddle. You have heard it once, in passing, while she was talking to the machine. Getting it right is not romance. Getting it right without a speech might be.',
        {
          label: 'Set down the cup she actually drinks.',
          reply: 'She tastes it like evidence. “You listened.” The word embarrasses her. She drinks anyway. “Don’t make a system of it. Just do it again when I’m worse at asking.”',
        },
        {
          label: 'Ask her to say the order one more time.',
          reply: '“I already said it.” She is not cruel. She is tired. “Customers ask twice. I’m hoping you are becoming something else.”',
        },
      ),
    },
  ],
  sable: [
    {
      id: 'last-song',
      ...woo(
        'Stay for the last song',
        'Be in the room without performing.',
        'The rope wants a story and Sable wants to see whether you can be in her room without becoming one. The last song is for the staff and the people who are not trying to be chosen. A booth is free. She will notice if you spend it auditioning.',
        {
          label: 'Sit where she can see you and don’t wave.',
          reply: 'She finds you after the song, gold quiet, pleased. “You stayed and you didn’t collect me. That is rarer than charm. Do it again and I might keep you.”',
        },
        {
          label: 'Send a drink to the booth with your name.',
          reply: 'The drink arrives. She sends it back with a smile that has a lock on it. “I know my own bar. If you want my attention, be a person, not a tab.”',
        },
      ),
    },
    {
      id: 'staff',
      ...woo(
        'Learn a name on her staff',
        'The room is hers because of them.',
        'Sable’s loyalty is visible in who she lets speak. There is a bartender who has worked the rope longer than the gold has been in fashion. Remembering that name, and using it where Sable can hear, is a way of saying you see the house and not only the host.',
        {
          label: 'Use the name and thank them for the night.',
          reply: 'Sable hears it. Later, at your elbow: “You noticed the person who keeps me possible. I like you better for that than for the suit.”',
        },
        {
          label: 'Compliment Sable and forget the staff.',
          reply: '“The gold is not the club.” She says it lightly, which means it isn’t. “Try again when you can see past me. I am not the only one working.”',
        },
      ),
    },
    {
      id: 'friend',
      ...woo(
        'Let her call you a friend first',
        'She hates a rush toward a title.',
        'Before Sable will be courted in public she will test a smaller word. Friend. She offers it where a server can hear, watching whether you grab for something larger. The larger word can come later. Tonight the courtship is not flinching at the small one.',
        {
          label: 'Answer to friend and mean it.',
          reply: 'She looks almost surprised, then warm. “Friend. Good. I can build a lover out of a friend. I cannot build one out of a man who is already measuring the booth.”',
        },
        {
          label: 'Correct her. Say you want more.',
          reply: '“Not yet.” The gold doesn’t move. “Wanting more is easy. Being introduced is the part you skipped. We can still have a drink. We cannot have the title.”',
        },
      ),
    },
  ],
  june: [
    {
      id: 'rain',
      ...woo(
        'Show up in the rain',
        'No fuss. No umbrella speech.',
        'The gate is a sheet of weather and June is in it on purpose. She hates a rescue. She does not hate company that gets as wet as she does and then does the job. There is a log to copy and a latch that sticks. The courtship is your coat getting ruined without a comment.',
        {
          label: 'Get wet and take the wet page.',
          reply: 'She grunts, which is June for thank you. “You didn’t narrate the rain. You can come back.” She does not offer a towel. She offers the passenger seat, which is more.',
        },
        {
          label: 'Hold an umbrella over her.',
          reply: '“I’m not sugar.” She steps out from under it. The anger is small and real. “If you’re here, be here. Don’t manage the sky.”',
        },
      ),
    },
    {
      id: 'log',
      ...woo(
        'Read the ridge log and leave it',
        'Her work, not your opinion.',
        'The log is June’s handwriting and the ridge’s actual week: a washed-out step, a truck that complained, a hiker who lied about their shoes. She leaves it where you will see it. Reading it is allowed. Improving it is not.',
        {
          label: 'Read it and ask which step flooded.',
          reply: 'She tells you, concrete as gravel. “You asked the useful question.” A pause. “Most people ask if I’m lonely. I’m not. The step is.”',
        },
        {
          label: 'Suggest a better system.',
          reply: '“The system is the log.” She takes it back. “I don’t need a coordinator. I need someone who can read.” The offer of coffee survives. The offer of advice does not.',
        },
      ),
    },
    {
      id: 'latch',
      ...woo(
        'Fix the truck latch and leave',
        'The thanks is optional.',
        'The tailgate latch has been sticking since March. June has a pin and no patience for an audience. If you fix it, the courtship is walking away before she has to make a speech. She will find you. That is the point.',
        {
          label: 'Fix it and go put the tools back.',
          reply: 'She finds you at the shed, not the truck. “It shut.” That is the whole poem. She bumps your shoulder once, like a gate, and does not apologize. “Tomorrow, if you’re not busy being clever.”',
        },
        {
          label: 'Fix it and wait to be thanked.',
          reply: '“It works.” She will not perform gratitude on a schedule. “Don’t stand there pricing the favor. The latch is shut. That’s the thank-you.”',
        },
      ),
    },
  ],
  liora: [
    {
      id: 'page',
      ...woo(
        'Read the consent page first',
        'She notices what you sign.',
        'Before Liora will show you anything that matters, there is a page. It is not long. It says what you are allowed to see and what you are not. Most visitors initial it without reading. She has started telling those people the atrium has no tour.',
        {
          label: 'Read it, then ask one real question.',
          reply: 'She watches your eyes move, not your pen. “You read the exception.” The clinical sentence breaks. “Good. Then I can be a person in the next room, not a risk you skipped.”',
        },
        {
          label: 'Sign it and smile like that was intimacy.',
          reply: '“That was paperwork.” She does not raise her voice. “Intimacy is slower and it has my name in it. You may still have coffee. You may not have the lab.”',
        },
      ),
    },
    {
      id: 'lunch',
      ...woo(
        'Bring lunch that is not a protocol',
        'Food with no hypothesis.',
        'Liora eats when the day allows and calls the rest data. A lunch that is just lunch — warm, a little too much, no claim that it will optimize her — is a kind of courtship she does not have a form for. She will try to make it a form. You don’t have to let her.',
        {
          label: 'Set it down and talk about nothing scientific.',
          reply: 'She eats, then laughs at herself for checking the clock. “No hypothesis. I keep waiting for one.” She looks at you, briefly unguarded. “This is allowed to be ordinary. I would like another ordinary.”',
        },
        {
          label: 'Explain why this meal is good for her.',
          reply: 'The fork stops. “I am not a subject at lunch.” She eats the rest in silence that is not unkind. “Ask me what I tasted. Don’t tell me what I needed.”',
        },
      ),
    },
    {
      id: 'cut',
      ...woo(
        'Ask about the sentence she deleted',
        'The human one, not the result.',
        'There is a line in her draft she cut because it sounded like a person. She mentioned the cut and then changed the subject with professional speed. Going back to it, gently, is the woo. The result can wait.',
        {
          label: 'Ask what the sentence was, and don’t improve it.',
          reply: 'She says it. It is about being tired and wanting to be accurate anyway. “Don’t put it back in the paper.” A breath. “You can remember that I said it. That is already more record than I planned to allow.”',
        },
        {
          label: 'Offer to restore it as a finding.',
          reply: '“No.” Clean, almost kind. “The finding can live in the paper. The sentence was for a person. Try to hear the difference and I will try again.”',
        },
      ),
    },
  ],
  rosa: [
    {
      id: 'pot',
      ...woo(
        'Wash the pot she forgot',
        'The line is how she loves. Join it.',
        'Service is over and one pot is still in the sink because Rosa fed everyone else first. She will tell you not to touch her kitchen. She will also watch, if you do it right, like a person hoping you can share a room without being hired.',
        {
          label: 'Wash it, dry it, and put it where it lives.',
          reply: 'She leans in the doorway, arms folded, trying not to smile. “You didn’t ask for a lesson. You just did the thing.” She tosses you a towel. “Stay. There’s bread that isn’t for sale.”',
        },
        {
          label: 'Wash it and tell her she works too hard.',
          reply: '“I work exactly hard enough.” The smile goes away and then comes back smaller. “The pot is clean. Don’t turn it into a speech about my life. Eat the bread or don’t.”',
        },
      ),
    },
    {
      id: 'truth',
      ...woo(
        'Taste it and tell the truth',
        'Flattery is an insult here.',
        'Rosa puts a spoon in your hand and waits. The sauce is almost right and not quite. She can hear a lie the way she can hear a bad pan. Courtship, in this kitchen, is the nerve to say salt.',
        {
          label: 'Tell her it needs salt and another minute.',
          reply: 'She tastes, nods, and looks delighted to have been disagreed with. “Yes. You have a mouth. I can court a mouth.” She feeds you the corrected spoon herself, then pretends that was only quality control.',
        },
        {
          label: 'Tell her it’s perfect.',
          reply: '“It isn’t.” She is not wounded. She is bored. “Perfect is what tourists say. If you want to stand in my kitchen, bring a true word.”',
        },
      ),
    },
    {
      id: 'alley',
      ...woo(
        'Walk her to the cab and don’t rescue her',
        'Company, not a production.',
        'The alley is how Rosa leaves when her feet are done and her pride is not. She will accept a person walking with her. She will not accept a scene about how heavy the night was, or how good you are for offering. The cab is the end. The walking is the ask.',
        {
          label: 'Walk. Open the door. Say goodnight.',
          reply: 'She gets in, then rolls the window down. “You didn’t make it a story.” Honey almost slips out and she lets it. “Come to the market again. Not as help. As you.”',
        },
        {
          label: 'Offer to carry her, or to make it easier.',
          reply: '“I have feet.” The cab door closes harder than it needed to. Through the glass she mouths, not unkind, “Ask smaller.” You can still see her home. You cannot carry her there.',
        },
      ),
    },
  ],
};

export const GESTURE_MAP = Object.fromEntries(
  Object.entries(GESTURES).flatMap(([womanId, rows]) => rows.map((row) => [`${womanId}:${row.id}`, { ...row, womanId }])),
);
