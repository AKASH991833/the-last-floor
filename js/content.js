/* THE LAST FLOOR - story content. Original work. */
(function(global){
'use strict';

var INTRO = [
  {t:'SAGAR KIRAN · SEVENTH FLOOR', s:'Dadar West, Mumbai · 3:12 AM'},
  {t:'You wake on the floor of a flat that is not yours.', s:'The lights have been out for a long time. Your head is wet.'},
  {t:'You remember your name. You do not remember the last three hours.', s:''}
];

var CLUES = {
  helmet:{ title:'A hard hat, cracked', journal:'A yellow hard hat by the door of 703. The strap is snapped. Someone went down hard here.',
    text:'A yellow hard hat, split along the crown. The name sticker is half peeled: <em>VERMA</em>. Inside the band there is a smear of something dark that has dried. It is your size. You put it on and your hands will not stop shaking.' },
  notice:{ title:'Notice from Deshmukh Realtors', journal:'The building was emptied for redevelopment. Every flat vacated, except one.',
    text:'<em>NOTICE.</em> All members of Sagar Kiran CHS are directed to vacate by 20 November for demolition. Flats 701 to 706 stand vacated. Flat 704 (Smt. Kulkarni) remains occupied pending court order. Supply of electricity and water to the building will be discontinued from 21 November. — Deshmukh Realtors, for the Developer.' },
  kulkarni:{ title:'Flat 704', journal:'Mrs. Kulkarni never left. Her oxygen machine stopped when the power did.',
    text:'A chair by the window, a blanket folded on the arm. An oxygen concentrator, its green light dead. On the table, a letter in a shaking hand: <em>Rohan, they are switching the lights off on Tuesday. I have told them I am not going. If your office gives you leave, come. If not, do not worry about your mother.</em> The envelope was never posted.' },
  badge:{ title:'Contractor ID', journal:'A lanyard on the stair landing. The photograph is your face.',
    text:'A lanyard, half under the fire extinguisher. The card says <em>ARJUN VERMA — DESHMUKH REALTORS — ELECTRICAL</em>. The photograph is three years old and you are smiling in it. The card is clipped to a toolbox with the lock cut open, and inside the toolbox every cable end is fresh and bright where it was sheared.' },
  log:{ title:'The watchman\u2019s log', journal:'Yusuf wrote it down. The last entry names you.',
    text:'A register in a plastic cover, water-swollen. Twenty-two years of entries in the same careful hand. The last one: <em>21 Nov, 11:40 pm. Lights gone. Verma sahab said ten minutes only, sirf wiring. 11:55 heard 704 calling. Could not get up the stairs, my leg. 12:20 went to look. She was gone. God forgive me. God forgive us both.</em>' }
};

var ITEMS_READ = {
  chair:{ who:'', text:'Mrs. Kulkarni\u2019s chair faces the window. From here you can see the sea between two buildings. Someone sat in this chair every evening for thirty years and looked at that gap.' },
  photo:{ who:'', text:'A framed photograph on the shelf: a woman in a blue saree, a boy in a school uniform, a man with a moustache. The glass has a crack across the boy\u2019s face. Nobody packed it. Nobody came for it.' },
  water:{ who:'', text:'A sealed one-litre bottle of water, still cool. You put it in your jacket.' },
  medicine:{ who:'', text:'A strip of painkillers in a steel box, half used. You take it. Somebody downstairs is going to need these.' },
  lift:{ who:'', text:'The lift doors are parted an inch. You put your hand in the gap and feel nothing but air and the smell of old grease. Somewhere below, a counterweight is hanging still. Whatever happened here, the lift was already dead when it happened.' },
  fire:{ who:'', text:'The fire escape door on the landing is chained, and the chain is new. The paint on the links is still bright. Somebody did not want anyone going out this way.' },
  terrace:{ who:'', text:'The terrace door. A padlock, new, with a brass keyhole. The paint around the frame has been scratched away in a small arc, the way a key gets used a hundred times.' },
  cabin:{ who:'', text:'The watchman\u2019s cabin: a plastic chair, a transistor radio, a bottle of water, a first-aid box, and a leg that is not set right.' },
  stairsdown:{ who:'', text:'The stairs go down into water at the third floor. Somebody has wedged the fire door open with a brick, and the brick is new.' },
  drum:{ who:'', text:'Six drums of copper cable, stripped and coiled, stacked in the corner of 705 and covered with a bedsheet. This is not salvage. This is a man\u2019s whole year of work.' },
  bed:{ who:'', text:'A mattress on the floor with a blanket still holding the shape of someone who slept here last night. Not a resident. Somebody has been living in this flat since the building emptied.' }
};

var NPC = {
  name:'YUSUF',
  first:{
    who:'A VOICE IN THE DARK',
    line:'Stop. Stop there. Who is it? Put your light down.',
    next:'seen'
  },
  seen:{
    who:'YUSUF',
    line:'You came up the stairs like a man who knows the building. Oh. Oh, it is you.',
    choices:[
      {text:'Do I know you?', goto:'dontknow'},
      {text:'I need the roof key.', goto:'keyfirst'},
      {text:'There is a woman in 704. Is she all right?', goto:'kulkarni'}
    ]
  },
  dontknow:{
    who:'YUSUF',
    line:'You do not know me.\n\nTwenty-two years I sit in that cabin and every month a man comes with a lanyard and a toolbox. Last week the company sent a new one. He had your face. He did not say his name, he only said, \u2018ten minutes, sirf wiring.\u2019\n\nSo do not tell me you do not know me.',
    choices:[
      {text:'I hit my head. I remember nothing after eleven.', goto:'honest'},
      {text:'You are mistaken. I have never been in this building.', goto:'lie'}
    ]
  },
  keyfirst:{
    who:'YUSUF',
    line:'The roof. Everybody wants the roof.\n\nThere is a man in 705 who wants the roof too, and he has been up and down those stairs all night with a bolt cutter in his hand. I am not giving a key to a stranger while that one is awake.',
    choices:[
      {text:'Then tell me who I am.', goto:'dontknow'},
      {text:'What man?', goto:'cutter'}
    ]
  },
  kulkarni:{
    who:'YUSUF',
    line:'Kulkarni madam.\n\nShe is not all right. She has not been all right for three weeks.\n\nI could not get up the stairs. My leg went in the dark on the first night and I have been sitting in that cabin like a dog ever since. I heard her calling. I heard her stop calling.',
    choices:[
      {text:'Who switched the power off?', goto:'honest'},
      {text:'I am sorry.', goto:'sorry'}
    ]
  },
  sorry:{
    who:'YUSUF',
    line:'Sorry. Yes. Everybody is sorry after.',
    next:'ask'
  },
  honest:{
    who:'YUSUF',
    line:'\u2026You are telling me the truth. I can hear it, God help me.\n\nThen hear this. The company man came at eleven with a torch and a cutter. He said the supply goes off tonight, the demolition starts Monday, and if the old woman in 704 will not leave then that is the court\u2019s problem, not ours.\n\nAt twenty to twelve the whole building went dark. He was on this floor when it went. I heard his boots on the landing afterwards, running.\n\nAnd then I heard nothing at all from 704.',
    next:'ask'
  },
  lie:{
    who:'YUSUF',
    line:'\u2026Fine. A stranger.\n\nThen a stranger can find his own way to the roof.\n\nBut I will tell you what I know, because there is a boy in 705 with a cutter and I do not want to be the only one in this building who knows it.',
    next:'ask'
  },
  cutter:{
    who:'YUSUF',
    line:'Salim. He was the watchman before me, before the society threw him out for drinking. Now he strips the copper out of the walls for the kabadiwala and sleeps in 705.\n\nHe cut the fire escape chain on the landing so nobody leaves that way. He does not want witnesses on the roof.\n\nIf he finds you, he will not talk.',
    next:'ask'
  },
  ask:{
    who:'YUSUF',
    line:'My leg is broken and my water is finished.\n\nIf you are going up, do one thing for me first.',
    choices:[
      {text:'[Give him the water]', goto:'water', if:'hasWater'},
      {text:'[Give him the painkillers]', goto:'pills', if:'hasMeds'},
      {text:'I do not have anything for you.', goto:'nokey'}
    ]
  },
  water:{
    who:'YUSUF',
    line:'\u2026Thank you. Thank you, beta.',
    effect:'trust+',
    next:'key'
  },
  pills:{
    who:'YUSUF',
    line:'Two of these and I will sleep like a rich man.\u2026Thank you.',
    effect:'trust+',
    next:'key'
  },
  nokey:{
    who:'YUSUF',
    line:'Then go and look at 704 with your own eyes. Then come back and tell me what you see.\n\nAnd keep your light low. He is awake.',
    next:'close'
  },
  key:{
    who:'YUSUF',
    line:'Take the key. It is on the hook behind you.\n\nGo up. Light the flare on the parapet, the fire brigade will see it from Gokhale Road.\n\nAnd Verma sahab if you get down from this building alive, you will go to her son. His name is in that letter. You will tell him what his mother was doing when the lights went out, and you will not make it kind.',
    effect:'giveKey',
    next:'close'
  },
  softened:{
    who:'YUSUF',
    line:'You went into 704.\n\nI heard the door. I heard you stand in there a long time.\n\nSo tell me the truth, and then I will give you the key, and after that I do not care what you do with it.',
    choices:[
      {text:'I cut the power. It was me.', goto:'confess'},
      {text:'I do not remember. But I think it was me.', goto:'confess'}
    ]
  },
  confess:{
    who:'YUSUF',
    line:'Twenty-two years I have opened that gate at six in the morning and said good morning to that woman.\n\nTake the key. Go up. And when the fire brigade comes, do not run. If you run, I will tell them your name myself.',
    effect:'giveKey',
    next:'close'
  },
  again:{
    who:'YUSUF',
    line:'You are still here.\n\nThe key is on the hook. The flare is on the parapet. Go.',
    choices:[
      {text:'What happens to you?', goto:'yusuf_stay'},
      {text:'[Go up to the roof]', goto:'close'}
    ]
  },
  yusuf_stay:{
    who:'YUSUF',
    line:'Me? I sit here. If the fire brigade comes, I tell them everything, and then I go and see a doctor about this leg.\n\nI am too old to run down seven floors in the dark. But I am not too old to tell the truth about it.',
    next:'close'
  }
};

var OBJECTIVES = {
  start:'Find out where you are.',
  firstclue:'Search the flat. Five things here do not belong.',
  findnpc:'Someone is breathing behind the stairwell door.',
  talk:'Talk to the man in the cabin.',
  hunt:'It heard you. Get out of the light and hide.',
  roof:'The key is yours. Seven floors up is the roof.',
  final:'Decide what you are going to do.'
};

var ENDINGS = {
  dawn:{
    kicker:'ENDING ONE OF TWO',
    title:'DAWN',
    body:'The flare goes up over Dadar like a small red sun, and for the first time in three weeks the roof of Sagar Kiran has a light on it. The fire brigade reaches the seventh floor at 4:40 AM with a ladder and two torches. They find you on the parapet with a hard hat in your hands. They find Yusuf in his cabin with a broken leg and a register in a plastic cover. They find Mrs. Kulkarni in 704, in her chair by the window, exactly where she has been for three weeks.<br><br>The building comes down in March, on a Monday, in the daylight, the way it should have happened the first time. You are not there for it. You are at a police station on Gokhale Road, telling a tired man with a register of his own exactly what you were paid to do on the night of the twenty-first, and what you did not do afterwards.'
  },
  lastfloor:{
    kicker:'ENDING TWO OF TWO',
    title:'THE LAST FLOOR',
    body:'You do not light the flare.<br><br>You give Yusuf the key and you tell him to go up, light it himself, and tell them everything, including your name. Then you go back down.<br><br>Seven floors, one torch, a bolt cutter somewhere in the dark and a man who does not want witnesses. You reach the meter room at 4:20 AM. The main breaker is a big iron thing with a handle like a train signal. It has not been touched in three weeks. You put both hands on it and you pull.<br><br>Every bulb in Sagar Kiran comes on at once, all seven floors, the stairwell, the lobby, the dead green light on an oxygen concentrator in 704. From the street it looks like the building has woken up.<br><br>That is how they find her. That is how they find you. In the morning there are eleven people in that stairwell, and not one of them is a ghost.'
  }
};

var ENDING_CARDS = {
  dawn:function(s){ return [
    ['CLUES FOUND', s.clues + ' / 5'],
    ['YUSUF', s.trust > 0 ? 'TOLD YOU EVERYTHING' : 'TOLD YOU ONLY HALF'],
    ['TIME ON THE FLOOR', s.timeStr],
    ['CAUGHT BY SALIM', s.caught + (s.caught === 1 ? ' TIME' : ' TIMES')]
  ];},
  lastfloor:function(s){ return [
    ['CLUES FOUND', s.clues + ' / 5'],
    ['YUSUF', 'SENT UP WITH THE TRUTH'],
    ['TIME ON THE FLOOR', s.timeStr],
    ['CAUGHT BY SALIM', s.caught + (s.caught === 1 ? ' TIME' : ' TIMES')]
  ];}
};

var CAPTURE_LINES = [
  'A hand closes on your collar and the floor goes out from under you. When you wake up you are back where you started, and your torch is dead again.',
  'The bolt cutter comes down on the rail beside your head. He drags you back down the corridor and leaves you in the dark. You come round on the same floorboards as before.',
  'Something hits the back of your skull, soft and heavy. The last thing you hear is a man breathing through his mouth. You wake up in 703 again.'
];

var HIDE_LINES = ['You pull the cupboard door shut. Through the gap you can see a torch beam sweep the room and stop on the wall above your head.','You fold yourself behind the cot. Footsteps come in, circle once, and go out.'];

global.Story = {INTRO:INTRO, CLUES:CLUES, READS:ITEMS_READ, NPC:NPC, OBJECTIVES:OBJECTIVES,
  ENDINGS:ENDINGS, ENDING_CARDS:ENDING_CARDS, CAPTURE_LINES:CAPTURE_LINES, HIDE_LINES:HIDE_LINES};
})(window);
