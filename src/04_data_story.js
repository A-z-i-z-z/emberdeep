/* ================= 04 · DATA: FLOORS, LORE, DIALOGUE, ENDINGS ================= */
const PALS = [
  { floor:'#3a3d44', floorDark:'#2d3036', floorLite:'#474b54', grid:'#22242a', wall:'#4a4f58', wallDark:'#33363d', wallLite:'#5c626b', water:'#27404f', waterLite:'#3a5a6e', stairA:'#26282e', stairB:'#17191e' },
  { floor:'#33413e', floorDark:'#28332f', floorLite:'#3f4f4a', grid:'#1e2825', wall:'#3f4d46', wallDark:'#2c3733', wallLite:'#50605a', water:'#1f3f46', waterLite:'#2f5a63', stairA:'#222d2a', stairB:'#141c1a' },
  { floor:'#413a33', floorDark:'#332d27', floorLite:'#4e463d', grid:'#26211c', wall:'#4f453a', wallDark:'#38312a', wallLite:'#615547', water:'#2c3a34', waterLite:'#3d5046', stairA:'#2b2620', stairB:'#1b1713' },
  { floor:'#453c31', floorDark:'#362f26', floorLite:'#524739', grid:'#28221b', wall:'#554737', wallDark:'#3d3327', wallLite:'#675743', water:'#2e3b3a', waterLite:'#40504e', stairA:'#2e2820', stairB:'#1d1914' },
  { floor:'#3d3844', floorDark:'#302c36', floorLite:'#4a4452', grid:'#232029', wall:'#4a4353', wallDark:'#35303d', wallLite:'#5c5466', water:'#2c3547', waterLite:'#3d4a61', stairA:'#292630', stairB:'#191720' },
  { floor:'#3a2f2a', floorDark:'#2d241f', floorLite:'#473a33', grid:'#211a16', wall:'#4a3a30', wallDark:'#352a22', wallLite:'#5c493b', water:'#33302c', waterLite:'#454138', stairA:'#28201b', stairB:'#181310' },
  { floor:'#2f3547', floorDark:'#252a38', floorLite:'#3a4154', grid:'#1c202c', wall:'#3a4258', wallDark:'#2a3142', wallLite:'#4b5569', water:'#22304a', waterLite:'#314465', stairA:'#232733', stairB:'#151822' },
  { floor:'#3e4441', floorDark:'#313633', floorLite:'#4b524e', grid:'#242826', wall:'#4c544f', wallDark:'#363d39', wallLite:'#5f6862', water:'#2b4040', waterLite:'#3c5857', stairA:'#2a2e2b', stairB:'#1a1d1b' },
  { floor:'#33201a', floorDark:'#271812', floorLite:'#402a22', grid:'#1c110d', wall:'#3f2820', wallDark:'#2d1c15', wallLite:'#523528', water:'#33231c', waterLite:'#453026', stairA:'#241611', stairB:'#150c09' },
];

const FLOORS = [
  { name:'The Pale Cellars', theme:0, w:52, h:40, rooms:[7,9], pool:['rat','zombie','skeleton'], count:9, hazard:'none', boss:null, merchant:null, npc:null,
    arrive:'Cold. The cellars keep the dark the way a jar keeps a fly.' },
  { name:'The Flooded Cisterns', theme:1, w:56, h:42, rooms:[8,10], pool:['slime','bat','zombie'], count:11, hazard:'water', boss:null, merchant:null, npc:null,
    arrive:'Water to the knee. Whatever drowned here stayed drowned — mostly.' },
  { name:'Catacombs of St. Cuthwin', theme:2, w:58, h:44, rooms:[8,10], pool:['skeleton','archer','wraith'], count:12, hazard:'bones', boss:'cantor', merchant:'miren', npc:null,
    arrive:'Ten thousand names, carved small. Someone has been adding to the list.' },
  { name:'Grelld\u2019s Deep Mines', theme:3, w:62, h:46, rooms:[9,11], pool:['bat','ghoul','skeleton'], count:13, hazard:'rubble', boss:'greldmaw', merchant:null, npc:'aldric',
    arrive:'The picks are still embedded in the wall. The wall is still angry.' },
  { name:'The Ruined Chapel', theme:4, w:58, h:44, rooms:[8,10], pool:['cultist','wraith','imp'], count:13, hazard:'none', boss:'vane', merchant:null, npc:null,
    arrive:'Every candle here was lit on purpose. That is the problem.' },
  { name:'The Ashfall Halls', theme:5, w:62, h:46, rooms:[9,11], pool:['imp','hound','sentinel'], count:14, hazard:'lava', boss:'sentinela', merchant:'hob', npc:null,
    arrive:'Ash falls upward. The forges below never cooled; they learned to wait.' },
  { name:'The Drowned Library', theme:6, w:60, h:46, rooms:[8,10], pool:['inkwraith','archer','wraith'], count:14, hazard:'water', boss:'unwritten', merchant:null, npc:null,
    arrive:'Ten thousand confessions, shelved by handwriting. The last shelf is chained.' },
  { name:'The Royal Crypt', theme:7, w:60, h:46, rooms:[9,11], pool:['wight','echoknight','ghoul'], count:14, hazard:'none', boss:'mourner', merchant:null, npc:'queen',
    arrive:'Marble, and worse than marble: patience.' },
  { name:'The Emberheart', theme:8, w:56, h:44, rooms:[7,9], pool:['flamewraith','sentinel','hound'], count:14, hazard:'lava', boss:'hollowking', merchant:null, npc:null,
    arrive:'Heat like a verdict. The Ember is here — and so is what did this to it.' },
];

const KEEPER_WHISPERS = {
  2: 'The water remembers what the fire forgot.',
  3: 'Do not answer the singing. It counts voices, and one is missing.',
  4: 'The mine kept its books. Read nothing aloud.',
  5: 'Here the heretics lit false candles. You are the only true flame in a hundred rooms.',
  6: 'Ash falls upward here. Do not let it settle on you.',
  7: 'Every book in this library is a confession. The last one belongs to the king.',
  8: 'The Queen is still holding the door below. When you pass her, do not look at her hands.',
  9: 'The Ember is not a fire. It is a choice, made long ago. Go and make it again.',
};

const LORE = {
  f1_1:{ t:'A Decree, Sealed', x:'"Let no candle go out beneath the palace, and no lamp above it. Whoever dims Vareth dims its children." — the first decree of Aldric III, printed so many times the ink wore thin.' },
  f1_2:{ t:'The Cellar Ledger', x:'Servants of the keep, listed for the sealing: eleven names, then a twelfth line scratched out so hard the page tore. Someone was not meant to be remembered — or was meant to be found.' },
  f1_3:{ t:'The Lamplighter\u2019s Oath', x:'"I will carry the light down so the light can carry us up." The oath every lamplighter spoke. There were forty. You are the last.' },
  f2_1:{ t:'Drought Edict', x:'The river failed in the third dry year. The crown declared the rain "temporarily misplaced" and taxed every household for lamp oil to compensate.' },
  f2_2:{ t:'Notice of the Oil Tax', x:'POSTED BY ORDER: one measure of flame per hearth, per week. Shortfall will be counted as treason. Citizens are reminded that darkness is also a resource — for those who can afford it.' },
  f2_3:{ t:'The Drowned Chorister', x:'He kept singing through the flood, they said, because the water sang louder. His lungs are full of cistern. His pitch was, reportedly, excellent.' },
  f3_1:{ t:'Consecration of the Ossuary', x:'Blessed be the dead, who keep their appointments. Blessed be the stone, which does not. The consecration was performed by a priest who would not enter the catacombs himself.' },
  f3_2:{ t:'The Banned Hymn', x:'"O Cantor, tune our bones." Struck from every hymnal in Vareth after the singing started. The pages where it stood are worn through — from reading, not from burning.' },
  f3_3:{ t:'The Plague Tally', x:'Year one: forty. Year two: four hundred. Year three: the count stopped, because the living could no longer agree on what counted. The dead, it should be noted, kept perfect records.' },
  f4_1:{ t:'The Mining Charter', x:'Grelld\u2019s Deep, chartered to the Chieftain\u2019s Guild: "dig to the heart of the world, and bring up what the world owes us." The clauses below that line are written in a different hand.' },
  f4_2:{ t:'Wage Ledger, Final Entry', x:'Owed to the crew: nine months. Owed by the crew: nothing. The Chieftain\u2019s final entry reads only: "we will collect in person." The ledger was found in the collapse. Grelld kept his books.' },
  f4_3:{ t:'The Sabotage Order', x:'A royal order, unsigned but initialed: let the shaft fall; the vein must not be seen; blame the mountain. The mountain, characteristically, took the blame personally.' },
  f5_1:{ t:'Ember Heresy, Manifesto', x:'"The Ember does not serve the king. The Ember chooses. We are its alphabet." Vane wrote it beautifully. That was the first mistake; beauty is how it edits you.' },
  f5_2:{ t:'Vane\u2019s Confession', x:'"I took a shard and it showed me the fire before the fire. I understand now why the king feared it: it does not forgive. It only keeps." The confession ends mid-word.' },
  f5_3:{ t:'The List of Burned Books', x:'Every book the chapel burned, catalogued by a clerk who could not bring himself to burn them. Forty-one titles. One is listed twice, as if the clerk were checking whether it still existed.' },
  f6_1:{ t:'Last Shift, Grand Forge', x:'"Furnace three singing again. Master says do not answer it. Master has not slept in nine days. If you are reading this, the hall is ash, and we are the reason the ash is warm." ' },
  f6_2:{ t:'Evacuation Order — Ashfall Halls', x:'All persons leave the hall and seal the door behind them. The Sentinel Prime is to hold the threshold. Note appended in a different hand: "It will not stand down. God help us, it is loyal."' },
  f6_3:{ t:'Sentinel Maintenance Note', x:'Oiled its joints, polished its grief. Directive unchanged: HOLD THE HALL. The machine has held it for two hundred years, in fire, with nothing left to hold it against.' },
  f7_1:{ t:'Library Charter', x:'"Nothing herein shall go unread." A noble rule, broken by every king. The library enforces it in its own way now, with ink that reads back.' },
  f7_2:{ t:'The Last Catalogue', x:'Entered by the head librarian, in a shaking hand: the king came at night, asked for the book that was never written, and waited when we said there is none. We should have said there is none louder.' },
  f7_3:{ t:'The Book Never Written', x:'It is blank, and it has your name on it — no. It has the king\u2019s name, and under it, in smaller letters, the name of whoever reads this next. The pages turn themselves toward the ninth floor.' },
  f8_1:{ t:'The Coronation Gift', x:'The Pale Queen gave her people a ring, not a crown: "wear it together, or not at all." It was melted down during the oil taxes. One ring survived, in a coffret, with a note: "not yet." ' },
  f8_2:{ t:'Sir Corwin\u2019s Vigil', x:'Day 400: the Queen is below; I am below her. Day 900: she stops eating; I stop. Day 1400: we no longer distinguish the vigils. Whoever comes: the door holds because we refuse to be past it.' },
  f8_3:{ t:'The Queen\u2019s Sealing Order', x:'"I will hold the door of my own tomb until the Ember is brought back or the lie is ended, whichever comes first, and I do not care which." She held it. She is still holding it.' },
  f9_1:{ t:'What the Ember Is', x:'Not a flame. A keeping. The first lamplighter did not find fire underground — she gave it her years, and the giving became a place. Vareth burns because someone is still giving.' },
  f9_2:{ t:'The King\u2019s Bargain', x:'Aldric III, afraid of his ending, wrote to the Ember: give me my life back, and I will keep your fire forever. The Ember said: done. He has kept it forever. He is also, in a sense, still paying.' },
  f9_3:{ t:'The Last Lamplighter\u2019s Note', x:'"Whoever reads this — the choice is still open. Relight it, and the kingdom wakes owing nothing. Take it, and burn bright alone. Or give it back to her, and let the queen decide what Vareth owes its own." ' },
};

/* ---------- dialogue scripts ----------
   node: { sp, face, text, choices:[{ t, goto, set, give, take, req, reqItem }] }
   choices with no goto end the script. */
const DIALOG = {
  intro: [
    { sp:'The Keeper', face:'keeper', text:'You came. Good. The last lamplighter — that is you now, whether you asked or not. The stairs do not ask either.' },
    { sp:'The Keeper', face:'keeper', text:'Nine floors down, the Great Ember of Vareth has gone out. When light leaves a place, the dead keep their appointments. You will meet many of them. Be prompt.' },
    { sp:'The Keeper', face:'keeper', text:'Relight the Ember — or learn why it was doused. Both roads pass through the same dark. Choose your hand, and keep it warm.' },
    { sp:'You', face:null, text:'(Choose the hand you will fight with.)', choices:[
      { t:'Take up the sword.', goto:'w' }, { t:'Take up the blades.', goto:'r' }, { t:'Take up the staff.', goto:'m' } ] },
    { id:'w', sp:'The Keeper', face:'keeper', text:'The sword. Good. It was honest work once; be honest work again.', goto:null },
    { id:'r', sp:'The Keeper', face:'keeper', text:'The blades. Good. Thieves at least admit what they want. Go, and want it cleanly.', goto:null },
    { id:'m', sp:'The Keeper', face:'keeper', text:'The staff. Careful. Fire is a language, and it has been listening to the king speak. Do not let it finish his sentence.', goto:null },
  ],
  boss_cantor: [
    { sp:'???', face:null, text:'(The singing stops. Something in the dark clears its throat.)' },
    { sp:'The Bone Cantor', face:null, text:'One voice is missing from my choir. I have been tuning the dark for it, patiently, for a hundred years. Come closer. It is quiet in you.' },
    { sp:'The Bone Cantor', face:null, text:'I will sing you in. You will fit. The choir has room.', choices:[ { t:'Draw steel.', goto:null } ] },
  ],
  boss_greldmaw: [
    { sp:'Grelld Maw', face:null, text:'(The chieftain unfolds from the rubble, pick in hand, ledger in the other.) Nine months owed. I have decided to collect in person.' },
    { sp:'Grelld Maw', face:null, text:'You read my books, little lamplighter. Everyone reads my books. The mountain kept them better than I did.', choices:[ { t:'Steel it is.', goto:null } ] },
  ],
  boss_vane: [
    { sp:'Heresiarch Vane', face:null, text:'Ah. A true flame, walking around loose. Do you know how rare that is? We burned forty-one books to make room for one truth.' },
    { sp:'Heresiarch Vane', face:null, text:'The Ember chose me. It chose you too, once, before it learned better. Let me show you what it chose.', choices:[ { t:'End the sermon.', goto:null } ] },
  ],
  boss_sentinela: [
    { sp:'Ashen Sentinel Prime', face:null, text:'DIRECTIVE: HOLD THE HALL. ELAPSED: 212 YEARS. VIGIL: UNBROKEN. THRESHOLD BREACH DETECTED: YOU.' },
    { sp:'Ashen Sentinel Prime', face:null, text:'I WILL NOT STAND DOWN. I APOLOGIZE. I WILL NOT STAND DOWN.', choices:[ { t:'Fight the machine.', goto:null } ] },
  ],
  boss_unwritten: [
    { sp:'The Unwritten', face:null, text:'(Ten thousand pages turn toward you at once. The silence has a grammar.)' },
    { sp:'The Unwritten', face:null, text:'YOU ARE THE ENTRY I NEVER MADE. THE KING ASKED FOR A BOOK THAT WAS NEVER WRITTEN. I AM THE ANSWER HE DID NOT WANT.', choices:[ { t:'Refuse to be read.', goto:null } ] },
  ],
  boss_mourner: [
    { sp:'Sir Corwin', face:null, text:'(The armor turns. Inside it: nothing, and still someone.) The door holds because we refuse to be past it. You are past it.' },
    { sp:'Sir Corwin', face:null, text:'Then I must finally become the thing I guard against. Forgive the vigils. They are all I learned to be.', choices:[ { t:'Break the vigil.', goto:null } ] },
  ],
  boss_hollowking: [
    { sp:'The Hollow King', face:null, text:'(The heat parts. A figure, crowned in cooled fire, wearing a kingdom like a debt.) Lamplighter. My books said you would come. They are never wrong; they are only slow.' },
    { sp:'The Hollow King', face:null, text:'I did not steal the Ember. I hired it. My life for its fire, forever — and here we are, forever. Shall we settle the account?', choices:[ { t:'Settle it.', goto:null } ] },
  ],
  aldric1: [
    { sp:'Sir Aldric', face:'aldric', text:'(A knight in dented grey, sharpening a blade that isn\u2019t his.) You\u2019re the lamplighter. The Keeper finally sent someone. Good. I have a task, and a debt.' },
    { sp:'Sir Aldric', face:'aldric', text:'When Grelld\u2019s men turned on us, I fled deeper than I should have, and I left my blade in a chest to keep from cutting myself with it. Find it. It belongs above, not down here.' },
    { sp:'Sir Aldric', face:'aldric', text:'Bring it back and I will pay you in my house\u2019s last coin — a ring of my grandmother\u2019s, the Pale Queen\u2019s own grief in gold. It will serve you better than it served me.', choices:[
      { t:'I\u2019ll find your blade.', set:'aldricQuest' }, { t:'Why should I help you?', goto:'why' } ] },
    { id:'why', sp:'Sir Aldric', face:'aldric', text:'Because the dead don\u2019t need help, and I am still deciding whether I\u2019m one of them. Because a ring like that should end up where the light is. Your call, lamplighter.', choices:[ { t:'I\u2019ll find your blade.', set:'aldricQuest' }, { t:'Not yet.', goto:null } ] },
  ],
  aldric2: [
    { sp:'Sir Aldric', face:'aldric', text:'You found it. I can see it from here — I kept it oiled, in the dark, for two hundred years. Some habits are anchors.' },
    { sp:'Sir Aldric', face:'aldric', text:'Take the ring. It was my grandmother\u2019s, and she would have wanted it where the light is going. Go on. The Keeper is impatient, and so, finally, am I.',
      choices:[ { t:'Take the Ring of the Pale Queen.', give:'ringpale', take:'aldricblade', set:'aldricDone' } ] },
  ],
  aldricBusy: [
    { sp:'Sir Aldric', face:'aldric', text:'The blade is in a chest somewhere in this floor — I left it angry, so it will recognize your hands. Search the boxes it would hide in.', goto:null },
  ],
  aldricDone: [
    { sp:'Sir Aldric', face:'aldric', text:'Light be with you, lamplighter. If you see the Queen — tell her the vigils ended. All of them. Including mine.', goto:null },
  ],
  queen1: [
    { sp:'Queen Morwen', face:'queen', text:'(She stands before a door that will not open, and her hands are part of it. She does not turn.) Do not be afraid. I am the door now. I was afraid once; it is administrative.' },
    { sp:'Queen Morwen', face:'queen', text:'My Lament fell from me in the fall — I dropped it so the door would hold. If you find it and sing it at the Emberheart, the choice down there will be cleaner. Yours. All three of them.' },
    { sp:'Queen Morwen', face:'queen', text:'Go. The King is keeping his forever. It is time someone audited the accounts.', goto:null },
  ],
  queen2: [
    { sp:'Queen Morwen', face:'queen', text:'You carry my song. (She is quiet a long moment. The door creaks, gently, like it is leaning.) Then sing it when you reach the heart — not for me. For whichever Vareth you choose to leave standing.' },
    { sp:'Queen Morwen', face:'queen', text:'(She sings, four notes, and the door leans the other way — almost open, almost. "Thank you for coming down," she says. "Everyone else only looked up."', set:'queenSong', goto:null },
  ],
  endingChoice: [
    { sp:'The Keeper', face:'keeper', text:'It is done. The Hollow is hollow at last — and the Ember waits in the dark below his crown, the way it always waited. Not for a king. For a hand.' },
    { sp:'The Keeper', face:'keeper', text:'Relight it, and Vareth wakes owing nothing. Take it, and burn bright, alone, forever. That is the account. Sign it.', choices:[
      { t:'Relight the Ember.', end:'relight' },
      { t:'Take the Light for yourself.', end:'take' },
      { t:'Give the Ember to Morwen — and sing her Lament.', end:'morwen', req:'queenSong', reqItem:'lament' } ] },
  ],
};

const ENDINGS = {
  relight: { title:'THE EMBER RELIGHT', good:true,
    text:'You set your hand into the Ember and it accepts you the way a hearth accepts a stone: without opinion. Nine floors above, candles remember their wax. In the cellars, the pale servants sit down and do not rise. The Queen\u2019s door opens on a room, and a room is allowed to be empty. Vareth wakes in the morning — and the morning is owed to no one. The Keeper\u2019s last words, as the stairs carry you up: "The light is a debt. You paid it forward. That is all anyone ever is."' },
  take: { title:'THE LIGHT TAKEN', good:false,
    text:'You close your hand, and the Ember closes its hand around yours — gladly, it has been waiting to be taken. The dark above you does not end; it reorganizes. You climb, burning, and the kingdom watches a new star indoors. They will tell stories about you: the lamplighter who kept the light for herself. It is true, and it is the only story the Ember does not edit. Somewhere below, a door you did not open stays shut, and two pale hands stay joined, and wait, and do not forgive.' },
  morwen: { title:'THE QUEEN\u2019S CHOICE', good:true,
    text:'You sing the Lament — four notes, and the Ember comes loose from its keeping like a held breath released. You carry it down to Morwen\u2019s hands, and she takes it the way she took the door: for everyone, once. The door opens. The Queen walks out, carrying the light she never gave away, and Vareth\u2019s dead are laid to a wage she can finally afford — rest. The Keeper fades smiling: "So the kingdom is ruled by someone who says no to themselves. History will call this a golden age. I called it Tuesday. She called it home."' },
};