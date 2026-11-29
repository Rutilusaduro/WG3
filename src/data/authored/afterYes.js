const TAGS = ['embarrassed', 'denial', 'pride', 'hunger', 'dependency', 'defiance'];

function line(id, phase, tag) {
  return OPEN[id][phase][tag];
}

const OPEN = {
  mira: {
    dating: {
      embarrassed: 'She is your girlfriend and she is already regretting the word out loud. The cardigan is buttoned to her throat. “Don’t narrate the date. Just be on it.”',
      denial: 'Girlfriend, she said, and now she is explaining the evening as research. “It’s a café. I’m not different. Sit before I edit the invitation.”',
      pride: 'She keeps the word girlfriend like a line she finally let stand. The cardigan is off one shoulder on purpose. “Look, then. This is the date. Don’t shrink it.”',
      hunger: 'She kisses you hello and is already hungry, stomach answering before the menu. “Girlfriend includes feeding me. Don’t make me ask like it’s a plot.”',
      dependency: 'She saved the steady stool again and hates how much she needed you to arrive. “You’re late by four minutes. I counted. Don’t be proud of that.”',
      defiance: 'She is your girlfriend and she will not be managed for it. “I picked the hour. You don’t get to improve the plan. Sit.”',
    },
    partner: {
      embarrassed: 'Home has not made her braver about being seen. She meets you with the cardigan closed and her eyes already apologizing. “Don’t do the fond look. Just come in.”',
      denial: 'She talks about the evening as an errand you happen to share. The softness at her waist is not, she insists, the subject. “We’re going out. That’s the whole sentence.”',
      pride: 'She dresses like your partner and lets the knit lose on purpose. “You live with this. Tonight you get to be seen with it. Don’t you dare be shy.”',
      hunger: 'She has been hungry since the afternoon and waited because you were the plan. A hand on her stomach, unembarrassed. “Partner includes the tart. Start there.”',
      dependency: 'The key is yours and she still watches the door until you use it. “I can do the evening alone. I didn’t want to. Don’t make me say that twice.”',
      defiance: 'Living together did not give you the schedule. She has her coat on already. “I said seven. My body isn’t a reason to leave earlier. Move.”',
    },
  },
  sable: {
    dating: {
      embarrassed: 'She let you be her girlfriend’s date and the gold is steadier than her mouth. “Don’t look sorry for the booth. I chose it. Sit where the room can see you choose me back.”',
      denial: 'She calls the night a booking, not a date, while her hip already takes the seat she saved. “The club is busy. I am exactly the same. You’re at my table. That’s all.”',
      pride: 'Girlfriend, said where the staff could hear, and she is shining. The dress is losing at the waist and she has decided that is the look. “Be proud or go home.”',
      hunger: 'She is hungry in the middle of being adored and will not pretend otherwise. “Order before you flirt. I can do both. The kitchen cannot read your mind.”',
      dependency: 'The booth was held. She will not say she was waiting. The gold ticks when you sit. “You’re here. Good. Don’t make me ask the rope to do that twice.”',
      defiance: 'She will be your girlfriend in public and she will not be handled. “If you shush the room, you can leave with it. I invited them to look.”',
    },
    partner: {
      embarrassed: 'Even a partner can flush when the dress gives up a button at her own table. She catches it, late. “Fix the gold. Don’t fix your face. I’m still the host.”',
      denial: 'She speaks of the reservation, not of the belly that now is the reservation. “We have a table. I didn’t change. You know where to sit.”',
      pride: 'Your partner, and she introduces you that way before she introduces the wine. The lap is deliberate. “This is the life. Don’t you arrive smaller than it.”',
      hunger: 'She has been tasting all day and is still honestly hungry for you and for dinner. “Partner is not a diet. Feed the table, then be charming.”',
      dependency: 'The rope knows your name because she told it to. She hates the tenderness of that and does it anyway. “You’re on the list. Don’t be late enough that I notice.”',
      defiance: 'Living in your rooms did not make her quiet. She is dressed for the club, belly and gold and all. “We are going out. I am not a secret you keep at home.”',
    },
  },
  june: {
    dating: {
      embarrassed: 'She said yes to being your girlfriend and is now furious at her own ears for going red. “Don’t fuss. The truck’s unlocked. That’s the date.”',
      denial: 'She calls it a patrol you happen to be on. Her stomach is none of your business, she says, buckling in. “We’re driving. Don’t make it a feeling.”',
      pride: 'Girlfriend, said once, like a trail marker. She leaves the flannel open and doesn’t take it back. “You can look. Then you can be useful. Both.”',
      hunger: 'She packed too much food and will pretend it was for the ridge. “Eat. I’m hungry and I’m not saying it prettier than that.”',
      dependency: 'She waited at the gate an extra ten minutes and will deny the count. “You showed up. Good. Don’t need a speech. Get in.”',
      defiance: 'She is your girlfriend and the route is still hers. “I picked the road. You don’t get to shorten it because you like me.”',
    },
    partner: {
      embarrassed: 'Home is easier than the truck, and she hates that you can see that. Boots by the door, face turned away. “Don’t narrate the morning. Just come with me.”',
      denial: 'She talks about the gate schedule, not about sharing a bed or a belly that no longer buttons. “Work. You’re driving. That’s the arrangement.”',
      pride: 'She kisses you like a person who lives here and then puts her hand on her stomach without apologizing. “This is the job and the life. Keep up.”',
      hunger: 'Breakfast was not enough and she is annoyed at her own stomach for telling you. “There’s more in the tin. Partner doesn’t mean I skip meals.”',
      dependency: 'The passenger seat is yours now. She checked that the latch you fixed still holds. “I can go alone. I want you in the truck. Don’t get weird about it.”',
      defiance: 'She will not let living together turn the ridge into your idea. “My route. Your company. If those get confused, you can stay home.”',
    },
  },
  liora: {
    dating: {
      embarrassed: 'She wrote “girlfriend” in no notebook and is blushing anyway. The coat is buttoned. “This is a date. I consented to the word. Don’t observe me while I use it.”',
      denial: 'She frames the evening as a walk between data, not a change in status. “We are going to dinner. I am not a different system. Please sit.”',
      pride: 'She says girlfriend cleanly, once, and lets the coat stay open over the truth of her waist. “Accurate. I’d rather be seen correctly than tasteful.”',
      hunger: 'The date has a hypothesis and her stomach has already rejected it. “I’m hungry. That is allowed to be the agenda. Feed me, then we can talk.”',
      dependency: 'She checked the time you would arrive and is angry at the relief. “You are on time. Thank you. Don’t make me say I was watching the door.”',
      defiance: 'Girlfriend is not a permission slip. She has the evening planned and will not be rearranged. “I chose the hour. My body is not a reason to cancel.”',
    },
    partner: {
      embarrassed: 'She lives with you and still hates being watched while she dresses. The clip is in. The coat does not quite meet. “Don’t annotate it. Just be ready.”',
      denial: 'She calls the shared evening a schedule overlap. The belly in her lap is, she says, unchanged. “We have a reservation. That is the fact.”',
      pride: 'Partner, logged and wanted. She lets you see the size before you leave the apartment. “This is the record. You may look. Then take me to dinner.”',
      hunger: 'She waited to eat with you and is now precise about being famished. “The protocol can wait. My stomach cannot. That is not a metaphor.”',
      dependency: 'Your key works and she still listens for it. “I can spend an evening alone. I prefer this one with you. Don’t require the confession twice.”',
      defiance: 'Sharing a home is not shared authority. She is dressed and impatient. “I said when. Don’t manage the night because you love me.”',
    },
  },
  rosa: {
    dating: {
      embarrassed: 'She called you her girlfriend to a cook and is now pink about it. “Don’t repeat it at the pass. Just taste this and stay.”',
      denial: 'She says the extra plate was for the line, not for a date. Her hip finds yours anyway. “Eat. I’m not making a speech. I’m cooking.”',
      pride: 'Girlfriend, said with a spoon in her hand, and she wants the room to hear it. The apron is losing and she doesn’t retie it. “Look at me, then eat what I made.”',
      hunger: 'She has been tasting all service and is still honestly empty. “I’m hungry. Date me and feed me. Those are the same kitchen.”',
      dependency: 'She saved the crisp edge and will pretend it was an accident if you don’t arrive. “You’re here. Good. I don’t like holding a plate for a maybe.”',
      defiance: 'She is your girlfriend and the menu is still hers. “You don’t get to order for me. Sit. I’ll point.”',
    },
    partner: {
      embarrassed: 'Home has flour on your table and she is shy about how much of the kitchen she brought with her. “Don’t tease. Just eat. I live here. That’s enough scene.”',
      denial: 'She talks about dinner, not about the way her stomach meets the counter she now shares. “It’s food. We’re partners. Don’t narrate the fit.”',
      pride: 'She cooks in your kitchen like a woman who intends to be seen. Partner, belly, and the good pan. “This is the life. Taste it before you get sentimental.”',
      hunger: 'She fed you and forgot herself until her stomach complained. “Honey. The pot is for both of us. Don’t let me skip.”',
      dependency: 'The alley cab is a habit now, and she waits for your arm without calling it need. “Walk me. I can go alone. I want the company.”',
      defiance: 'Living together didn’t hand you the spoon. She tastes, frowns, salts. “My kitchen, even in your rooms. You can help. You don’t get to direct.”',
    },
  },
};

export const DATE_OPENERS = OPEN;

export const SUGGESTIONS = {
  mira: {
    library: 'Come to the late carrel with me. I’m your girlfriend, not a chapter, and I still want the quiet stacks. Say yes or say you’re working.',
    bakery: 'The bakery that knows my name has a table that still fits if we go before the rush. I want the evening. Don’t make me narrate why.',
    fitting: 'I have to face a mirror and I would rather face it with you in the room. Not a rescue. Just come, and don’t laugh.',
    couch: 'My couch, your evening, no thesis. If you’re going to be the person I text, be the person who shows up.',
  },
  sable: {
    dance: 'There’s a song I want you in the room for. Girlfriend is a small word and I intend to wear it where the floor can see. Come.',
    penthouse: 'The booth is too public and the rope is too loud. Come upstairs. I want you where I don’t have to perform the wanting.',
    shoot: 'A camera, a dress, and you not telling me to be smaller. If you can do that, the afternoon is yours.',
    immersion: 'Stay for the long set. I don’t want a guest. I want the person I’m actually dating in the dark with me.',
  },
  june: {
    lake: 'The lake loop is short enough that I won’t pretend it’s a patrol. Come if you want the girlfriend version of the ridge. No fuss.',
    cabin: 'Cabin, not the gate. I want a fire and you and no hikers. Say yes before I decide that was too much sentence.',
    supply: 'Supply run. You can lift or you can ride. I’d like the company. Don’t call it a date where the crew can hear.',
    porch: 'Porch after the gate closes. I’ll have coffee. You can have the other chair. That’s the invitation.',
  },
  liora: {
    'trial-dinner': 'I made a reservation under my name and I would like you in the other chair. Girlfriend is the accurate word. Dinner is the method.',
    'overnight-obs': 'The lab is quiet after nine. I consented to wanting you there. Come, and don’t turn it into a finding.',
    apartment: 'My apartment, not the atrium. I want an evening with no badge on the table. If you can leave the protocol at the door, say yes.',
    protocol: 'There is a page I want you to read with me, and then I want dinner. The order matters. So do you.',
  },
  rosa: {
    lesson: 'Come before service and I’ll teach you the mole. Girlfriend gets the spoon. Tourists don’t. Say you’re coming.',
    tasting: 'I need a true mouth at the pass tonight. Also I want you there. Those can be the same visit.',
    sunday: 'Sunday pot. The cooks know your name now, which is your fault and my happiness. Come eat.',
    catering: 'A job off-site and a long table. I want you in the van, not as staff. As mine. Don’t make it complicated.',
  },
};

export function openerFor(womanId, phase, tag) {
  if (!TAGS.includes(tag)) return '';
  return line(womanId, phase, tag) || '';
}
