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
        'After work. Four blocks.',
        'The café is dark and Mira has her bag on the wrong shoulder, cardigan buttoned like armor. She will not ask you to walk her. The tram stop is four blocks of wet stone and one lie about how she is fine. If you match her pace and do not describe it, the walk can be a kindness instead of a scene.',
        {
          label: 'Walk with her',
          reply: 'She lets the silence last until the stop. “Okay,” she says, which is a whole speech. The cardigan slips. She fixes it herself. “You can do that again. Don’t announce it.”',
        },
        {
          label: 'Call the street a novel',
          reply: '“Don’t.” She walks faster. At the stop she is still there, which is the mercy. “The street is a street. Try again without the metaphor.”',
        },
      ),
    },
    {
      id: 'chapter',
      ...woo(
        'Read the bad paragraph',
        'A page of her thesis.',
        'She slides a page across the counter with the face of someone handing over a weapon. The paragraph is about hunger and it is too neat. She is waiting for you to improve her. The courtship, if there is one, is letting the sentence stay hers.',
        {
          label: 'Tell her the line you liked',
          reply: 'She reads that line again as if it might have changed. “You didn’t fix it.” A small, suspicious smile. “That’s either respect or laziness. I’ll try respect.”',
        },
        {
          label: 'Rewrite the ending',
          reply: 'She takes the page back. “I didn’t ask for a better sentence. I asked you to read.” The coffee arrives late. The invitation does not.',
        },
      ),
    },
    {
      id: 'coffee',
      ...woo(
        'Learn the coffee and stop asking',
        'Remember her coffee.',
        'Mira takes her coffee one way and will not repeat it for a person who treats the order like a riddle. You have heard it once, in passing, while she was talking to the machine. Getting it right is not romance. Getting it right without a speech might be.',
        {
          label: 'Bring the right coffee',
          reply: 'She tastes it like evidence. “You listened.” The word embarrasses her. She drinks anyway. “Don’t make a system of it. Just do it again when I’m worse at asking.”',
        },
        {
          label: 'Ask her to repeat it',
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
        'Stay through the last song.',
        'The rope wants a story and Sable wants to see whether you can be in her room without becoming one. The last song is for the staff and the people who are not trying to be chosen. A booth is free. She will notice if you spend it auditioning.',
        {
          label: 'Sit where she can see you',
          reply: 'She finds you after the song, gold quiet, pleased. “You stayed and you didn’t collect me. That is rarer than charm. Do it again and I might keep you.”',
        },
        {
          label: 'Send a drink with your name',
          reply: 'The drink arrives. She sends it back with a smile that has a lock on it. “I know my own bar. If you want my attention, be a person, not a tab.”',
        },
      ),
    },
    {
      id: 'staff',
      ...woo(
        'Learn a name on her staff',
        'Learn a name on staff.',
        'Sable’s loyalty is visible in who she lets speak. There is a bartender who has worked the rope longer than the gold has been in fashion. Remembering that name, and using it where Sable can hear, is a way of saying you see the house and not only the host.',
        {
          label: 'Use their name',
          reply: 'Sable hears it. Later, at your elbow: “You noticed the person who keeps me possible. I like you better for that than for the suit.”',
        },
        {
          label: 'Compliment only Sable',
          reply: '“The gold is not the club.” She says it lightly, which means it isn’t. “Try again when you can see past me. I am not the only one working.”',
        },
      ),
    },
    {
      id: 'friend',
      ...woo(
        'Let her call you a friend first',
        'Let her say friend first.',
        'Before Sable will be courted in public she will test a smaller word. Friend. She offers it where a server can hear, watching whether you grab for something larger. The larger word can come later. Tonight the courtship is not flinching at the small one.',
        {
          label: 'Friend is fine',
          reply: 'She looks almost surprised, then warm. “Friend. Good. I can build a lover out of a friend. I cannot build one out of a man who is already measuring the booth.”',
        },
        {
          label: 'Say you want more',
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
        'Show up and get wet.',
        'The gate is a sheet of weather and June is in it on purpose. She hates a rescue. She does not hate company that gets as wet as she does and then does the job. There is a log to copy and a latch that sticks. The courtship is your coat getting ruined without a comment.',
        {
          label: 'Get wet and take the page',
          reply: 'She grunts, which is June for thank you. “You didn’t narrate the rain. You can come back.” She does not offer a towel. She offers the passenger seat, which is more.',
        },
        {
          label: 'Hold an umbrella',
          reply: '“I’m not sugar.” She steps out from under it. The anger is small and real. “If you’re here, be here. Don’t manage the sky.”',
        },
      ),
    },
    {
      id: 'log',
      ...woo(
        'Read the ridge log and leave it',
        'Read the log. Don’t fix it.',
        'The log is June’s handwriting and the ridge’s actual week: a washed-out step, a truck that complained, a hiker who lied about their shoes. She leaves it where you will see it. Reading it is allowed. Improving it is not.',
        {
          label: 'Ask which step flooded',
          reply: 'She tells you, concrete as gravel. “You asked the useful question.” A pause. “Most people ask if I’m lonely. I’m not. The step is.”',
        },
        {
          label: 'Suggest a new system',
          reply: '“The system is the log.” She takes it back. “I don’t need a coordinator. I need someone who can read.” The offer of coffee survives. The offer of advice does not.',
        },
      ),
    },
    {
      id: 'latch',
      ...woo(
        'Fix the truck latch and leave',
        'Fix the latch, then go.',
        'The tailgate latch has been sticking since March. June has a pin and no patience for an audience. If you fix it, the courtship is walking away before she has to make a speech. She will find you. That is the point.',
        {
          label: 'Fix it and put the tools back',
          reply: 'She finds you at the shed, not the truck. “It shut.” That is the whole poem. She bumps your shoulder once, like a gate, and does not apologize. “Tomorrow, if you’re not busy being clever.”',
        },
        {
          label: 'Fix it and wait',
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
        'Read the page before you sign.',
        'Before Liora will show you anything that matters, there is a page. It is not long. It says what you are allowed to see and what you are not. Most visitors initial it without reading. She has started telling those people the atrium has no tour.',
        {
          label: 'Read it, then ask something',
          reply: 'She watches your eyes move, not your pen. “You read the exception.” The clinical sentence breaks. “Good. Then I can be a person in the next room, not a risk you skipped.”',
        },
        {
          label: 'Sign it and smile',
          reply: '“That was paperwork.” She does not raise her voice. “Intimacy is slower and it has my name in it. You may still have coffee. You may not have the lab.”',
        },
      ),
    },
    {
      id: 'lunch',
      ...woo(
        'Bring lunch',
        'Lunch. No lecture.',
        'Liora eats when the day allows and calls the rest data. A lunch that is just lunch — warm, a little too much, no claim that it will optimize her — is a kind of courtship she does not have a form for. She will try to make it a form. You don’t have to let her.',
        {
          label: 'Talk about anything but work',
          reply: 'She eats, then laughs at herself for checking the clock. “No hypothesis. I keep waiting for one.” She looks at you, briefly unguarded. “This is allowed to be ordinary. I would like another ordinary.”',
        },
        {
          label: 'Explain why it’s good for her',
          reply: 'The fork stops. “I am not a subject at lunch.” She eats the rest in silence that is not unkind. “Ask me what I tasted. Don’t tell me what I needed.”',
        },
      ),
    },
    {
      id: 'cut',
      ...woo(
        'Ask about the sentence she deleted',
        'Ask about the line she cut.',
        'There is a line in her draft she cut because it sounded like a person. She mentioned the cut and then changed the subject with professional speed. Going back to it, gently, is the woo. The result can wait.',
        {
          label: 'Ask what the sentence was',
          reply: 'She says it. It is about being tired and wanting to be accurate anyway. “Don’t put it back in the paper.” A breath. “You can remember that I said it. That is already more record than I planned to allow.”',
        },
        {
          label: 'Offer to put it back in',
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
        'Wash the pot she left.',
        'Service is over and one pot is still in the sink because Rosa fed everyone else first. She will tell you not to touch her kitchen. She will also watch, if you do it right, like a person hoping you can share a room without being hired.',
        {
          label: 'Wash it and put it away',
          reply: 'She leans in the doorway, arms folded, trying not to smile. “You didn’t ask for a lesson. You just did the thing.” She tosses you a towel. “Stay. There’s bread that isn’t for sale.”',
        },
        {
          label: 'Say she works too hard',
          reply: '“I work exactly hard enough.” The smile goes away and then comes back smaller. “The pot is clean. Don’t turn it into a speech about my life. Eat the bread or don’t.”',
        },
      ),
    },
    {
      id: 'truth',
      ...woo(
        'Taste it and tell the truth',
        'Taste it. Tell the truth.',
        'Rosa puts a spoon in your hand and waits. The sauce is almost right and not quite. She can hear a lie the way she can hear a bad pan. Courtship, in this kitchen, is the nerve to say salt.',
        {
          label: 'Say it needs salt',
          reply: 'She tastes, nods, and looks delighted to have been disagreed with. “Yes. You have a mouth. I can court a mouth.” She feeds you the corrected spoon herself, then pretends that was only quality control.',
        },
        {
          label: 'Say it’s perfect',
          reply: '“It isn’t.” She is not wounded. She is bored. “Perfect is what tourists say. If you want to stand in my kitchen, bring a true word.”',
        },
      ),
    },
    {
      id: 'alley',
      ...woo(
        'Walk her to the cab',
        'Walk her out. Don’t make a scene.',
        'The alley is how Rosa leaves when her feet are done and her pride is not. She will accept a person walking with her. She will not accept a scene about how heavy the night was, or how good you are for offering. The cab is the end. The walking is the ask.',
        {
          label: 'Walk her to the cab',
          reply: 'She gets in, then rolls the window down. “You didn’t make it a story.” Honey almost slips out and she lets it. “Come to the market again. Not as help. As you.”',
        },
        {
          label: 'Offer to carry her',
          reply: '“I have feet.” The cab door closes harder than it needed to. Through the glass she mouths, not unkind, “Ask smaller.” You can still see her home. You cannot carry her there.',
        },
      ),
    },
  ],
};

export const GESTURE_MAP = Object.fromEntries(
  Object.entries(GESTURES).flatMap(([womanId, rows]) => rows.map((row) => [`${womanId}:${row.id}`, { ...row, womanId }])),
);
