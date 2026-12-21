'use strict';
/* Orbit Hold - small version: 3 sectors, 6 towers x3 tiers + Prime merge, ground/air enemies, 2 abilities. Offline, no account. */
const W = 360, H = 600, START_LIVES = 20;

const LEVELS = [
  { name:'Landing Dock', sub:'Learn the basics', waves:8, hp:.8, gold:300, hue:210,
    paths:[[[-20,60],[310,60],[310,160],[50,160],[50,260],[310,260],[310,360],[50,360],[50,460],[230,460],[230,570]]],
    pads:[[100,110],[190,110],[270,110],[100,210],[190,210],[270,210],[100,310],[190,310],[270,310],[100,410],[190,410],[150,515]] },
  { name:'Ring Corridor', sub:'Longer lanes, tighter slots', waves:10, hp:1.0, gold:380, hue:280,
    paths:[[[-20,80],[180,80],[180,200],[300,200],[300,340],[60,340],[60,470],[250,470],[250,570]]],
    pads:[[100,410],[260,270],[140,140],[220,140],[190,510],[120,300],[240,380],[60,40],[220,430],[30,120],[30,490],[270,160],[290,510],[150,380],[30,320],[330,360],[120,40],[330,180]] },
  { name:'Twin Gate', sub:'Two entrances, one core', waves:12, hp:1.0, gold:450, hue:160,
    paths:[[[-20,70],[120,70],[120,200],[180,260],[180,420],[180,570]], [[380,70],[240,70],[240,200],[180,260],[180,420],[180,570]]],
    pads:[[170,200],[140,290],[140,360],[140,430],[140,500],[60,110],[300,110],[200,160],[60,30],[300,30],[140,550],[80,160]] }
];

/* hits: which layers a tower can shoot. type: damage type. ap: armor piercing. */
LEVELS.push({ name: 'Glacier Mir', sub: 'Frozen platforms, frost storms', waves: 8, hp: 1, gold: 300, hue: 195, paths: null, pads: null, bossM: .85, g0: 12, hazard: 'frost', bossSkin: 'icebreaker', bossElem: 'ice',
  pool: ['frostdrone', 'rimewing', 'swarm', 'stalker', 'shield', 'bomber', 'glacier'], poolIntro: { frostdrone: [0, 1], rimewing: [0, 2], swarm: [1, 1], stalker: [2, 1], shield: [4, 1], bomber: [6, 1], glacier: [7, 1] } });
LEVELS.push({ name: 'Cinder Moon', sub: 'Lava vents, overheating towers', waves: 8, hp: 1, gold: 300, hue: 18, paths: null, pads: null, bossM: 1.0, g0: 13, hazard: 'heat', bossSkin: 'magmabreaker', bossElem: 'fire',
  pool: ['emberdrone', 'cinderwing', 'swarm', 'stalker', 'shield', 'bomber', 'magmabrute'], poolIntro: { emberdrone: [0, 1], cinderwing: [0, 2], swarm: [1, 1], stalker: [2, 1], shield: [4, 1], bomber: [6, 1], magmabrute: [7, 1] } });
LEVELS.push({ name: 'Stormwatch', sub: 'Lightning strikes, knocked-out towers', waves: 8, hp: 1, gold: 300, hue: 212, paths: null, pads: null, bossM: 1.0, g0: 10, hazard: 'storm', bossSkin: 'stormbreaker', bossElem: 'storm',
  pool: ['voltdrone', 'stormwing', 'swarm', 'stalker', 'shield', 'bomber', 'thunderbrute'], poolIntro: { voltdrone: [0, 1], stormwing: [0, 2], swarm: [1, 1], stalker: [2, 1], shield: [4, 1], bomber: [6, 1], thunderbrute: [7, 1] } });
LEVELS.push({ name: 'Gale Reach', sub: 'Twisters, dizzy towers', waves: 8, hp: 1, gold: 300, hue: 165, paths: null, pads: null, bossM: 1.0, g0: 6, hazard: 'gale', bossSkin: 'galebreaker', bossElem: 'wind',
  pool: ['galedrone', 'galewing', 'swarm', 'stalker', 'shield', 'bomber', 'gustbrute'], poolIntro: { galedrone: [0, 1], galewing: [0, 2], swarm: [1, 1], stalker: [2, 1], shield: [4, 1], bomber: [6, 1], gustbrute: [7, 1] } });
LEVELS.push({ name: 'Solspire', sub: 'Solar flares, blinded towers', waves: 8, hp: 1, gold: 300, hue: 45, paths: null, pads: null, bossM: 1.0, g0: 10, hazard: 'flare', bossSkin: 'dawnbreaker', bossElem: 'light',
  pool: ['glintdrone', 'sunwing', 'swarm', 'stalker', 'shield', 'bomber', 'radiantbrute'], poolIntro: { glintdrone: [0, 1], sunwing: [0, 2], swarm: [1, 1], stalker: [2, 1], shield: [4, 1], bomber: [6, 1], radiantbrute: [7, 1] } });
LEVELS.push({ name: 'Umbral Deep', sub: 'Void haze, half-blind towers', waves: 8, hp: 1, gold: 300, hue: 275, paths: null, pads: null, bossM: 1.0, g0: 10, hazard: 'haze', bossSkin: 'abyssbreaker', bossElem: 'void',
  pool: ['riftdrone', 'voidwing', 'swarm', 'stalker', 'shield', 'bomber', 'umbrabrute'], poolIntro: { riftdrone: [0, 1], voidwing: [0, 2], swarm: [1, 1], stalker: [2, 1], shield: [4, 1], bomber: [6, 1], umbrabrute: [7, 1] } });
const TOWERS = {
  fire:    { name:'Flame',   icon:'🔥', cost:125, range:54,  dmg:4,  rate:.3,  col:'#ff7a2a', hits:['ground'],       type:'fire',      ap:0, burn:5, locked:1, desc:'Ground only. A flame stream that sets enemies on fire. Burn ignores armor and stacks 3 times.', strong:'armored brutes, groups', weak:'short range, nothing against flyers' },
  pulse:   { name:'Pulse',   icon:'🔵', cost:55,  range:64,  dmg:6,  rate:1.0,  col:'#6fe3ff', hits:['ground','air'], type:'energy',    ap:0, aoe:1, desc:'Sends out a shockwave that hits EVERY enemy in range, ground and air.', strong:'crowds, swarms, scouts', weak:'armor, shields' },
  rail:    { name:'Rail',    icon:'➖', cost:105, range:130, dmg:60, rate:1.5, col:'#ffffff', hits:['ground'],       type:'kinetic',   ap:6, desc:'Ground only. Long range, pierces armor.', strong:'brutes, stalkers', weak:'swarms, air (cannot hit)' },
  missile: { name:'Missile', icon:'🚀', cost:110, range:84,  dmg:27, rate:1.4, col:'#ff9a4a', hits:['ground'],       type:'explosive', ap:0, splash:36, desc:'Ground only. Blast hits groups.', strong:'swarms, groups', weak:'brutes, air (cannot hit)' },
  flak:    { name:'Flak',    icon:':flak:', cost:100, range:92,  dmg:14, rate:.7,  col:'#ffcf6b', hits:['air'],          type:'explosive', ap:0, splash:30, desc:'Air only. Bursts shred flyers.', strong:'scouts, bombers, boss', weak:'ground (cannot hit)' },
  cryo:    { name:'Cryo',    icon:'❄️', cost:90,  range:66,  dmg:9,  rate:1,   col:'#9fd8ff', hits:['ground','air'], type:'cold',      ap:0, slow:.32, locked:1, desc:'Slows everything near it and shoots ice shards. 3 hits freeze an enemy; the next hit shatters it for +50%.', strong:'setting up big hits, fast enemies', weak:'low damage on its own' },
  beam:    { name:'Beam',    icon:'🔆', cost:150, range:92,  dmg:22, rate:.1,  col:'#ff7ae6', hits:['ground','air'], type:'energy',    ap:3, locked:1, desc:'Locks on with a continuous beam that grows stronger the longer it holds a target.', strong:'bosses, brutes, shields', weak:'swarms (one target)' },
  gravity: { name:'Gravity', icon:'🌀', cost:125, range:72,  dmg:0,  rate:1,   col:'#7b8cff', hits:['ground','air'], type:'gravity',   ap:0, locked:1, pull:16, desc:'Pulls enemies backward and slows them. Bosses resist.', strong:'holding crowds in a kill zone', weak:'does no damage' },
  harvest: { name:'Harvester', icon:':harvest:', cost:100, range:0, dmg:0, rate:99, col:'#ffc83a', hits:[], type:'economy', ap:0, harvest:24, locked:1, desc:'Does no damage. After every wave it pays you energy. Greedy early, risky late: it takes a pad a gun could use. Hazards can knock it offline. Max 3 per sector.', strong:'building up your economy early', weak:'does nothing for defense' },
  siphon:  { name:'Siphon',  icon:':siphon:', cost:130, range:70,  dmg:8,  rate:.9,   col:'#b07aff', hits:['ground','air'], type:'energy',    ap:6, drain:7, locked:1, desc:'Lays a draining void curse on one enemy: damage over time that ignores armor. An enemy that dies cursed bursts and hurts the ones around it.', strong:'armored brutes, bunched enemies', weak:'slow to start, one target at a time' },
  prism:   { name:'Prism',   icon:':prism:', cost:140, range:78,  dmg:18, rate:1.1,  col:'#ffe9a0', hits:['ground','air'], type:'energy',    ap:2, pierce:1, locked:1, desc:'Fires a dazzling beam that pierces in a line and hits every enemy along it, ground and air.', strong:'columns of enemies, shields', weak:'enemies spread out' },
  wind:    { name:'Cyclone', icon:'🌪', cost:115, range:62,  dmg:3,  rate:3.2,  col:'#8fe8d0', hits:['ground','air'], type:'kinetic',   ap:0, push:16, locked:1, desc:'Blasts a gust that shoves every enemy in range backward and chips them, ground and air. Bosses resist.', strong:'buying time, fast flyers', weak:'low damage on its own' },
  gatling: { name:'Gatling', icon:'🔫', cost:95,  range:70,  dmg:3.6, rate:.12, col:'#ffd27a', hits:['ground','air'], type:'kinetic',   ap:0, locked:1, desc:'A rotary gun that sprays thousands of small shots at ground and air. Armor shrugs it off.', strong:'swarms, scouts, unarmored enemies', weak:'armored brutes, shields' },
  stun:    { name:'EMP',     icon:'📡', cost:120, range:60,  dmg:0,  rate:5.0,  col:'#7fd0ff', hits:['ground','air'], type:'energy',    ap:0, stun:1.3, locked:1, desc:'Sends out an EMP pulse that freezes every enemy in range in place for a moment, ground and air. Bosses resist.', strong:'holding crowds for your other towers', weak:'does no damage by itself' },
  tesla:   { name:'Arc',     icon:':arc:', cost:150, range:64,  dmg:15, rate:1.0, col:'#c28bff', hits:['ground','air'], type:'electric',  ap:0, chain:3, desc:'Lightning jumps between enemies, ground and air. Each jump hits 20% weaker.', strong:'shields, swarms', weak:'boss, brutes' }
};
/* elements: each element beats its opposite. Elemental enemies take +50% from the opposite element, -50% from their own. */
const ELEMS = { fire: { n: 'Fire', ic: '🔥', opp: 'ice' }, ice: { n: 'Ice', ic: '❄', opp: 'fire' }, storm: { n: 'Storm', ic: '⛈', opp: 'wind' }, wind: { n: 'Wind', ic: '🌪', opp: 'storm' }, light: { n: 'Light', ic: '☀', opp: 'void' }, void: { n: 'Void', ic: '🌀', opp: 'light' } };
TOWERS.fire.elem = 'fire'; TOWERS.missile.elem = 'fire'; TOWERS.flak.elem = 'wind'; TOWERS.cryo.elem = 'ice'; TOWERS.tesla.elem = 'storm'; TOWERS.beam.elem = 'light'; TOWERS.gravity.elem = 'void'; TOWERS.stun.elem = 'storm'; TOWERS.wind.elem = 'wind'; TOWERS.prism.elem = 'light'; TOWERS.siphon.elem = 'void';
TOWERS.tesla.locked = 1;
const KINDS = ['pulse', 'rail', 'missile', 'flak', 'cryo', 'tesla', 'beam', 'gravity', 'fire', 'stun', 'wind', 'gatling', 'prism', 'siphon', 'harvest'];
const LOADOUT_N = 6;
const avail = () => {
  let u = KINDS.filter(k => !TOWERS[k].locked || prog.tw[k] || OPEN_ALL);
  if (typeof CUR !== 'undefined' && CUR && CUR.only) return u.filter(k => CUR.only.includes(k));
  if (u.length > LOADOUT_N) { const lo = (prog.loadout || []).filter(k => u.includes(k)); u = lo.length === LOADOUT_N ? lo : u.slice(0, LOADOUT_N); }
  return u;
};
const TAG = k => TOWERS[k].harvest ? 'Economy' : TOWERS[k].hits.length === 2 ? 'Ground+Air' : TOWERS[k].hits[0] === 'air' ? 'Air only' : 'Ground only';

/* air: flies (only 'air' towers hit it). armor: flat damage cut per hit. mods: damage type multipliers. intro: [sector, wave] it first appears. */
const ENEMY = {
  drone:  { name:'Drone',     hp:32,   sp:40, gold:4,   leak:1,  col:'#ff6b8b', cost:4,   air:false, armor:0, mods:{},                                  intro:[0,1], note:'Basic ground robot.' },
  scout:  { name:'Wasp Scout',hp:16,   sp:78, gold:3,   leak:1,  col:'#ffd24a', cost:3,   air:true,  armor:0, mods:{},                                  intro:[0,2], note:'FLYING and fast. Only Pulse, Arc and Flak can hit air.' },
  swarm:  { name:'Swarm Bug', hp:10,   sp:55, gold:2,   leak:1,  col:'#7dff9a', cost:2,   air:false, armor:0, mods:{ explosive:1.5, electric:1.3 },     intro:[1,2], note:'Many tiny bugs. Weak to Missile and Arc.' },
  stalker:{ name:'Stalker',   hp:70,   sp:62, gold:6,   leak:1,  col:'#b88bff', cost:6,   air:false, armor:1, mods:{ kinetic:1.3, explosive:.85 },      intro:[3,1], note:'Fast armored ground hunter. Rail hits it hard.' },
  shield: { name:'Shield Walker',hp:120,sp:30,gold:9,   leak:2,  col:'#6fb7ff', cost:9,   air:false, armor:0, mods:{ energy:.5, electric:1.6 },         intro:[5,1], note:'Energy shield blocks Pulse. Weak to Arc.' },
  bomber: { name:'Bomber',    hp:170,  sp:26, gold:12,  leak:2,  col:'#ff9a4a', cost:12,  air:true,  armor:3, mods:{ explosive:1.3, energy:.85 },       intro:[7,1], note:'FLYING and armored. Use Flak.' },
  brute:  { name:'Brute',     hp:300,  sp:22, gold:22,  leak:3,  col:'#ff8a3a', cost:22,  air:false, armor:5, mods:{ explosive:.7, kinetic:1.4 },       intro:[10,3], note:'Heavy armor shrugs off weak hits. Use Rail.' },
  boss:   { name:'Dreadnought',hp:2300,sp:18, gold:170, leak:10, col:'#ff3b6b', cost:140, air:true,  armor:4, mods:{ electric:.8, explosive:1.2 },      intro:[999,1], note:'BOSS. Flying! Bring Flak.' }
};
ENEMY.frostdrone = { name: 'Frost Drone', hp: 34, sp: 40, gold: 5, leak: 1, col: '#9fe0ff', cost: 5, air: false, armor: 0, mods: {}, intro: [999, 1], elem: 'ice', note: 'A drone armored in ice. Fire (Missile) melts it; ice barely scratches it.' };
ENEMY.rimewing = { name: 'Rime Wing', hp: 18, sp: 78, gold: 4, leak: 1, col: '#cfeeff', cost: 4, air: true, armor: 0, mods: {}, intro: [999, 1], elem: 'ice', note: 'FLYING and fast, made of ice. Flak and Pulse can hit it.' };
ENEMY.glacier = { name: 'Glacier Brute', hp: 320, sp: 22, gold: 24, leak: 3, col: '#8fd0ff', cost: 24, air: false, armor: 4, mods: { explosive: .9, kinetic: 1.3 }, intro: [999, 1], elem: 'ice', note: 'Heavy ice armor. Rail pierces it; Fire (Missile) does extra damage.' };
ENEMY.emberdrone = { name: 'Ember Drone', hp: 36, sp: 40, gold: 5, leak: 1, col: '#ff9a3a', cost: 5, air: false, armor: 0, mods: {}, intro: [999, 1], elem: 'fire', note: 'A drone glowing with molten cracks. Ice (Cryo) hits it hard; fire barely scratches it.' };
ENEMY.cinderwing = { name: 'Cinder Wing', hp: 20, sp: 80, gold: 4, leak: 1, col: '#ffb060', cost: 4, air: true, armor: 0, mods: {}, intro: [999, 1], elem: 'fire', note: 'FLYING and fast, wreathed in embers. Flak and Pulse can hit it.' };
ENEMY.magmabrute = { name: 'Magma Brute', hp: 340, sp: 21, gold: 26, leak: 3, col: '#ff7a2a', cost: 26, air: false, armor: 4, mods: { explosive: .9, kinetic: 1.3 }, intro: [999, 1], elem: 'fire', note: 'Cooled-rock armor over molten fury. Rail pierces it; Ice does extra damage.' };
ENEMY.voltdrone = { name: 'Volt Drone', hp: 34, sp: 42, gold: 5, leak: 1, col: '#7fd0ff', cost: 5, air: false, armor: 0, mods: {}, intro: [999, 1], elem: 'storm', note: 'A drone crackling with static. Wind (Flak) hits it hard; storm barely scratches it.' };
ENEMY.stormwing = { name: 'Storm Wing', hp: 22, sp: 84, gold: 4, leak: 1, col: '#a8e0ff', cost: 4, air: true, armor: 0, mods: {}, intro: [999, 1], elem: 'storm', note: 'FLYING and very fast, edged in lightning. Flak and Pulse can hit it.' };
ENEMY.thunderbrute = { name: 'Thunder Brute', hp: 330, sp: 21, gold: 26, leak: 3, col: '#5aa8ff', cost: 26, air: false, armor: 3, mods: { energy: .7, kinetic: 1.2 }, intro: [999, 1], elem: 'storm', note: 'Capacitor plating soaks up energy. Rail pierces it; Flak blasts it for extra.' };
ENEMY.galedrone = { name: 'Gale Drone', hp: 30, sp: 46, gold: 5, leak: 1, col: '#8fe8d0', cost: 5, air: false, armor: 0, mods: {}, intro: [999, 1], elem: 'wind', note: 'A fast rotor drone that rides the wind. Storm (Arc, EMP) hits it hard; wind barely scratches it.' };
ENEMY.galewing = { name: 'Gale Wing', hp: 22, sp: 80, gold: 4, leak: 1, col: '#bff5e6', cost: 4, air: true, armor: 0, mods: {}, intro: [999, 1], elem: 'wind', note: 'FLYING and very fast, a kite of cream and teal. Pulse and Arc can hit it; Flak is wind and hits it softly.' };
ENEMY.gustbrute = { name: 'Gust Brute', hp: 320, sp: 22, gold: 26, leak: 3, col: '#d8b070', cost: 26, air: false, armor: 3, mods: { kinetic: 1.1 }, intro: [999, 1], elem: 'wind', note: 'Turbine-armored walker. Rail pierces it; storm towers hit it extra hard.' };
ENEMY.glintdrone = { name: 'Glint Drone', hp: 34, sp: 44, gold: 5, leak: 1, col: '#ffe9a0', cost: 5, air: false, armor: 0, mods: {}, intro: [999, 1], elem: 'light', note: 'A drone of mirrored plates. Void (Gravity) hits it hard; light barely scratches it.' };
ENEMY.sunwing = { name: 'Sun Wing', hp: 22, sp: 84, gold: 4, leak: 1, col: '#fff1b0', cost: 4, air: true, armor: 0, mods: {}, intro: [999, 1], elem: 'light', note: 'FLYING and very fast, a mirror-winged sunburst. Flak and Pulse can hit it.' };
ENEMY.radiantbrute = { name: 'Radiant Brute', hp: 330, sp: 21, gold: 26, leak: 3, col: '#ffd24a', cost: 26, air: false, armor: 3, mods: { energy: .75, kinetic: 1.2 }, intro: [999, 1], elem: 'light', note: 'Mirror armor reflects beams. Rail pierces it; the void hurts it most.' };
ENEMY.riftdrone = { name: 'Rift Drone', hp: 36, sp: 42, gold: 5, leak: 1, col: '#b07aff', cost: 5, air: false, armor: 0, mods: {}, intro: [999, 1], elem: 'void', note: 'A drone of black glass around a violet core. Light (Beam, Prism) hits it hard; the void barely scratches it.' };
ENEMY.voidwing = { name: 'Void Wing', hp: 22, sp: 82, gold: 4, leak: 1, col: '#c9a0ff', cost: 4, air: true, armor: 0, mods: {}, intro: [999, 1], elem: 'void', note: 'FLYING and very fast, a manta of black glass. Flak and Pulse can hit it.' };
ENEMY.umbrabrute = { name: 'Umbra Brute', hp: 340, sp: 21, gold: 26, leak: 3, col: '#8a5ad0', cost: 26, air: false, armor: 4, mods: { energy: .8, kinetic: 1.2 }, intro: [999, 1], elem: 'void', note: 'Obsidian armor with a void core. Rail pierces it; light hurts it most.' };
const EH = { riftdrone: 30, voidwing: 30, umbrabrute: 54, glintdrone: 30, sunwing: 30, radiantbrute: 54, galedrone: 30, galewing: 30, gustbrute: 54, voltdrone: 30, stormwing: 30, thunderbrute: 54, emberdrone: 30, cinderwing: 30, magmabrute: 54, frostdrone: 30, rimewing: 30, glacier: 54, drone: 30, scout: 30, swarm: 22, stalker: 34, shield: 42, bomber: 60, brute: 54, boss: 96 };
const MUZ = { harvest: [0, -.42], siphon: [0, -.42], prism: [0, -.4], wind: [0, -.42], gatling: [.45, 0], stun: [0, -.42], fire: [.45, 0], beam: [.42, 0], gravity: [0, -.4], pulse: [0, -.4], rail: [.42, -.04], missile: [.34, -.1], flak: [0, -.46], cryo: [0, -.42], tesla: [0, -.46] };


/* ---------- story ---------- */
const SPEAK = { vey: { name: 'Keeper Vey', img: 'u_vey' }, solene: { name: 'Dr. Solene Marr', img: 'u_solene' }, wynn: { name: 'Captain Wynn Aldous', img: 'u_wynn' }, ione: { name: 'Chief Ione Vael', img: 'u_ione' }, bruck: { name: 'Foreman Bruck', img: 'u_bruck' }, mira: { name: 'Mira', img: 'u_mira' }, nine: { name: 'Nine', img: 'u_nine' }, quill: { name: 'Quill', img: 'u_quill' }, oru: { name: 'Warden Oru', img: 'u_oru' } };
const WORLDS = [
  { lv: 0, name: 'Hold Academy', tag: 'The Exam', planet: 'u_planet_academy', pos: [48, 81], tower: 'gatling',
    intro: [['nine', 'Welcome to the Hold Academy, Cadet {c}. I am Nine. I have trained every defender you have ever heard of, and a few you have not.'], ['nine', 'Today is your exam. Build towers on the glowing hexes, send the waves, and do not let anything touch the core.'], ['nine', 'Ground enemies walk. Air enemies fly. Not every tower can hit both, so read the little tags.']],
    win: ['nine', 'Passed. Do not let it go to your head. It will anyway. Take the Gatling from the armory: it is loud, it is fast, and it is not subtle. Orders just arrived: the Halcyon Ring is under attack. Pack a bag. '],
    lose: ['nine', 'Failed? Nobody fails the exam, they just take it twice. Again.'], reward: null },
  { lv: 1, name: 'Halcyon Ring', tag: 'Orbital habitat', planet: 'u_planet_halcyon', pos: [72, 62],
    intro: [['quill', 'Quill here, Halcyon Ring maintenance. The bombers showed up an hour ago and my coffee is still warm. Please hurry.'], ['nine', 'Bombers fly and wear armor, Cadet {c}. Flak is your friend. So is Arc against shields.']],
    win: ['quill', 'The ring is saved! I owe you a drink, or an upgrade. I made you three things: the Repair Pulse for emergencies, a prototype Beam Prism tower, and a little Harvester that quietly pays you back after every wave. Do not ask where I got the crystal.'], tower: ['beam', 'harvest'],
    lose: ['quill', 'Hang on, I will patch the hull. Want to try again?'], reward: 'repair' },
  { lv: 2, name: 'Gatefall', tag: 'Twin gates', planet: 'u_planet_gate', pos: [28, 25],
    intro: [['oru', 'Two gates, one core, and nowhere to sit down. Welcome to Gatefall.'], ['nine', 'They arrive from both sides and meet at the core. Cover both lanes, Cadet {c}.']],
    win: ['oru', 'Both gates held. Take the Overcharge: every tower fires faster for a short while. And take this Gravity Well. It does not hurt anything. It simply makes them late.'], tower: 'gravity',
    lose: ['oru', 'The gates are patient. So are we. Again.'], reward: 'over' }
];
WORLDS.push({ lv: 3, name: 'Glacier Mir', tag: 'Expansion · Ice', planet: 'u_planet_glacier', pos: [72, 26], paid: true, price: 3.99, freeLv: 3, elem: 'ice', tower: 'cryo',
  intro: [['mira', 'Mira, station chief. Welcome to Glacier Mir, where the thermostat is a rumour. When a frost storm rolls through, it freezes a turret solid mid-shot, and I get to stand there and watch.'], ['nine', 'Ice enemies shrug off ice and fear fire, Cadet {c}. Missile is a fire tower: it burns them, and the storms cannot freeze it. If a tower does freeze, tap it and pay for a thaw. Pride is not worth a wave.']],
  win: ['mira', 'Listen to that. Nothing. No storms, no scrabbling, just the pipes ticking as they warm up. I had forgotten how good that sounds. Take the Cryo tower. It is the cold, but on our side this time. Try not to cuddle it.'],
  lose: ['mira', 'The cold won that round. It always does the first time. Pour something hot and go again.'], reward: null });
WORLDS.push({ lv: 4, name: 'Cinder Moon', tag: 'Expansion · Fire', planet: 'u_planet_cinder', pos: [26, 8], paid: true, price: 3.99, freeLv: 3, elem: 'fire', tower: 'fire',
  intro: [['bruck', 'Foreman Bruck, Cinder Moon smelter. Welcome to the one place in the system where the floor is also the problem. The vents blow on a rhythm. Anything standing near one gets cooked stiff, so do not stand near one. I will say that again louder if you forget.'], ['nine', 'Fire enemies shrug off fire and fear ice, Cadet {c}. Cryo hits them for extra, and ice towers are immune to the vents. The vents are marked on the map and they erupt on a rhythm. Learn the rhythm.']],
  win: ['bruck', 'Quiet. Do you hear that? That is the sound of nobody\'s boots melting. Take the Flame Spire. We used it for welding. It is still welding, mostly enemies to the floor.'],
  lose: ['bruck', 'The moon won. The moon usually does. Splash some water on your face and go again.'], reward: null });
WORLDS.push({ lv: 5, name: 'Stormwatch', tag: 'Expansion · Storm', planet: 'u_planet_storm', pos: [28, 61], paid: true, price: 3.99, freeLv: 3, elem: 'storm', tower: ['tesla', 'stun'],
  intro: [['ione', 'Chief Ione Vael, Stormwatch Station. Today\'s forecast: lightning, followed by more lightning, with a short lull while it reloads. The rods on this plateau pull the strikes in close. When one lands on a tower it knocks the whole thing offline. Do not take it personally. It is weather.'], ['nine', 'Storm machines shrug off storm and fear wind, Cadet {c}. Flak is wind, and it will shred them. Strikes are announced by a marker on the ground. Read the sky, then move or cover the tower.']],
  win: ['ione', 'Clear skies. First time in nine years I have heard this plateau go quiet. Take the Arc coil and the EMP pylon. Both are grounded, both are loud, and neither one minds the weather. I would give you my umbrella too, but a strike took it in spring.'],
  lose: ['ione', 'The storm took the plateau. It does that. Reset the rods, dry your boots, and go again.'], reward: null });
WORLDS.push({ lv: 6, name: 'Gale Reach', tag: 'Expansion · Wind', planet: 'u_planet_gale', pos: [28, 43], paid: true, price: 3.99, freeLv: 3, elem: 'wind', tower: 'wind',
  intro: [['wynn', 'Captain Wynn Aldous, Gale Reach Skyport. The locals call it the Reach because the wind reaches for everything that is not bolted down. A twister will come through. It will not break your towers. It will pick them up, set them down facing the wrong way, and leave them dizzy. Dizzy towers do not shoot.'], ['nine', 'Wind machines laugh at wind and fear storm, Cadet {c}. Arc and the EMP pylon are storm. Flak is wind, so go easy on it here. The twister is announced by a marker on the ground. Move your attention, not your towers.']],
  win: ['wynn', 'Calm air. I have not seen the windsock hang straight in thirty years. Take the Cyclone. It pushes things the way the wind has been pushing me my whole life, and it does it on purpose, which is the only difference.'],
  lose: ['wynn', 'The Reach won. It usually does. Pick up your tools, tie down what you can, and go again.'], reward: null });
WORLDS.push({ lv: 7, name: 'Solspire', tag: 'Expansion · Light', planet: 'u_planet_sol', pos: [72, 44], paid: true, price: 3.99, freeLv: 3, elem: 'light', tower: 'prism',
  intro: [['solene', 'Doctor Solene Marr, Solspire Array. Good news: free power for a thousand years. Bad news: free power also means a solar flare sweeps across the field every so often and cooks anything that cannot take the glare. I wear sunglasses. Your towers do not have any.'], ['nine', 'Light machines shrug off light and fear the void, Cadet {c}. The Gravity well is void, so make it earn its keep. Beam and Prism feed on light and are immune to the flares. The flare route is drawn on the ground before it fires.']],
  win: ['solene', 'Sunset! Do you know how rarely I get to say that here? Take the Prism. It catches light, bends it, and sends it down a line of things I would rather not meet. I call that recycling.'],
  lose: ['solene', 'The sun won this round. It has had a lot of practice. Go again.'], reward: null });
WORLDS.push({ lv: 8, name: 'Umbral Deep', tag: 'Expansion · Void', planet: 'u_planet_void', pos: [72, 9], paid: true, price: 3.99, freeLv: 3, elem: 'void', tower: 'siphon',
  intro: [['vey', 'Keeper Vey, Umbral Deep. The cartographers marked this place unremarkable and then stopped coming back. The dark here is not empty. It gathers, and where it gathers, your towers go half blind. Do not argue with it. Break the crystal at its heart and it lets go.'], ['nine', 'Void machines shrug off the void and fear light, Cadet {c}. Beam and Prism see straight through the dark. When a haze settles, tap the crystal at its heart. It pays you in energy and the haze breaks.']],
  win: ['vey', 'Light, at last. I had forgotten the color of my own hands. Take the Siphon. It lays a quiet curse on one enemy and the curse does the rest. I was never fond of it. I am very glad you are.'],
  lose: ['vey', 'The dark kept the field. It is patient, so be patient with yourself. Again.'], reward: null });
const TWTXT = { harvest: 'Harvester (does no damage; pays you energy after every wave; max 3 per sector).', siphon: 'Siphon tower (a draining void curse that ignores armor and bursts when the enemy dies).', prism: 'Prism tower (a dazzling beam that pierces in a line and hits every enemy along it).', wind: 'Cyclone tower (a gust that shoves every enemy in range backward, ground and air).', gatling: 'Gatling (a rotary gun that sprays small shots at ground and air).', stun: 'EMP tower (freezes every enemy in range for a moment, ground and air).', tesla: 'Arc tower (lightning that jumps between enemies, ground and air).', fire: 'Flame tower (a flame stream that sets ground enemies on fire; burn ignores armor and stacks).', cryo: 'Cryo tower (slows and shoots ice shards; three hits freeze an enemy and the next hit shatters it).', tesla: 'Arc tower (lightning that jumps between enemies).', beam: 'Beam Prism tower (a continuous beam that grows stronger the longer it holds a target).', gravity: 'Gravity Well tower (pulls enemies back and slows them).' };
const REWARDS = { repair: 'Repair Pulse (wrench button): restores 5 lives, once per level.', over: 'Overcharge (bolt button): towers fire 50% faster for 8 seconds.' };
const RANKS = [[0, 'Cadet'], [1, 'Defender'], [8, 'Guardian'], [16, 'Warden'], [26, 'Commander']];
const rankOf = () => { const pts = totalCleared(); let r = RANKS[0][1]; RANKS.forEach(x => { if (pts >= x[0]) r = x[1]; }); return r; };
const QUIPS = { vey: ['The dark is quieter now. It is thinking.', 'Light is only a loud kind of absence of dark. Keep it loud.', 'I counted the stars once. Then I stopped, for my own good.', 'Well struck. The Deep noticed.'], solene: ['Gorgeous. Absolutely gorgeous. Mind the glare.', 'Free power and free chaos. It is a package deal.', 'I have burned my eyebrows off twice. Worth it.', 'Light is just patience that moves fast.'], wynn: ['Smooth air. Do not get used to it.', 'That twister had your name on it. It is still looking.', 'I have flown through worse. I was younger and it was stupider.', 'Tie it down or lose it. Same rule as marriage.'], ione: ['That one was meant for you. The rod took it. You are welcome.', 'Quietest forecast I have ever filed.', 'The rods are singing. That means we are winning.', 'Struck twice in my life. Do not recommend it.'], bruck: ['Not a single boot melted. I am going to tell everyone.', 'That is the quietest the smelter has been since the day we built it.', 'Hot work, clean finish. Take the rest of the shift off.', 'The vents are sulking. Good.'], mira: ['The pipes are ticking again. That is the sound of winning.', 'Frost: nothing. Mira: one. Do not tell the frost.', 'Station is warm, tea is hot. You are officially a hero.', 'Another platform saved. I am putting it on the fridge.'], nine: ['Clean work. Do not look so surprised.', 'Efficient. I am almost impressed.', 'Another one down. The core remains unbothered.', 'You are getting good at this, which is inconvenient for me.'], quill: ['Hull is holding! That was lovely.', 'You are a lifesaver. Literally. Station-wise.', 'I will put a sticker on your file.', 'No leaks. I checked twice.'], oru: ['The gates are quiet again.', 'Patience and good aim. Both useful.', 'Well held.', 'The road thanks you, in its way.'] };

/* ---------- levels: 10 per world, generated; 3 difficulty tiers ---------- */
// STORE_LIVE = running inside the phone app (or ?store=sim in a browser to preview the store screens). In store mode ?unlock, ?rp, ?demo, ?lvl do nothing.
// OB_TESTER is set only by tester.js, which exists ONLY in the internal tester APK (never in a store build): it keeps the phone app behaving like the web test build.
const OB_TESTER = !!window.OB_TESTER;
const STORE_LIVE = (!OB_TESTER && !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) || /[?&]store=sim/.test(location.search);
const SHOP_OFF = STORE_LIVE && !!window.ABShopOff;   // phone app with no store key yet: no shop, no prices, no paid worlds shown
const QS = STORE_LIVE ? '' : location.search;
const LPW = 10, OPEN_ALL = /[?&]unlock=1/.test(QS) || window.OB_TESTER === 'unlock';
// tier tuning knobs: extra level difficulty, extra enemy-type variety (worlds with pools), enemy HP growth per wave
const TOFF = [0, 3, 5], TPOOL = [0, 1, 2], TSLOPE = [.32, .35, .42];
const TIERS = [{ n: 'Normal', hp: 1, gold: 1, budget: 1, sp: 1 }, { n: 'Hard', hp: 1.45, gold: .92, budget: 1.2, sp: 1.08 }, { n: 'Nightmare', hp: 2.0, gold: .85, budget: 1.45, sp: 1.2 }];
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rr = (rng, a, b) => a + (b - a) * rng();
function serp(n, rng, wide) {
  const ys = []; for (let i = 0; i < n; i++) ys.push(Math.round(70 + i * (410 / (n - 1))));
  const pts = [[-20, ys[0]]]; let right = true;
  for (let i = 0; i < n; i++) { const x = right ? Math.round(rr(rng, wide ? 250 : 288, 326)) : Math.round(rr(rng, wide ? 30 : 42, wide ? 110 : 72)); pts.push([x, ys[i]]); if (i < n - 1) pts.push([x, ys[i + 1]]); right = !right; }
  const last = pts[pts.length - 1]; last[0] = Math.max(70, Math.min(290, last[0])); pts.push([last[0], 572]);
  return [pts];
}
function spiral(rng, mirror) {
  const j = () => Math.round(rr(rng, -6, 6)), x2 = 250 + j(), x3 = 110 + j(), y2 = 140 + j(), y3 = 460 + j(), y4 = 220 + j();
  let p = [[-20, 60], [320, 60], [320, 540], [40, 540], [40, y2], [x2, y2], [x2, y3], [x3, y3], [x3, y4], [180, y4], [180, y4 + 112]];
  if (mirror) p = p.map(q => [360 - q[0], q[1]]);
  return [p];
}
function dual(rng) {
  const y1 = Math.round(rr(rng, 60, 95)), x1 = Math.round(rr(rng, 90, 140)), ym = Math.round(rr(rng, 180, 230)), cx = 180;
  return [[[-20, y1], [x1, y1], [x1, ym], [cx, ym + 60], [cx, 572]], [[380, y1], [360 - x1, y1], [360 - x1, ym], [cx, ym + 60], [cx, 572]]];
}
function ladder(rng) {
  const ya = Math.round(rr(rng, 70, 100)), yb = Math.round(rr(rng, 340, 380)), xa = Math.round(rr(rng, 280, 320)), xb = Math.round(rr(rng, 40, 80)), yc = yb + 110;
  return [[[-20, ya], [xa, ya], [xa, 210], [180, 210], [180, 572]], [[380, yb], [xb, yb], [xb, yc], [180, yc], [180, 572]]];
}
function genPaths(w, i, rng) {
  switch (i) {
    case 0: return serp(3, rng, false);
    case 1: return serp(4, rng, false);
    case 2: return serp(5, rng, false);
    case 3: return spiral(rng, w % 2 === 1);
    case 4: return dual(rng);
    case 5: return serp(4, rng, true);
    case 6: return ladder(rng);
    case 7: return spiral(rng, w % 2 === 0);
    case 8: return dual(rng);
    default: return serp(6, rng, i === 9);
  }
}
function autoPads(paths, count, rng) {
  const segs = []; paths.forEach(P => { for (let i = 1; i < P.length; i++) segs.push([P[i - 1], P[i]]); });
  const dseg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy; let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy)); };
  const dist = p => { let m = 1e9; for (const sg of segs) m = Math.min(m, dseg(p, sg[0], sg[1])); return m; };
  const S = []; segs.forEach(([a, b]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.floor(l / 6)); for (let k = 0; k <= n; k++) S.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
  const core = paths[0][paths[0].length - 1], cands = [];
  for (let x = 26; x <= 334; x += 8) for (let y = 26; y <= 574; y += 8) { const d = dist([x, y]); if (d >= 33 && d <= 52 && Math.hypot(x - core[0], y - core[1]) > 40) cands.push([x, y]); }
  const cov = new Array(S.length).fill(0), out = [];
  for (let k = 0; k < count; k++) {
    let best = null, bg = -1;
    for (const c of cands) {
      if (out.some(o => Math.hypot(o[0] - c[0], o[1] - c[1]) < 44)) continue;
      let g = 0, all = 0; for (let i = 0; i < S.length; i++) { if (Math.hypot(S[i][0] - c[0], S[i][1] - c[1]) <= 80) { all++; if (cov[i] < 2) g++; } }
      const sc = g + .02 * all + rng() * .5; if (sc > bg) { bg = sc; best = c; }
    }
    if (!best) break; out.push(best);
    for (let i = 0; i < S.length; i++) if (Math.hypot(S[i][0] - best[0], S[i][1] - best[1]) <= 80) cov[i]++;
  }
  return out;
}
function pickVents(pads, paths, rng) {
  const core = paths[0][paths[0].length - 1], out = [];
  const score = pads.map((p, k) => [k, pads.filter((q, j) => j !== k && Math.hypot(q[0] - p[0], q[1] - p[1]) <= 78).length + rng() * .9]).filter(x => Math.hypot(pads[x[0]][0] - core[0], pads[x[0]][1] - core[1]) >= 60).sort((a, b) => b[1] - a[1]);
  for (const [k] of score) { if (out.length >= 3) break; if (out.some(o => Math.hypot(pads[o][0] - pads[k][0], pads[o][1] - pads[k][1]) < 110)) continue; out.push(k); }
  return out;
}
// jagged ice shards scattered off the lane and clear of pads: tap one to shatter it for energy; it regrows later
function pickShards(pads, paths, rng, n, keep) {
  const S = []; paths.forEach(P => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.floor(l / 8)); for (let k = 0; k <= m; k++) S.push([a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m]); } });
  const out = (keep || []).slice(), res = [], lane = (x, y) => S.reduce((m, q) => Math.min(m, Math.hypot(q[0] - x, q[1] - y)), 1e9);
  for (let tries = 0; tries < 1200 && res.length < n; tries++) {
    const p = pads[Math.floor(rng() * pads.length)]; let q = null, d = 1e9; for (const c of S) { const dd = Math.hypot(c[0] - p[0], c[1] - p[1]); if (dd < d) { d = dd; q = c; } }
    if (!q || d < 38) continue;
    const off = Math.max(21, Math.min(28, d - 22)), a = Math.atan2(q[1] - p[1], q[0] - p[0]) + (rng() - .5) * .7, x = p[0] + Math.cos(a) * off, y = p[1] + Math.sin(a) * off;
    if (x < 14 || x > 346 || y < 24 || y > 580 || lane(x, y) < 22 || pads.some(o => Math.hypot(o[0] - x, o[1] - y) < 22 + (o === p ? 0 : 6)) || out.some(o => Math.hypot(o[0] - x, o[1] - y) < 40)) continue;
    const sh = [x, y, .85 + rng() * .35, rng() * 100]; out.push(sh); res.push(sh);
  }
  return res;
}
function stormStep(dt) {
  for (let i = G.ores.length - 1; i >= 0; i--) if (G.clock - G.ores[i].born > G.ores[i].life) G.ores.splice(i, 1);
  G.lsT -= dt;
  if (G.lsT <= 0) {
    G.lsT = Math.max(6, (14 - CUR.idx * .5) * [1, .85, .7][TIER]) * (.85 + Math.random() * .3);
    const P = PADS(), prey = G.towers.filter(t => TOWERS[t.kind].elem !== 'storm'), pad = prey.length && Math.random() < .7 ? prey[Math.floor(Math.random() * prey.length)].pad : Math.floor(Math.random() * P.length);
    if (!(CUR.vents && CUR.vents.includes(pad))) {
      const p = P[pad]; G.ls.push({ x: p[0], y: p[1], t: 1.6, pad });
      for (const t of G.towers) { const q = P[t.pad]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) <= 40 && TOWERS[t.kind].elem !== 'storm' && !(t.frz > 0)) t.warnH = 1.6; }
      if (!G.hzSeen) { G.hzSeen = true; flash('⛈ Lightning warning!'); }
    }
  }
  for (let i = G.ls.length - 1; i >= 0; i--) {
    const k = G.ls[i]; k.t -= dt; if (k.t > 0) continue; G.ls.splice(i, 1);
    const pts = [[k.x + (Math.random() - .5) * 30, -30]]; for (let j = 1; j < 7; j++) pts.push([k.x + (Math.random() - .5) * 26, -30 + (k.y + 30) * j / 7]); pts.push([k.x, k.y]);
    G.fx.push({ k: 'bolt', pts, t: 0 }); G.shake = Math.max(G.shake, .5); SFX.play('thunder'); burst(k.x, k.y, 20, '#cfeaff', 120, .6, 2.4, true);
    for (const t of G.towers) { const q = PADS()[t.pad]; if (Math.hypot(q[0] - k.x, q[1] - k.y) <= 40 && TOWERS[t.kind].elem !== 'storm') { t.frz = [2.8, 3.6, 4.4][TIER]; t.hzMax = t.frz; t.fzKind = 'shock'; t.warnH = 0; crumb('struck ' + t.kind); } }
    for (const e of G.enemies) { const q = ePos(e); if (Math.hypot(q[0] - k.x, q[1] - k.y) <= 44) e.stun = Math.max(e.stun || 0, 1); }
    if (G.ores.length < 3) { const a = Math.random() * 6.283, ox = Math.max(16, Math.min(344, k.x + Math.cos(a) * 30)), oy = Math.max(30, Math.min(570, k.y + Math.sin(a) * 30)); G.ores.push({ x: ox, y: oy, born: G.clock, life: 10, im: 'p_cell', col: '90,190,255' }); if (!G.oreTip0) { G.oreTip0 = true; flash('Power cells drop where lightning lands: tap them for energy'); } }
  }
}
function hazeStep(dt) {
  for (let i = G.ores.length - 1; i >= 0; i--) if (G.ores[i].zone && G.ores[i].zone.life <= 0) G.ores.splice(i, 1);
  for (const t of G.towers) t.haze = Math.max(0, (t.haze || 0) - dt);
  G.hzn -= dt;
  if (G.hzn <= 0) {
    G.hzn = Math.max(12, (18 - CUR.idx * .5) * [1, .85, .7][TIER]) * (.85 + Math.random() * .3);
    const P = PADS(), prey = G.towers.filter(t => !['light', 'void'].includes(TOWERS[t.kind].elem)), pad = prey.length && Math.random() < .7 ? prey[Math.floor(Math.random() * prey.length)].pad : Math.floor(Math.random() * P.length);
    if (!(CUR.vents && CUR.vents.includes(pad)) && G.hz.length < 2) { const p = P[pad]; G.hz.push({ x: p[0], y: p[1], r: 58, warn: 1.8, life: 10 }); if (!G.hzSeen) { G.hzSeen = true; flash('🌀 Void haze forming!'); } }
  }
  for (let i = G.hz.length - 1; i >= 0; i--) {
    const z = G.hz[i];
    if (z.warn > 0) { z.warn -= dt; if (z.warn <= 0) { G.ores.push({ x: z.x, y: z.y, born: G.clock, life: 99, im: 'p_vcrystal', col: '170,110,255', zone: z }); if (!G.oreTip0) { G.oreTip0 = true; flash('Tap the crystal at the heart of the haze to break it'); } } continue; }
    z.life -= dt;
    for (const t of G.towers) { const q = PADS()[t.pad]; if (Math.hypot(q[0] - z.x, q[1] - z.y) <= z.r && !['light', 'void'].includes(TOWERS[t.kind].elem)) t.haze = .25; }
    if (z.life <= 0) G.hz.splice(i, 1);
  }
}
function drawHaze(time) {
  const im = spr('p_haze');
  for (const z of G.hz) {
    ctx.save(); ctx.translate(z.x, z.y);
    if (z.warn > 0) { const f = 1 - z.warn / 1.8, pu = .5 + .5 * Math.sin(time / 70); ctx.beginPath(); ctx.arc(0, 0, z.r, 0, 7); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(190,140,255,' + (.35 + .5 * pu) + ')'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(0, 0, z.r * (1 - f), 0, 7); ctx.strokeStyle = 'rgba(255,255,255,' + (.2 + .4 * f) + ')'; ctx.lineWidth = 1.4; ctx.stroke(); }
    else { const a = Math.min(1, z.life / 1, (10 - z.life) / .6 + .2); if (im) { ctx.globalAlpha = .85 * a; ctx.rotate(time / 2600); const sz = z.r * 2.5; ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.globalAlpha = .4 * a; ctx.rotate(-time / 1500); ctx.drawImage(im, -sz * .42, -sz * .42, sz * .84, sz * .84); }
      else { const g = ctx.createRadialGradient(0, 0, 4, 0, 0, z.r); g.addColorStop(0, 'rgba(40,10,70,' + .8 * a + ')'); g.addColorStop(1, 'rgba(40,10,70,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, z.r, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  for (const t of G.towers) if (t.haze > 0) { const p = PADS()[t.pad]; ctx.beginPath(); ctx.arc(p[0], p[1], 26, 0, 7); ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(190,140,255,.8)'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); }
}
function flareStep(dt) {
  for (let i = G.ores.length - 1; i >= 0; i--) if (G.clock - G.ores[i].born > G.ores[i].life) G.ores.splice(i, 1);
  G.moteT -= dt;
  if (G.moteT <= 0) {
    G.moteT = 8 + Math.random() * 4;
    if (G.ores.length < 3) { const p = pickShards(PADS(), CUR.paths, Math.random, 1, G.ores.map(o => [o.x, o.y]))[0]; if (p) { G.ores.push({ x: p[0], y: p[1], born: G.clock, life: 8, im: 'p_mote', col: '255,215,110' }); if (!G.oreTip0) { G.oreTip0 = true; flash('Sun motes twinkle for a few seconds: tap them for energy'); } } }
  }
  if (!G.fr) {
    G.frT -= dt;
    if (G.frT <= 0) {
      G.frT = Math.max(11, (15 - CUR.idx * .5) * [1, .85, .7][TIER]) * (.85 + Math.random() * .3);
      const P = PADS(), prey = G.towers.filter(t => TOWERS[t.kind].elem !== 'light'), a = prey.length && Math.random() < .75 ? PADS()[prey[Math.floor(Math.random() * prey.length)].pad] : P[Math.floor(Math.random() * P.length)];
      const ang = Math.random() * 6.283, L = 260, x0 = a[0] - Math.cos(ang) * L / 2, y0 = a[1] - Math.sin(ang) * L / 2, x1 = a[0] + Math.cos(ang) * L / 2, y1 = a[1] + Math.sin(ang) * L / 2;
      G.fr = { x0, y0, x1, y1, x: x0, y: y0, u: 0, warn: 2.2, R: 56, hit: new Set() }; if (!G.hzSeen) { G.hzSeen = true; flash('☀ Solar flare warning!'); }
    }
    return;
  }
  const fr = G.fr;
  if (fr.warn > 0) { fr.warn -= dt; return; }
  fr.u += dt / 3.6; fr.x = fr.x0 + (fr.x1 - fr.x0) * fr.u; fr.y = fr.y0 + (fr.y1 - fr.y0) * fr.u;
  for (const t of G.towers) { const q = PADS()[t.pad]; if (!fr.hit.has(t) && Math.hypot(q[0] - fr.x, q[1] - fr.y) <= fr.R && TOWERS[t.kind].elem !== 'light') { fr.hit.add(t); if (!(t.frz > 0)) { t.frz = [2.4, 3.2, 4][TIER]; t.hzMax = t.frz; t.fzKind = 'blind'; t.warnH = 0; crumb('blinded ' + t.kind); } } }
  if (Math.random() < dt * 40) part(fr.x + (Math.random() - .5) * 60, fr.y + (Math.random() - .5) * 60, 0, -30, .5, 2, '#fff3c0', true);
  if (fr.u >= 1) G.fr = null;
}
function drawFlare(time) {
  const fr = G.fr; if (!fr) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (fr.warn > 0) { const pu = .5 + .5 * Math.sin(time / 60), f = 1 - fr.warn / 2.2; ctx.setLineDash([9, 8]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,240,170,' + (.35 + .4 * pu) + ')'; ctx.lineWidth = 2 * fr.R / 28; ctx.beginPath(); ctx.moveTo(fr.x0, fr.y0); ctx.lineTo(fr.x1, fr.y1); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(fr.x0, fr.y0, fr.R * (.4 + .6 * f), 0, 7); ctx.stroke(); }
  else { const g = ctx.createRadialGradient(fr.x, fr.y, 4, fr.x, fr.y, fr.R * 1.15); g.addColorStop(0, 'rgba(255,255,245,.95)'); g.addColorStop(.45, 'rgba(255,225,140,.55)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fr.x, fr.y, fr.R * 1.15, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,245,200,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(fr.x, fr.y, fr.R, 0, 7); ctx.stroke(); }
  ctx.restore();
}
function galeStep(dt) {
  for (let i = G.ores.length - 1; i >= 0; i--) { const o = G.ores[i]; if (o.vx) { o.x += o.vx * dt; o.y += Math.sin(G.clock * 1.6 + o.x * .05) * 9 * dt; if (o.x > 380) G.ores.splice(i, 1); } else if (G.clock - o.born > o.life) G.ores.splice(i, 1); }
  G.podT -= dt;
  if (G.podT <= 0) {
    G.podT = 8 + Math.random() * 4;
    if (G.ores.filter(o => o.vx).length < 2) { G.ores.push({ x: -16, y: 90 + Math.random() * 430, born: G.clock, life: 99, vx: 26 + Math.random() * 10, im: 'p_pod', col: '90,230,200' }); if (!G.oreTip0) { G.oreTip0 = true; flash('Supply pods drift past: tap them for energy'); } }
  }
  G.twT -= dt;
  if (G.twT <= 0) {
    G.twT = Math.max(9, (17 - CUR.idx * .5) * [1, .85, .7][TIER]) * (.85 + Math.random() * .3);
    const P = PADS(), prey = G.towers.filter(t => TOWERS[t.kind].elem !== 'wind'), pad = prey.length && Math.random() < .7 ? prey[Math.floor(Math.random() * prey.length)].pad : Math.floor(Math.random() * P.length);
    if (!(CUR.vents && CUR.vents.includes(pad))) {
      const p = P[pad]; G.tw.push({ x: p[0], y: p[1], t: 1.8, act: 0 });
      for (const t of G.towers) { const q = P[t.pad]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) <= 46 && TOWERS[t.kind].elem !== 'wind' && !(t.frz > 0)) t.warnH = 1.8; }
      if (!G.hzSeen) { G.hzSeen = true; flash('🌪 Twister warning!'); }
    }
  }
  for (let i = G.tw.length - 1; i >= 0; i--) {
    const k = G.tw[i];
    if (k.t > 0) { k.t -= dt; if (k.t <= 0) { k.act = 2.6; G.shake = Math.max(G.shake, .3); SFX.play('gust');
      for (const t of G.towers) { const q = PADS()[t.pad]; if (Math.hypot(q[0] - k.x, q[1] - k.y) <= 46 && TOWERS[t.kind].elem !== 'wind') { t.frz = [2.4, 3.2, 4][TIER]; t.hzMax = t.frz; t.fzKind = 'gale'; t.warnH = 0; crumb('twisted ' + t.kind); } } } continue; }
    k.act -= dt; if (Math.random() < dt * 20) part(k.x + (Math.random() - .5) * 40, k.y + (Math.random() - .5) * 30, (Math.random() - .5) * 60, -20 - Math.random() * 30, .6, 1.8, '#d9c7a0', false);
    for (const e of G.enemies) { const q = ePos(e); if (Math.hypot(q[0] - k.x, q[1] - k.y) <= 46) e.gust = .3; }
    if (k.act <= 0) G.tw.splice(i, 1);
  }
}
function drawTwisters(time) {
  const im = spr('p_twister');
  for (const k of G.tw) {
    ctx.save(); ctx.translate(k.x, k.y);
    if (k.t > 0) { const f = 1 - k.t / 1.8, pu = .5 + .5 * Math.sin(time / 60); ctx.beginPath(); ctx.arc(0, 0, 46, 0, 7); ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(150,240,215,' + (.35 + .5 * pu) + ')'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(0, 0, 46 * (1 - f), 0, 7); ctx.strokeStyle = 'rgba(255,255,255,' + (.25 + .5 * f) + ')'; ctx.lineWidth = 1.4; ctx.stroke();
      if (im) { ctx.globalAlpha = .15 + .35 * f; ctx.rotate(time / 300); const sz = 40 + 30 * f; ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); } }
    else if (im) { const a = Math.min(1, k.act / .4, (2.6 - k.act) / .3 + .3), sz = 84 + 6 * Math.sin(time / 120); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(0, 6, 30, 12, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = .9 * a; ctx.rotate(time / 220); ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .4 * a; ctx.rotate(-time / 110); ctx.drawImage(im, -sz * .4, -sz * .4, sz * .8, sz * .8); }
    ctx.restore();
  }
}
function drawStrikes(time) {
  for (const k of G.ls) { const f = 1 - k.t / 1.6, pu = .5 + .5 * Math.sin(time / 60); ctx.save(); ctx.translate(k.x, k.y); ctx.globalCompositeOperation = 'lighter'; glow(0, 0, 28 + 10 * f, '#5aa8ff', .25 + .3 * f);
    ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(160,215,255,' + (.35 + .5 * pu) + ')'; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(0, 0, 40 * (1 - f), 0, 7); ctx.strokeStyle = 'rgba(255,255,255,' + (.3 + .5 * f) + ')'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); }
}
const SHARD_R = 15;
// a standing ice shard stops direct shots (Pulse shockwaves, Missiles and flyers pass over it)
function shardBlocked(kind, p, q, air) {
  if (air || kind === 'missile' || kind === 'pulse') return false;
  const dx = q[0] - p[0], dy = q[1] - p[1], L2 = dx * dx + dy * dy || 1;
  for (const sh of G.shards) {
    if (sh.dead > 0 || sh.delay > 0) continue; const u = ((sh.x - p[0]) * dx + (sh.y - p[1]) * dy) / L2; if (u <= 0 || u >= 1) continue;
    if (Math.hypot(p[0] + dx * u - sh.x, p[1] + dy * u - sh.y) < SHARD_R) { sh.blk = G.clock; return true; }
  }
  return false;
}
function buildLevel(w, i, t) {
  const base = LEVELS[w], g = (base.g0 !== undefined ? base.g0 : w * LPW) + i + Math.round(TOFF[t] * Math.min(1, (i + 1) / 5)), T = TIERS[t], rng = mulberry(w * 1000 + i * 17 + 5);
  let paths, pads;
  if (i === 0 && base.paths) { paths = base.paths; pads = base.pads; } else { paths = genPaths(w, i, rng); pads = autoPads(paths, 15 + Math.min(4, i >> 1) + w, rng); }
  const vents = base.hazard === 'heat' ? pickVents(pads, paths, rng) : null, shards = base.hazard === 'frost' ? pickShards(pads, paths, rng, 7) : null;
  const finale = i === LPW - 1, mini = i === 4, bm = (base.bossM || [.4, .75, 1.1][w]) * (finale ? 1 : mini ? .45 : 0);
  return { world: w, idx: i, tier: t, g, name: i === 0 ? base.name : base.name + ' ' + (i + 1), paths, pads,
    waves: 8 + Math.floor(i * .6) + Math.min(w, 2), hp: (.72 + .03 * g) * T.hp, gold: Math.round((300 + 8 * g) * T.gold), budget: (1 + .02 * g) * T.budget, spMult: T.sp, tb: T.budget, th: T.hp, goff: Math.round(TOFF[t] * Math.min(1, (i + 1) / 5)),
    boss: finale || mini, bossMult: bm, hue: base.hue, bgv: i % 4, hazard: base.hazard, vents, shards, pool: base.pool, poolIntro: base.poolIntro, bossSkin: base.bossSkin, bossElem: base.bossElem };
}

/* ---------- waves from a recipe (new enemy types are released slowly) ---------- */
function eligible(lv, w) {
  if (lv.pool) { const ix = lv.idx + (w < 3 ? 0 : TPOOL[lv.tier || 0]); return lv.pool.filter(t => { const r = lv.poolIntro[t] || [0, 1]; return ix > r[0] || (ix === r[0] && w >= r[1]); }); }
  const g = lv.g - (w < 3 ? (lv.goff || 0) : 0); return Object.keys(ENEMY).filter(t => t !== 'boss' && ENEMY[t].intro[0] < 900 && (g > ENEMY[t].intro[0] || (g === ENEMY[t].intro[0] && w >= ENEMY[t].intro[1])));
}
function makeWaves(lv) {
  const out = [], g = lv.g;
  for (let w = 1; w <= lv.waves; w++) {
    const budget = 38 * (1 + .42 * (w - 1)) * (lv.budget / (lv.tb || 1)) * (1 + ((lv.tb || 1) - 1) * Math.min(1, (w - 1) / 3)) * (w === lv.waves ? .7 : 1) * (g === 0 ? .8 : 1);
    const el = eligible(lv, w).filter(t => !lv.airOnly || ENEMY[t].air), fresh = el.filter(t => { const r = lv.pool ? (lv.poolIntro[t] || [0, 1]) : ENEMY[t].intro; return lv.pool ? (lv.idx === r[0] && w === r[1]) : (r[0] === g && r[1] === w); });
    const picks = fresh.slice();
    for (let i = 0; picks.length < Math.min(3, el.length) && i < 12; i++) { const t = el[(w * 2 + i * 3 + g) % el.length]; if (!picks.includes(t)) picks.push(t); }
    if (w >= 2 && !picks.some(t => ENEMY[t].air) && w % 2 === 0) { const a = el.filter(t => ENEMY[t].air); if (a.length) picks[picks.length - 1] = a[w % a.length]; }
    const groups = [];
    picks.forEach((t, i) => {
      const share = budget * (i === 0 ? .5 : .5 / Math.max(1, picks.length - 1));
      let n = Math.max(ENEMY[t].cost >= 12 ? 1 : 2, Math.round(share / ENEMY[t].cost)); if (lv.swarm) n *= 2;
      if (fresh.includes(t)) n = Math.max(n, 3);
      groups.push([t, n, Math.max(.35, 1.3 - w * .07 - ENEMY[t].sp / 200)]);
    });
    if (w === lv.waves && lv.boss) groups.unshift(['boss', 1, 4]);
    out.push(groups);
  }
  return out;
}

/* ---------- storage ---------- */
const SKEY = 'orbitbastion_stats_v1', PKEY = 'orbitbastion_progress_v1';
function loadJSON(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ? Object.assign(d, v) : d; } catch (e) { return d; } }
let stats = loadJSON(SKEY, { first: Date.now(), days: {}, runs: 0, wins: 0, losses: 0, wavesCleared: 0, bestWave: 0, funYes: 0, funNo: 0, unlockTaps: 0, speedTaps: 0, builds: {}, upgrades: 0, merges: 0, abilities: 0, secs: 0, kills: 0, air: 0, bossKills: 0, mk: {}, dmgBy: {}, byType: {}, cosTry: 0 });
let prog = loadJSON(PKEY, { stars: [0, 0, 0], seen: [], call: '', ab: { repair: false, over: false }, sawIntro: [], tw: { beam: false, gravity: false, cryo: false, tesla: false }, tier: 0 });
if (!prog.owned) prog.owned = {};
if (!prog.tw) prog.tw = { beam: false, gravity: false, cryo: false, tesla: false };
if (!prog.ab) prog.ab = { repair: false, over: false }; if (!prog.sawIntro) prog.sawIntro = [];
const scKey = (w, i, t) => w + '-' + i + '-' + t;
if (!prog.sc) { prog.sc = {}; (prog.stars || []).forEach((st, w) => { if (st > 0) prog.sc[scKey(w, 0, 0)] = st; }); }
const starsOf = (w, i, t) => prog.sc[scKey(w, i, t)] || 0;
const cleared = (w, i, t) => starsOf(w, i, t) > 0;
const worldCleared = w => { let n = 0; for (let i = 0; i < LPW; i++) if (cleared(w, i, 0)) n++; return n; };
const totalCleared = () => WORLDS.reduce((n, _, w) => n + worldCleared(w), 0);
const totalStars = () => Object.values(prog.sc).reduce((a, b) => a + b, 0);
const owned = w => !WORLDS[w].paid || OPEN_ALL || !!prog.bundle || !!(prog.owned && prog.owned[w]);
const levelPaid = (w, i) => !!WORLDS[w].paid && !owned(w) && i >= (WORLDS[w].freeLv || 3);
const worldOpen = w => OPEN_ALL || w === 0 || (WORLDS[w].paid ? cleared(0, LPW - 1, 0) : cleared(w - 1, LPW - 1, 0));
const levelOpen = (w, i) => OPEN_ALL || (i === 0 ? worldOpen(w) : cleared(w, i - 1, 0));
const tierOpen = (w, i, t) => OPEN_ALL || t === 0 || cleared(w, i, t - 1);
function save() { try { localStorage.setItem(SKEY, JSON.stringify(stats)); localStorage.setItem(PKEY, JSON.stringify(prog)); } catch (e) {} }
const dk = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate(); };
stats.days[dk()] = (stats.days[dk()] || 0) + 1; save();
let autoWave = false; try { autoWave = localStorage.getItem('orbitbastion_auto') === '1'; } catch (e) {}
let tips = true; try { tips = localStorage.getItem('orbitbastion_tips') !== '0'; } catch (e) {}

/* ---------- rewards: research, mastery, rank perks, medals ---------- */
if (!prog.res) prog.res = {}; if (prog.rp === undefined) prog.rp = 0; if (!prog.medals) prog.medals = {}; if (!prog.flags) prog.flags = {};
const NODES = [];
const SP_TXT = { harvest: ['Deep drilling', 'Pays 25% more energy every wave.'], siphon: ['Hollow', 'Death bursts hit twice as hard.'], prism: ['Refraction', 'The beam hits 25% harder.'], wind: ['Squall', 'Gusts shove enemies 30% farther.'], gatling: ['Overspin', 'Fires 15% faster.'], stun: ['Overload', 'The EMP recharges 20% faster.'], fire: ['Inferno', 'Burn stacks up to 5 instead of 3.'], pulse: ['Concussion', 'Hit enemies are slowed 20% for 1 second.'], rail: ['Critical shots', '20% chance for double damage.'], missile: ['Wide blast', '+25% blast radius.'], flak: ['Double burst', '25% chance of a second burst.'], cryo: ['Brittle frost', 'Slowed enemies take +10% damage from everything.'], tesla: ['Overload', '+1 chain jump and +15% damage.'], beam: ['Fast focus', 'Reaches full power in 1.6 s instead of 2.5 s.'], gravity: ['Heavy well', '+30% pull strength.'] };
KINDS.forEach(k => {
  NODES.push({ id: k + '.dmg', scope: k, label: 'Damage', desc: '+6% damage per rank', max: 3, costs: [2, 3, 4] });
  NODES.push({ id: k + '.rng', scope: k, label: 'Range', desc: '+4% range per rank', max: 3, costs: [2, 3, 4] });
  NODES.push({ id: k + '.rate', scope: k, label: 'Fire rate', desc: '+5% fire rate per rank', max: 3, costs: [2, 3, 4] });
  NODES.push({ id: k + '.sp', scope: k, label: SP_TXT[k][0], desc: SP_TXT[k][1], max: 1, costs: [8], special: 1 });
});
for (let i = NODES.length - 1; i >= 0; i--) if (NODES[i].id === 'harvest.rng' || NODES[i].id === 'harvest.rate') NODES.splice(i, 1);
{ const n = NODES.find(x => x.id === 'harvest.dmg'); n.label = 'Yield'; n.desc = '+6% energy per wave per rank'; }
[['energy', 'Starting energy', '+15 energy at the start of every level', [2, 3, 4]], ['lives', 'Core lives', '+1 core life per rank', [4, 6, 8]], ['disc', 'Upgrade discount', '-4% tower upgrade cost per rank', [2, 3, 4]], ['cd', 'Ability recharge', 'Abilities recharge 8% faster per rank', [2, 3, 4]], ['sell', 'Salvage', '+5% sell value per rank', [2, 3, 4]], ['reloc', 'Quick relocation', '-25% tower relocation fee per rank', [2, 3, 4]]]
  .forEach(([id, label, desc, costs]) => NODES.push({ id: 'g.' + id, scope: 'g', label, desc, max: 3, costs }));
const rk = id => prog.res[id] || 0;
const resRanks = () => Object.values(prog.res).reduce((a, b) => a + b, 0);
const nodeById = id => NODES.find(n => n.id === id);
function buyNode(id) { const n = nodeById(id), r = rk(id); if (!n || r >= n.max || prog.rp < n.costs[r]) return false; prog.rp -= n.costs[r]; prog.res[id] = r + 1; save(); SFX.play('upgrade'); return true; }
function respec() { let back = 0; for (const id in prog.res) { const n = nodeById(id); if (n) for (let i = 0; i < prog.res[id]; i++) back += n.costs[i]; } prog.res = {}; prog.rp += back; save(); return back; }
const MASTERY_N = ['—', 'Bronze', 'Silver', 'Gold'];
function masteryOf(kind) { const k = (stats.mk && stats.mk[kind]) || 0, tier = k >= 2000 ? 3 : k >= 500 ? 2 : k >= 100 ? 1 : 0; return { kills: k, tier, name: MASTERY_N[tier], bonus: [0, .03, .06, .10][tier], next: [100, 500, 2000, 0][tier] }; }
const rankIdx = () => { const pts = totalCleared(); let r = 0; RANKS.forEach((x, i) => { if (pts >= x[0]) r = i; }); return r; };
const perkEnergy = () => rankIdx() >= 1 ? 20 : 0, perkLife = () => rankIdx() >= 2 ? 1 : 0, perkDmg = () => rankIdx() >= 3 ? .03 : 0, perkCd = () => rankIdx() >= 4 ? .1 : 0;
const cdMult = () => Math.max(.4, 1 - .08 * rk('g.cd') - perkCd());
const maxLives = () => START_LIVES + rk('g.lives') + perkLife();
const startBonus = () => 15 * rk('g.energy') + perkEnergy();
function grantTowers() { WORLDS.forEach((w, i) => { if (cleared(i, LPW - 1, 0)) [].concat(w.tower || []).forEach(tk => { prog.tw[tk] = true; }); }); save(); }
const MEDALS = [
  ['win', 'First Victory', 'Win any level.', () => stats.wins >= 1],
  ['perfect', 'Perfect Defense', 'Win a level without losing a life.', () => !!prog.flags.perfect],
  ['air', 'Air Ace', 'Shoot down 100 flyers.', () => (stats.air || 0) >= 100],
  ['merge', 'Merge Master', 'Merge 10 Prime towers.', () => stats.merges >= 10],
  ['boss', 'Boss Slayer', 'Defeat 3 bosses.', () => (stats.bossKills || 0) >= 3],
  ['kills', 'Exterminator', 'Defeat 500 enemies.', () => (stats.kills || 0) >= 500],
  ['hard', 'Hard Hitter', 'Win a level on Hard.', () => !!prog.flags.hard],
  ['night', 'Nightmare Survivor', 'Win a level on Nightmare.', () => !!prog.flags.night],
  ['noab', 'Purist', 'Win level 5 or later without using abilities.', () => !!prog.flags.noab],
  ['gold', 'Master of Arms', 'Reach Gold mastery with any tower.', () => KINDS.some(k => masteryOf(k).tier >= 3)],
  ['world', 'World Saver', 'Clear level 10 of any world.', () => WORLDS.some((w, i) => cleared(i, LPW - 1, 0))],
  ['res', 'Researcher', 'Own 25 research ranks.', () => resRanks() >= 25]
];
function checkMedals() {
  for (const m of MEDALS) if (!prog.medals[m[0]] && m[3]()) { prog.medals[m[0]] = Date.now(); prog.rp += 3; save(); SFX.play('clear'); try { flash('🏅 ' + m[1] + ' +3 RP'); } catch (e) {} }
}


/* ---------- Armory (cosmetics only, never power) ---------- */
const PALS = {
  default: { n: 'Standard', price: 0, c: {} },
  inferno: { n: 'Inferno', price: .99, c: { pulse: '#ff9a4a', rail: '#ffe0b0', missile: '#ff4a2a', flak: '#ffb060', cryo: '#ffd08a', tesla: '#ff7a3a', beam: '#ff5a2a', gravity: '#ff9a5a' } },
  frost: { n: 'Frost', price: .99, c: { pulse: '#cfeeff', rail: '#ffffff', missile: '#9fd8ff', flak: '#bfe6ff', cryo: '#ffffff', tesla: '#9fb8ff', beam: '#8fe0ff', gravity: '#b0c8ff' } },
  toxic: { n: 'Toxic', price: .99, c: { pulse: '#9aff6a', rail: '#e0ffc0', missile: '#c8ff3a', flak: '#7dff9a', cryo: '#a0ffd0', tesla: '#6aff9a', beam: '#b8ff3a', gravity: '#8aff9a' } },
  royal: { n: 'Royal', price: .99, c: { pulse: '#ffd24a', rail: '#fff0b0', missile: '#ffb040', flak: '#ffe070', cryo: '#e0c8ff', tesla: '#c08bff', beam: '#ff9af0', gravity: '#a08bff' } },
  medalist: { n: 'Medalist (earn 8 medals)', price: 0, need: 8, c: { pulse: '#ffffff', rail: '#ffd24a', missile: '#ffd24a', flak: '#ffffff', cryo: '#ffd24a', tesla: '#ffffff', beam: '#ffd24a', gravity: '#ffffff' } }
};
const LANES = { default: { n: 'World default', price: 0, hue: null }, crimson: { n: 'Crimson', price: .99, hue: 350 }, emerald: { n: 'Emerald', price: .99, hue: 140 }, amber: { n: 'Amber', price: .99, hue: 40 }, ultra: { n: 'Ultraviolet', price: .99, hue: 275 } };
if (!prog.skin) prog.skin = { pal: 'default', lane: 'default' };
if (!prog.daily) prog.daily = { last: '', streak: 0 };
{ const m = /[?&]rp=(\d+)/.exec(QS); if (m) prog.rp = Math.max(prog.rp, +m[1]); }
const tcol = kind => { const p = PALS[prog.skin.pal]; return (p && p.c[kind]) || TOWERS[kind].col; };
const laneHue = base => { const l = LANES[prog.skin.lane]; return l && l.hue !== null ? l.hue : base; };


/* ---------- diagnostics: error log, recent actions, frame rate, low-effects mode ---------- */
let LOWFX = !!prog.lowfx;
{ const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur'); if (d) Object.defineProperty(CanvasRenderingContext2D.prototype, 'shadowBlur', { get() { return d.get.call(this); }, set(v) { d.set.call(this, LOWFX ? 0 : v); }, configurable: true }); }
const LOGKEY = 'orbitbastion_log_v1';
const LOG = (() => { try { const v = JSON.parse(localStorage.getItem(LOGKEY)); if (v && v.errs && v.crumbs) return v; } catch (e) {} return { errs: [], crumbs: [] }; })();
function logSave() { try { localStorage.setItem(LOGKEY, JSON.stringify(LOG)); } catch (e) {} }
function crumb(t) { LOG.crumbs.push(Math.round(performance.now() / 1000) + 's ' + t); if (LOG.crumbs.length > 40) LOG.crumbs.shift(); }
function logErr(msg, where) {
  const m = String(msg).slice(0, 160), last = LOG.errs[LOG.errs.length - 1];
  if (last && last.m === m) last.n++; else { LOG.errs.push({ t: new Date().toISOString().slice(0, 19), m, w: where || '', at: (typeof CUR !== 'undefined' && CUR && G) ? (LV + '-' + IDX + '-' + TIER + ' wave ' + G.wave) : '', n: 1 }); if (LOG.errs.length > 20) LOG.errs.shift(); }
  logSave(); try { $('bMenu').classList.add('err'); } catch (e) {}
}
window.addEventListener('error', e => logErr(e.message + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno, 'error'));
window.addEventListener('unhandledrejection', e => logErr('promise: ' + (e.reason && e.reason.message || e.reason), 'promise'));
const PERF = { f: [], slowSince: 0, asked: false };
function perfTick(dtReal, running) {
  if (!running) { PERF.slowSince = 0; return; }
  PERF.f.push(dtReal * 1000); if (PERF.f.length > 180) PERF.f.shift();
  if (PERF.f.length < 90 || LOWFX || PERF.asked) return;
  const avg = PERF.f.reduce((a, b) => a + b, 0) / PERF.f.length;
  if (avg > 28) { PERF.slowSince += dtReal; if (PERF.slowSince > 6) { PERF.asked = true; $('perfBar').style.display = 'flex'; } } else PERF.slowSince = Math.max(0, PERF.slowSince - dtReal);
}
function fpsText() { if (!PERF.f.length) return 'n/a'; const avg = PERF.f.reduce((a, b) => a + b, 0) / PERF.f.length, worst = Math.max(...PERF.f); return Math.round(1000 / avg) + ' avg, ' + Math.round(1000 / worst) + ' worst (last ' + PERF.f.length + ' frames)'; }
function debugReport() {
  const lines = ['Orbit Hold debug report', 'Version: ' + ART_V, 'Time: ' + new Date().toISOString(), 'Device: ' + navigator.userAgent, 'Screen: ' + innerWidth + 'x' + innerHeight + ' @' + (window.devicePixelRatio || 1) + 'x', 'Effects: ' + (LOWFX ? 'LOW' : 'high'), 'FPS: ' + fpsText(), 'Now: world ' + (LV + 1) + ' level ' + (IDX + 1) + ' tier ' + TIERS[TIER].n + ' wave ' + (G ? G.wave : 0) + ' lives ' + (G ? G.lives : '-'), 'Errors (' + LOG.errs.length + '):'];
  LOG.errs.forEach(e => lines.push('  ' + e.t + ' x' + e.n + ' [' + e.w + '] ' + e.m + (e.at ? ' (at ' + e.at + ')' : '')));
  if (!LOG.errs.length) lines.push('  none');
  lines.push('Recent actions:'); LOG.crumbs.forEach(c => lines.push('  ' + c));
  return lines.join('\n');
}

/* ---------- state ---------- */
const $ = id => document.getElementById(id);
let G, LV = 0, IDX = 0, TIER = 0, CUR, WAVES, PL;
function pathData(lv) {
  return lv.paths.map(p => { const seg = []; let len = 0; for (let i = 1; i < p.length; i++) { const a = p[i-1], b = p[i], l = Math.hypot(b[0]-a[0], b[1]-a[1]); seg.push({ a, b, l, s: len }); len += l; } return { pts: p, seg, len }; });
}
function posAt(pi, d) {
  const P = PL[pi]; if (d >= P.len) return P.pts[P.pts.length-1];
  for (const s of P.seg) if (d <= s.s + s.l) { const t = (d - s.s) / s.l; return [s.a[0] + (s.b[0]-s.a[0])*t, s.a[1] + (s.b[1]-s.a[1])*t]; }
  return P.pts[0];
}
const ePos = e => posAt(e.pi, e.d);
function startLevel(L, idx, tier, quiet, dly) { crumb('start ' + L + '-' + (idx || 0) + '-' + (tier || 0) + (dly ? ' daily' : ''));
  LV = L; IDX = idx || 0; TIER = tier || 0; CUR = buildLevel(LV, IDX, TIER); if (dly) applyTwist(CUR, dly.tw, dly.sd); SFX.theme(L); PL = pathData(CUR); WAVES = makeWaves(CUR);
  G = { lives: maxLives(), maxLives: maxLives(), abUsed: 0, gold: CUR.gold + startBonus() + ADBONUS, wave: 0, running: false, spawnQ: [], t: 0, clock: 0, enemies: [], shots: [], waves: [], nums: [], decals: [], warn: 0, slowmo: 0, bossAt: null, waveTotal: 0, fx: [], parts: [], towers: [], sel: null, build: null, speed: G ? G.speed : 1, over: false, funAsked: false, strike: 0, freeze: 0, armed: false, nextPath: 0, freezeT: 0, autoT: 0, shake: 0, hzT: 9, vs: (CUR.vents || []).map((pi, k) => ({ pad: pi, t: 7 + k * 4 + Math.random() * 3 })), repairUsed: false, overT: 0, overCd: 0, shards: [], shT: 3, shardHit: 0, ores: [], ls: [], lsT: 6, tw: [], twT: 7, podT: 6, fr: null, frT: 8, moteT: 5, hz: [], hzn: 7 };
  if (!quiet) stats.runs++; save(); hud(); closeSheet(); coach(); abilityUI(); hideAll(); $('intro').style.display = 'none';
}
function maxWave() { return CUR.waves; }
function enemyHp(type, w) { return ENEMY[type].hp * (CUR.hp / (CUR.th || 1)) * (1 + ((CUR.th || 1) - 1) * Math.min(1, (w - 1) / 3)) * (CUR.tier > 0 && G && G.esc ? G.esc : 1) * (1 + (type === 'boss' ? .12 : TSLOPE[CUR.tier || 0]) * (w - 1)) * (type === 'boss' ? (CUR.bossMult || .3) : 1); }
function flash(t) { const m = $('msg'); m.textContent = t; m.style.opacity = 1; clearTimeout(flash.t); flash.t = setTimeout(() => m.style.opacity = 0, 1300); }
function intro(type) {
  if (prog.seen.includes(type)) return; prog.seen.push(type); save();
  const d = ENEMY[type], el = $('intro');
  el.innerHTML = '<img src="art/e_' + type + '.webp?v=' + ART_V + '"><div><b>NINE: NEW · ' + d.name + '</b> · ' + (d.air ? '✈ Air' : '⛰ Ground') + '<br><span>' + d.note + (d.elem ? '<br>' + elemNote(d) : '') + '</span></div>';
  el.style.display = 'flex'; clearTimeout(intro.t); intro.t = setTimeout(() => el.style.display = 'none', 5500);
}

/* ---------- particles ---------- */
function part(x, y, vx, vy, life, size, col, add, grav) { if (G.parts.length > (LOWFX ? 130 : 420)) return; G.parts.push({ x, y, vx, vy, life, max: life, size, col, add: !!add, grav: grav || 0 }); }
function burst(x, y, n, col, speed, life, size, add) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = speed * (.3 + Math.random()); part(x, y, Math.cos(a)*s, Math.sin(a)*s, life * (.6 + Math.random() * .6), size * (.6 + Math.random() * .8), col, add); } }

function sendWave() { crumb('wave ' + (G.wave + 1));
  if (G.running || G.over || G.wave >= maxWave()) return;
  G.wave++; G.running = true; G.spawnQ = []; G.moving = null; closeSheet(); G.waveLives = G.lives;
  let t = 0;
  for (const [type, n, gap] of WAVES[G.wave-1]) { for (let i = 0; i < n; i++) { G.spawnQ.push({ at: t, type }); t += gap; } t += 1; }
  G.t = 0; G.waveTotal = G.spawnQ.length; SFX.play('wave'); stats.bestWave = Math.max(stats.bestWave, G.wave); save();
  flash(G.wave === maxWave() ? 'Final wave!' : 'Wave ' + G.wave); hud(); coach();
}
function spawn(type) {
  const hp = enemyHp(type, G.wave), pi = G.nextPath++ % PL.length;
  G.enemies.push({ type, elem: ENEMY[type].elem || (type === 'boss' ? CUR.bossElem : undefined), hp, max: hp, d: 0, pi, slow: 0, bob: Math.random() * 6, flash: 0, ph: Math.random() * 6, age: 0, trail: 0 });
  SFX.play('spawn'); intro(type);
  if (type === 'boss') { G.warn = 2.8; G.slowmo = 1.6; G.bossAt = ePos(G.enemies[G.enemies.length - 1]); G.shake = Math.max(G.shake, .7); SFX.play('warn'); SFX.play('roar'); }
}
function tStats(t) {
  const r = tStats0(t), b = TOWERS[t.kind], k = t.kind; if (b.pull) r.pull = b.pull * (t.lvl <= 3 ? 1 + .45 * (t.lvl - 1) : 2.4);
  if (b.push) { r.push = b.push * (t.lvl <= 3 ? 1 + .35 * (t.lvl - 1) : 2.4); if (rk('wind.sp')) r.push *= 1.3; }
  if (k === 'gatling' && rk('gatling.sp')) r.rate *= .85;
  if (k === 'prism' && rk('prism.sp')) r.dmg *= 1.25;
  if (b.drain) r.drain = b.drain * (r.dmg / b.dmg);
  if (b.harvest) r.income = Math.round(b.harvest * (t.lvl <= 3 ? 1 + .6 * (t.lvl - 1) : 3.6) * (1 + .06 * rk('harvest.dmg')) * (rk('harvest.sp') ? 1.25 : 1));
  if (t.haze > 0) r.range = Math.round(r.range * .5);
  if (b.stun) { r.stun = b.stun * (t.lvl <= 3 ? 1 + .3 * (t.lvl - 1) : 2.2); if (rk('stun.sp')) r.rate *= .8; }
  r.dmg *= 1 + .06 * rk(k + '.dmg') + masteryOf(k).bonus + perkDmg(); r.range = Math.round(r.range * (1 + .04 * rk(k + '.rng'))); r.rate *= 1 - .05 * rk(k + '.rate');
  if (b.burn) r.burn = b.burn * (r.dmg / b.dmg);
  if (k === 'missile' && rk('missile.sp')) r.splash = Math.round(r.splash * 1.25);
  if (k === 'tesla' && rk('tesla.sp')) { r.chain += 1; r.dmg *= 1.15; }
  if (k === 'gravity' && rk('gravity.sp') && r.pull) r.pull *= 1.3;
  return r;
}
function tStats0(t) {
  const b = TOWERS[t.kind], k = t.lvl;
  const dm = k <= 3 ? 1 + .65 * (k - 1) : 5.6, rng = k <= 3 ? (k - 1) * 8 : 24, rt = k <= 3 ? 1 - .1 * (k - 1) : .6;
  return { range: Math.round(b.range * (k <= 3 ? 1 + .15 * (k - 1) : 1.5)), dmg: b.dmg * dm, rate: b.rate * rt, slow: b.slow ? Math.min(.7, b.slow + (k <= 3 ? .09 * (k - 1) : .3)) : 0, splash: b.splash ? b.splash + (k <= 3 ? 6 * (k - 1) : 20) : 0, chain: b.chain ? b.chain + (k <= 3 ? k - 1 : 4) : 0 };
}
const upCost = t => Math.round(TOWERS[t.kind].cost * (t.lvl === 1 ? .75 : 1.1) * (1 - .04 * rk('g.disc')));
const sellVal = t => Math.round(t.spent * (.6 + .05 * rk('g.sell')));
const tName = t => (t.lvl === 4 ? 'Prime ' : '') + TOWERS[t.kind].name;
const PADS = () => CUR.pads;
const MOTES = Array.from({ length: 46 }, () => [Math.random() * 360, Math.random() * 600, 4 + Math.random() * 10, .6 + Math.random() * 1.4, Math.random() * 6]);
const NCOL = { fire: '#ff9a4a', energy: '#8ff0ff', kinetic: '#ffffff', explosive: '#ffb060', electric: '#e2c4ff', gold: '#ffd24a', cold: '#bfe6ff' };
function numPop(e, dmg, type) {
  if (dmg < 3 || G.nums.length > (LOWFX ? 14 : 34)) return;
  const q = ePos(e), air = ENEMY[e.type].air;
  G.nums.push({ x: q[0] + (Math.random() - .5) * 10, y: q[1] - (air ? 24 : 12), t: 0, text: String(Math.round(dmg)), col: NCOL[type] || '#fff', big: dmg >= 40 });
}
const canHit = (kind, e) => TOWERS[kind].hits.includes(ENEMY[e.type].air ? 'air' : 'ground');
function buildTower(pad, kind) { crumb('build ' + kind + ' pad ' + pad);
  if (kind === 'harvest' && G.towers.filter(t => t.kind === 'harvest').length >= 3) { flash('Only 3 Harvesters per sector'); return false; }
  const c = TOWERS[kind].cost; if (G.gold < c || G.towers.some(t => t.pad === pad)) return false;
  G.gold -= c; G.towers.push({ pad, kind, lvl: 1, cd: .2, spent: c, ang: -Math.PI/2, aim: -Math.PI/2, rec: 0, born: G.clock, acc: 0, ring: 0 });
  SFX.play('build'); const p = PADS()[pad]; G.fx.push({ k: 'build', p, t: 0 }); burst(p[0], p[1], 10, TOWERS[kind].col, 50, .5, 2, true);
  stats.builds[kind] = (stats.builds[kind] || 0) + 1; save(); hud(); return true;
}
function upgradeTower(t) { crumb('upgrade ' + t.kind + ' to ' + (t.lvl + 1));
  if (t.lvl >= 3) return false; const c = upCost(t); if (G.gold < c) return false;
  SFX.play('upgrade'); G.gold -= c; t.spent += c; t.lvl++; t.born = G.clock - .15; const p = PADS()[t.pad]; G.fx.push({ k: 'merge', p, t: 0, col: '#fff' }); burst(p[0], p[1], 12, '#ffffff', 60, .5, 2, true);
  stats.upgrades++; save(); hud(); return true;
}
function mergePartners(t) { return t.lvl === 3 ? G.towers.filter(o => o !== t && o.kind === t.kind && o.lvl === 3) : []; }
function mergeTowers(a, b) { crumb('merge ' + a.kind);
  SFX.play('merge'); G.towers.splice(G.towers.indexOf(b), 1); a.lvl = 4; a.spent += b.spent; a.born = G.clock - .1; stats.merges++; save();
  const p = PADS()[a.pad]; G.fx.push({ k: 'merge', p, t: 0, col: '#ffd24a' }); burst(p[0], p[1], 26, '#ffd24a', 90, .8, 2.6, true); hud();
}
const MOVE_PCT = [.15, .25, .40];
const moveFee = t => Math.max(5, Math.round(t.spent * MOVE_PCT[TIER] * Math.max(.25, 1 - .25 * rk('g.reloc'))));
function moveTower(t, pad) { crumb('move ' + t.kind + ' to pad ' + pad);
  const fee = moveFee(t); if (G.running || G.gold < fee || G.towers.some(o => o.pad === pad) || (CUR.vents && CUR.vents.includes(pad))) return false;
  const from = PADS()[t.pad], to = PADS()[pad];
  G.gold -= fee; stats.moves = (stats.moves || 0) + 1; stats.moveFees = (stats.moveFees || 0) + fee; save();
  t.pad = pad; t.born = G.clock - .1; t.cd = .5; SFX.play('build');
  G.fx.push({ k: 'build', p: from, t: 0 }); G.fx.push({ k: 'build', p: to, t: 0 }); burst(to[0], to[1], 12, tcol(t.kind), 60, .5, 2, true); hud(); return true;
}
function sellTower(t) { crumb('sell ' + t.kind); stats.sells = (stats.sells || 0) + 1; if (G.clock - t.born < 30) { stats.regretSells = (stats.regretSells || 0) + 1; G.regret = true; save(); } SFX.play('sell'); G.gold += sellVal(t); G.towers.splice(G.towers.indexOf(t), 1); hud(); }

/* damage with armor + weaknesses */
function addBurn(e, pow, max) {
  e.burnStacks = Math.min(max, (e.burnStacks || 0) + 1); e.burnPow = pow; e.burnT = 3; e.burnMul = elemMult(e.elem ? { elem: e.elem } : ENEMY[e.type], 'fire');
  e.frost = 0; e.frostT = 0;
}
function flame(t, m, best, s) {
  const q = ePos(best);
  const hitSet = G.enemies.filter(e => !ENEMY[e.type].air && Math.hypot(ePos(e)[0] - q[0], ePos(e)[1] - q[1]) <= 24);
  hitSet.forEach(e => { if (e.fz > 0) { e.fz = 0; e.shat = false; } dealDamage(e, s.dmg, 'fire', 0, 'fire'); addBurn(e, s.burn, rk('fire.sp') ? 5 : 3); });
  for (let i = 0; i < 7; i++) { const u = Math.random(); part(m[0] + (q[0] - m[0]) * u, m[1] + (q[1] - m[1]) * u, (Math.random() - .5) * 30, -18 - Math.random() * 22, .35, 2 + Math.random() * 1.6, i % 2 ? '#ff7a2a' : '#ffd06a', true); }
  G.fx.push({ k: 'flame', a: [m[0], m[1]], b: [q[0], q[1]], t: 0 });
}
function addFrost(e) {
  e.burnStacks = 0; e.burnT = 0;
  e.frost = Math.min(3, (e.frost || 0) + 1); e.frostT = 3.5;
  if (e.frost >= 3) { e.frost = 0; e.fz = e.type === 'boss' ? .3 : 1.0; e.shat = true; const q = ePos(e); G.fx.push({ k: 'ice', p: [q[0], q[1] - (ENEMY[e.type].air ? 14 : 0)], t: 0 }); SFX.play('cryo'); }
}
function elemMult(d, kind) { const te = kind && TOWERS[kind] && TOWERS[kind].elem; if (!d.elem || !te) return 1; return te === d.elem ? .5 : (ELEMS[d.elem].opp === te ? 1.5 : 1); }
function dealDamage(e, base, type, ap, kind) {
  const d = ENEMY[e.type], m = (d.mods && d.mods[type]) || 1, raw = base * m * elemMult(e.elem ? { elem: e.elem } : d, kind) * (e.shat ? 1.5 : 1) * (e.slow > 0 && rk('cryo.sp') ? 1.1 : 1), arm = Math.max(0, (d.armor || 0) - (ap || 0));
  const dmg = Math.max(raw * .2, raw - arm); e.hp -= dmg; e.flash = .1; if (e.shat) { e.shat = false; const q = ePos(e); burst(q[0], q[1], 10, '#dff6ff', 80, .4, 2, true); } if (kind) { e.lk = kind; stats.dmgBy[kind] = (stats.dmgBy[kind] || 0) + dmg; } numPop(e, dmg, type); SFX.play('hit'); if (base >= 30 && e.type !== 'boss') e.d = Math.max(0, e.d - 2.5); return dmg;
}
function muzzle(t) {
  const p = PADS()[t.pad], hi = headInfo(t);
  if (hi) { const d = (1 - hi.cx) * hi.w; return [p[0] + Math.cos(t.aim) * d, p[1] - 3 + Math.sin(t.aim) * d]; }
  const sp = spr('t_' + t.kind + '_' + t.lvl), m = MUZ[t.kind];
  if (!sp) return [p[0], p[1]];
  const h = TH[t.lvl], w = sp.naturalWidth / sp.naturalHeight * h, sg = flipOf(t) ? -1 : 1;
  return [p[0] + sg * m[0] * w, p[1] - h * .32 + m[1] * h];
}
const TH = [0, 50, 56, 62, 68];
const flipOf = t => Math.cos(t.ang) < 0 && (t.kind === 'rail' || t.kind === 'missile');

function useStrike(x, y) { crumb('strike');
  if (G.strike > 0) return;
  SFX.play('strike'); G.strike = 45 * cdMult(); stats.abilities++; G.abUsed = (G.abUsed || 0) + 1; save(); G.shake = .8;
  for (const e of G.enemies) { const q = ePos(e); if (Math.hypot(q[0]-x, q[1]-y) <= 55) { dealDamage(e, 160 + G.wave * 14, 'explosive', 99); } }
  G.fx.push({ k: 'strike', p: [x, y], t: 0 }); G.fx.push({ k: 'skybeam', p: [x, y], t: 0 }); burst(x, y, 40, '#ffd24a', 140, .9, 3, true);
}
function useRepair() { crumb('repair'); if (!prog.ab.repair || G.repairUsed || G.over || G.lives >= G.maxLives) return; G.abUsed++; SFX.play('repair'); G.repairUsed = true; G.lives = Math.min(G.maxLives, G.lives + 5); G.fx.push({ k: 'heal', t: 0 }); flash('Repaired +5 lives'); hud(); }
function useOver() { crumb('overcharge'); if (!prog.ab.over || G.overCd > 0 || G.over || !G.running) return; SFX.play('boost'); for (const t of G.towers) { t.frz = 0; t.warn = 0; } G.overT = 8; G.overCd = 50 * cdMult(); stats.abilities++; G.abUsed = (G.abUsed || 0) + 1; save(); flash('Overcharge!'); for (const t of G.towers) { const p0 = PADS()[t.pad]; G.fx.push({ k: 'merge', p: p0, t: 0, col: '#ffd24a' }); burst(p0[0], p0[1], 10, '#ffd24a', 70, .6, 2, true); } }
function useFreeze() { crumb('freeze'); if (G.freeze > 0 || !G.running) return; SFX.play('freeze'); G.freeze = 40 * cdMult(); G.freezeT = 4; stats.abilities++; G.abUsed = (G.abUsed || 0) + 1; save(); G.fx.push({ k: 'freeze', t: 0 }); for (const e of G.enemies) { const q = ePos(e); G.fx.push({ k: 'ice', p: [q[0], q[1] - (ENEMY[e.type].air ? 14 : 0)], t: 0 }); } }

function killEnemy(e, i) {
  const def = ENEMY[e.type], q = ePos(e), air = def.air;
  G.gold += def.gold; G.enemies.splice(i, 1); hud();
  if (e.drainT > 0) { const pw = rk('siphon.sp') ? 60 : 30; burst(q[0], q[1], 16, '#b07aff', 100, .6, 2.4, true); G.fx.push({ k: 'ring', p: [q[0], q[1]], r: 42, t: 0 }); for (const o of G.enemies) { const oq = ePos(o); if (Math.hypot(oq[0] - q[0], oq[1] - q[1]) <= 42) { dealDamage(o, pw, 'energy', 99, 'siphon'); o.drainT = Math.max(o.drainT || 0, 2); o.drainPow = Math.max(o.drainPow || 0, 4); } } }
  stats.kills++; stats.byType[e.type] = (stats.byType[e.type] || 0) + 1; if (def.air) stats.air++; if (e.type === 'boss') stats.bossKills++; if (e.lk) stats.mk[e.lk] = (stats.mk[e.lk] || 0) + 1;
  if (stats.kills % 25 === 0 || e.type === 'boss') checkMedals();
  const big = e.type === 'boss' ? 4 : e.type === 'brute' || e.type === 'bomber' ? 2 : 1;
  SFX.play(big >= 2 ? 'bigdie' : 'die'); G.decals.push({ x: q[0], y: q[1], r: 8 + big * 6, t: 0 }); G.nums.push({ x: q[0], y: q[1] - (air ? 26 : 16), t: 0, text: '+' + def.gold, col: NCOL.gold, big: false });
  G.fx.push({ k: 'light', p: [q[0], q[1]], col: def.col, r: 40 + big * 22, t: 0 });
  G.fx.push({ k: 'corpse', type: e.type, p: [q[0], q[1] - (air ? 14 : 0)], flip: posAt(e.pi, e.d + 3)[0] < q[0], t: 0 });
  burst(q[0], q[1], 8 * big, def.col, 70 * Math.sqrt(big), .6, 2.2, true);
  burst(q[0], q[1], 5 * big, '#555a66', 40, .9, 3, false);
  if (big >= 2) { G.fx.push({ k: 'puff', p: q, t: 0, col: def.col }); G.shake = Math.max(G.shake, e.type === 'boss' ? 1 : .25); }
}

const VENT_R = 78, HEAT_DUR = () => [3.5, 4.5, 5.5][TIER];
function heatStep(dt) {
  for (let i = G.ores.length - 1; i >= 0; i--) if (G.clock - G.ores[i].born > G.ores[i].life) G.ores.splice(i, 1);
  for (const t of G.towers) { if (t.warnH > 0) t.warnH -= dt; if (t.frz > 0 && t.fzKind === 'heat' && Math.random() < dt * 9) { const p = PADS()[t.pad]; part(p[0] + (Math.random() - .5) * 14, p[1] - 12, (Math.random() - .5) * 8, -16, .8, 3, 'rgba(120,110,110,.6)', false); } }
  for (const v of G.vs) {
    v.t -= dt; const p = PADS()[v.pad];
    if (v.t <= 2.2 && !v.warn) { v.warn = true; for (const t of G.towers) { const q = PADS()[t.pad]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) <= VENT_R && TOWERS[t.kind].elem !== 'ice' && !(t.frz > 0)) t.warnH = 2.2; } if (!G.hzSeen) { G.hzSeen = true; flash('🌋 Vent warning!'); } }
    if (v.t <= 0) {
      v.warn = false; v.t = Math.max(6, (14 - CUR.idx * .7) * [1, .8, .6][TIER]) * (.85 + Math.random() * .3);
      G.fx.push({ k: 'erupt', p: [p[0], p[1]], t: 0 }); G.shake = Math.max(G.shake, .35); SFX.play('erupt'); burst(p[0], p[1], 22, '#ff8a3a', 110, .8, 2.6, true);
      if (G.ores.length < 3) { let ox = p[0], oy = p[1] + 30, bestd = -1; for (let tr = 0; tr < 14; tr++) { const a = Math.random() * 6.283, r = 34 + Math.random() * 14, cx = Math.max(16, Math.min(344, p[0] + Math.cos(a) * r)), cy = Math.max(30, Math.min(570, p[1] + Math.sin(a) * r)); let dl = 1e9; for (const P of CUR.paths) for (let i = 1; i < P.length; i++) { const A = P[i - 1], B = P[i], dx = B[0] - A[0], dy = B[1] - A[1], u = Math.max(0, Math.min(1, ((cx - A[0]) * dx + (cy - A[1]) * dy) / (dx * dx + dy * dy || 1))); dl = Math.min(dl, Math.hypot(A[0] + dx * u - cx, A[1] + dy * u - cy)); } if (dl > bestd) { bestd = dl; ox = cx; oy = cy; } if (dl >= 26) break; } G.ores.push({ x: ox, y: oy, born: G.clock, life: 10 }); if (!G.oreTip0) { G.oreTip0 = true; flash('Magma crystals pop out of vents: tap them for energy'); } burst(ox, oy, 8, '#ffc060', 60, .5, 2, true); }
      for (const t of G.towers) { const q = PADS()[t.pad]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) <= VENT_R && TOWERS[t.kind].elem !== 'ice') { t.frz = HEAT_DUR(); t.hzMax = t.frz; t.fzKind = 'heat'; t.warnH = 0; crumb('overheat ' + t.kind); } }
    }
  }
}
let LAVA = null;
// real flowing lava: work out which way each stretch of the painted river runs (from the shape of the glowing channel), then slide the paint along that direction on the GPU, cross-fading two phases so it never snaps
// ONE shared WebGL context for every animated map background (a new context per level used to pile up and freeze phones after about ten levels)
let LGL = null;
function buildLavaGL(bc, Hm, mw, mh, mode) {
  if (LGL === false) return null;
  let g, gl; if (LGL) { g = LGL.g; gl = LGL.gl; g.width = mw; g.height = mh; } else { try { g = document.createElement('canvas'); g.width = mw; g.height = mh; gl = g.getContext('webgl', { antialias: false, preserveDrawingBuffer: true }); } catch (e) { LGL = false; return null; } if (!gl) { LGL = false; return null; } }
  const fw = Math.ceil(mw / 4), fh = Math.ceil(mh / 4), N = fw * fh, hs = new Float32Array(N);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) hs[Math.min(fh - 1, y >> 2) * fw + Math.min(fw - 1, x >> 2)] += Hm[y * mw + x] / 16;
  const box = (a, r) => { const t = new Float32Array(N), o = new Float32Array(N); for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { let sm = 0, c = 0; for (let k = -r; k <= r; k++) { const xx = x + k; if (xx >= 0 && xx < fw) { sm += a[y * fw + xx]; c++; } } t[y * fw + x] = sm / c; } for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) { let sm = 0, c = 0; for (let k = -r; k <= r; k++) { const yy = y + k; if (yy >= 0 && yy < fh) { sm += t[yy * fw + x]; c++; } } o[y * fw + x] = sm / c; } return o; };
  const hb = box(hs, 1), gxx = new Float32Array(N), gxy = new Float32Array(N), gyy = new Float32Array(N);
  for (let y = 1; y < fh - 1; y++) for (let x = 1; x < fw - 1; x++) { const gx = hb[y * fw + x + 1] - hb[y * fw + x - 1], gy = hb[(y + 1) * fw + x] - hb[(y - 1) * fw + x]; gxx[y * fw + x] = gx * gx; gxy[y * fw + x] = gx * gy; gyy[y * fw + x] = gy * gy; }
  let a = box(box(box(gxx, 4), 4), 4), b = box(box(box(gxy, 4), 4), 4), c = box(box(box(gyy, 4), 4), 4);
  const hh = box(hs, 2), fd = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) {
    const A = a[i] - c[i], B = 2 * b[i], phi = .5 * Math.atan2(B, A), coh = Math.min(1, Math.sqrt(A * A + B * B) / (a[i] + c[i] + 1e-9));
    let fx = -Math.sin(phi), fy = Math.cos(phi); if (fy < 0) { fx = -fx; fy = -fy; }
    let dx = (1 - coh) * 0 + coh * fx, dy = (1 - coh) * 1 + coh * fy; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    fd[i * 4] = (dx * .5 + .5) * 255; fd[i * 4 + 1] = (dy * .5 + .5) * 255; fd[i * 4 + 2] = Math.min(255, hh[i] * 255 * 1.6); fd[i * 4 + 3] = 255;
  }
  let pr; if (LGL) { pr = LGL.pr; gl.useProgram(pr); } else {
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x * .5 + .5, .5 - p.y * .5); gl_Position = vec4(p, 0., 1.); }'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float; varying vec2 uv; uniform sampler2D uB, uF; uniform float uT, uM;\n' +
    'float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' +
    'void main(){ if (uM > .5) { vec2 w0 = vec2(sin(uv.y * 30. + uT * .9), cos(uv.x * 26. + uT * .8)) * .0012; vec3 b = texture2D(uB, uv + w0).rgb; float mx = max(b.r, max(b.g, b.b)), mn = min(b.r, min(b.g, b.b)), em = smoothstep(.5, .85, mx) * smoothstep(.22, .55, (mx - mn) / (mx + .001)), lum = dot(b, vec3(.3, .59, .11));\n' +
    '  float sw = pow(.5 + .5 * sin(6.2831 * (uv.y * 1.1 + uv.x * .35 - uT * .1)), 7.), br = .5 + .5 * sin(uT * 1.7 + uv.x * 9. + uv.y * 5.);\n' +
    '  vec3 col = b * (1. + em * (.55 * br + 2.2 * sw)); col *= 1. + .03 * sin(uT * .7 + uv.y * 50.);\n' +
    '  float h = hs(floor(uv * vec2(260., 420.)) + floor(uT * 4.)); float sp = step(.9965, h) * smoothstep(.45, .8, lum) * (.4 + .6 * sin(uT * 7. + h * 80.)); col += vec3(.85, .93, 1.) * sp * .9;\n' +
    '  gl_FragColor = vec4(col, 1.); return; }\n' +
    ' vec4 fl = texture2D(uF, uv); vec2 d = (fl.rg - .5) * 2.; float heat = fl.b;\n' +
    ' float sp = .26, t1 = fract(uT * sp), t2 = fract(uT * sp + .5), w = abs(1. - 2. * t1);\n' +
    ' vec2 wob = vec2(sin(uv.y * 40. + uT * 1.3), cos(uv.x * 34. + uT * 1.1)) * .0025 * heat;\n' +
    ' vec3 c1 = texture2D(uB, uv - d * .075 * t1 + wob).rgb, c2 = texture2D(uB, uv - d * .075 * t2 + wob).rgb, base = texture2D(uB, uv).rgb;\n' +
    ' vec3 fc = mix(c1, c2, w); fc *= 1. + .16 * sin(uT * 2.2 + uv.y * 26. + uv.x * 9.) * heat;\n' +
    ' gl_FragColor = vec4(mix(base, fc, smoothstep(.08, .45, heat)), 1.); }'));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { LGL = false; return null; } gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  LGL = { g, gl, pr, tex: [] }; }
  const tex = (unit, fn) => { if (LGL.tex[unit]) gl.deleteTexture(LGL.tex[unit]); const t = gl.createTexture(); LGL.tex[unit] = t; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); fn(); };
  tex(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bc));
  tex(1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, fd));
  gl.uniform1i(gl.getUniformLocation(pr, 'uB'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'uF'), 1);
  const uT = gl.getUniformLocation(pr, 'uT'); gl.uniform1f(gl.getUniformLocation(pr, 'uM'), mode ? 1 : 0); gl.viewport(0, 0, mw, mh);
  return { g, draw: t => { gl.uniform1f(uT, t / 1000); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } };
}
// molten rivers wandering down the middle catwalk: soft glow, hot core, slow slugs of brighter lava
const RIV = [[-.05, .05, .0062, 0, 1], [.045, .046, .0079, 2.3, .8], [.0, .03, .0105, 4.4, 1.15]];
function lavaRivers(time) {
  const W = cv.width, H = cv.height, S = W / 412, cx = W * .52; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  RIV.forEach((r, k) => {
    const pts = []; for (let y = -20; y <= H + 20; y += 12 * S) { const f = y / S; pts.push([cx + W * r[0] + W * r[1] * (Math.sin(f * r[2] * 2.2 + r[3]) * .7 + Math.sin(f * r[2] * 5.3 + k * 2) * .3) + W * .01 * Math.sin(f * .05 + time / 5000 + k), y]); }
    const path = () => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); };
    const sc = (.9 + .2 * Math.sin(time / 1700 + k * 2)) * S, pu = .85 + .15 * Math.sin(time / 420 + k * 1.7);
    ctx.globalCompositeOperation = 'source-over'; path(); ctx.strokeStyle = 'rgba(12,4,2,.38)'; ctx.lineWidth = 34 * sc; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    [[26, .1], [19, .16], [13, .3]].forEach(l => { path(); ctx.strokeStyle = 'rgba(255,80,10,' + l[1] * pu + ')'; ctx.lineWidth = l[0] * sc; ctx.stroke(); });
    path(); ctx.strokeStyle = 'rgba(255,135,25,.85)'; ctx.lineWidth = 8 * sc; ctx.stroke();
    path(); ctx.strokeStyle = 'rgba(255,190,80,.5)'; ctx.lineWidth = 3.6 * sc; ctx.stroke();
    path(); ctx.setLineDash([34 * S, 90 * S]); ctx.lineDashOffset = -time * .035 * r[4] * S; ctx.strokeStyle = 'rgba(255,235,170,.38)'; ctx.lineWidth = 4.2 * sc; ctx.stroke(); ctx.setLineDash([]);
    for (let b = 0; b < 3; b++) { const t2 = ((time / 3600 * r[4] + b / 3 + k * .27) % 1), y = t2 * (H + 40) - 20, i = Math.min(pts.length - 1, Math.max(0, Math.round((y + 20) / (12 * S)))), q = pts[i], a = Math.sin(t2 * Math.PI); const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 12 * S); g.addColorStop(0, 'rgba(255,230,150,' + .55 * a + ')'); g.addColorStop(1, 'rgba(255,120,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q[0], q[1], 12 * S, 0, 7); ctx.fill(); }
  });
  ctx.restore();
}
// animated lava: find the glowing lava in the backdrop once, then sweep moving bright bands through only those pixels
function lavaFlow(bgi, time) {
  const bv = CUR.bgv || 0, lava = LV === 4, key = LV + '|' + cv.width + 'x' + cv.height + '|' + bv, mw = Math.max(90, Math.round(cv.width / 1.7)), mh = Math.max(150, Math.round(cv.height / 1.7));
  if (!LAVA || LAVA.key !== key) {
    const c = document.createElement('canvas'); c.width = mw; c.height = mh; const x = c.getContext('2d');
    x.scale(mw / cv.width, mh / cv.height);
    if (bv === 1 || bv === 3) { x.translate(cv.width, 0); x.scale(-1, 1); } if (bv === 2 || bv === 3) { x.translate(0, cv.height); x.scale(1, -1); }
    const k = Math.max(cv.width / bgi.naturalWidth, cv.height / bgi.naturalHeight) * (1.05 + (bv === 2 ? .25 : 0));
    x.drawImage(bgi, (cv.width - bgi.naturalWidth * k) / 2, (cv.height - bgi.naturalHeight * k) / 2, bgi.naturalWidth * k, bgi.naturalHeight * k);
    const bc = document.createElement('canvas'); bc.width = mw; bc.height = mh; bc.getContext('2d').drawImage(c, 0, 0); const Hm = new Float32Array(mw * mh);
    let id; try { id = x.getImageData(0, 0, mw, mh); } catch (e) { LAVA = { key, off: 1 }; return; }
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], bl = d[i + 2], q = Math.max(0, Math.min(1, (r - 150) / 90)), org = Math.max(0, Math.min(1, (r * .85 - g) / 40)); const mxx = Math.max(r, g, bl), mnn = Math.min(r, g, bl); Hm[i >> 2] = lava ? (bl < 140 ? Math.pow(q, 1.6) * org : 0) : Math.max(0, Math.min(1, (mxx - 130) / 90)) * Math.max(0, Math.min(1, ((mxx - mnn) / (mxx + 1) - .2) / .3)); d[i + 3] = lava && bl < 140 ? Math.pow(q, 1.6) * org * 135 : 0; if (lava) { d[i + 1] = Math.min(190, g * 1.05); d[i + 2] = Math.min(50, bl); } }
    x.putImageData(id, 0, 0);
    const t = document.createElement('canvas'); t.width = mw; t.height = mh;
    let fl = null; try { fl = buildLavaGL(bc, Hm, mw, mh, !lava); } catch (e) { logErr('lava gl: ' + e.message, 'gl'); }
    LAVA = { key, mask: c, tmp: t, ctx: t.getContext('2d'), mw, mh, fl };
  }
  if (LAVA.off) return;
  if (LAVA.fl) { LAVA.fl.draw(time); const dx = Math.sin(time / 9000) * 7, dy = Math.cos(time / 11000) * 7; ctx.drawImage(LAVA.fl.g, dx - 8, dy - 8, cv.width + 16, cv.height + 16); ctx.fillStyle = 'rgba(4,8,22,' + (LV === 2 ? .5 : .34) + ')'; ctx.fillRect(0, 0, cv.width, cv.height); return; }
  const x = LAVA.ctx, w = LAVA.mw, h = LAVA.mh;
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); x.globalAlpha = .5 + .2 * Math.sin(time / 900); x.drawImage(LAVA.mask, 0, 0); x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-atop';
  const band = (period, speed, col, a, slant) => { const o = (time * speed) % period; for (let y = -period + o; y < h + period; y += period) { const g = x.createLinearGradient(0, y, slant, y + period); g.addColorStop(0, 'rgba(255,200,80,0)'); g.addColorStop(.5, col); g.addColorStop(1, 'rgba(255,200,80,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, y, w, period); } x.globalAlpha = 1; };
  band(70, .018, 'rgba(255,235,150,1)', .95, 26); band(110, .011, 'rgba(255,150,40,1)', .8, -30); band(46, .03, 'rgba(255,255,220,1)', .55, 14);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = .55;
  const k2 = 1.05, dx = Math.sin(time / 9000) * 7, dy = Math.cos(time / 11000) * 7; ctx.drawImage(LAVA.tmp, dx, dy, cv.width, cv.height);
  ctx.globalAlpha = .2 + .08 * Math.sin(time / 600); ctx.drawImage(LAVA.tmp, dx - 5, dy - 5, cv.width + 10, cv.height + 10);
  ctx.restore();
}
function drawVent(i, p, time) {
  const v = G.vs.find(x => x.pad === i), warn = v && v.warn, pu = .5 + .5 * Math.sin(time / 260 + i);
  ctx.save(); ctx.translate(p[0], p[1]);
  ctx.beginPath(); ctx.arc(0, 0, VENT_R, 0, 7); ctx.setLineDash([4, 6]); ctx.strokeStyle = warn ? 'rgba(255,90,40,' + (.5 + .4 * Math.sin(time / 80)) + ')' : 'rgba(255,140,60,.22)'; ctx.lineWidth = warn ? 3 : 1.5; ctx.stroke(); ctx.setLineDash([]);
  ctx.globalCompositeOperation = 'lighter'; glow(0, 0, warn ? 34 : 26, '#ff5a1a', warn ? .9 : .4 + .2 * pu);
  ctx.globalCompositeOperation = 'source-over'; const vim = spr('p_vent'); if (vim) { const vw = 50 + (warn ? 3 * Math.sin(time / 50) : 0), vh = vim.naturalHeight / vim.naturalWidth * vw; ctx.drawImage(vim, -vw / 2, -vh / 2 - 2, vw, vh); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (warn ? .55 : .2) + .15 * pu; ctx.drawImage(vim, -vw / 2, -vh / 2 - 2, vw, vh); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (warn) { ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; const wi = spr('ic_warn'); if (wi) ctx.drawImage(wi, -9, -33, 18, 18); }
  ctx.restore();
}
const hazardInterval = () => Math.max(5, (16 - CUR.idx * .9) * [1, .75, .55][TIER]) * (.8 + Math.random() * .4);
const HZ_DUR = () => [4, 5, 6][TIER];
function breakShard(sh) {
  sh.dead = 1; stats.shards = (stats.shards || 0) + 1; G.shardHit++;
  burst(sh.x, sh.y - 6, 26, '#cfefff', 130, .9, 2.2, true); burst(sh.x, sh.y - 4, 10, '#6fc4ff', 70, 1.1, 3.4, true);
  G.fx.push({ k: 'ring', p: [sh.x, sh.y], r: 34, t: 0 }); SFX.play('shatter');
  const g = 8; G.gold += g; G.nums.push({ x: sh.x, y: sh.y - 10, t: 0, text: '+' + g, col: NCOL.gold, big: false }); hud();
  if (!G.shardTip) { G.shardTip = true; flash('Ice shards fall from above and block shots: tap to break them for energy'); }
}
function shardStep(dt) {
  if (!G.running) return;
  for (let i = G.shards.length - 1; i >= 0; i--) {
    const sh = G.shards[i];
    if (sh.dead) { G.shards.splice(i, 1); continue; }
    if (sh.delay > 0) {
      sh.delay -= dt;
      if (sh.delay <= 0) { sh.delay = 0; sh.born = G.clock; G.shake = Math.max(G.shake, .4); SFX.play('crash'); burst(sh.x, sh.y, 24, '#dff4ff', 120, .7, 2.4, true); burst(sh.x, sh.y, 12, '#7cc8ff', 70, .9, 3.2, true); G.fx.push({ k: 'ring', p: [sh.x, sh.y], r: 40, t: 0 }); G.decals.push({ x: sh.x, y: sh.y, r: 16, t: 0 }); }
    }
  }
  G.shT -= dt;
  if (G.shT <= 0) {
    G.shT = 6 + Math.random() * 5;
    if (G.shards.length < 5) { const p = pickShards(PADS(), CUR.paths, Math.random, 1, G.shards.map(o => [o.x, o.y]))[0]; if (p) G.shards.push({ x: p[0], y: p[1], sz: p[2], sd: p[3], dead: 0, born: 0, delay: 1.5 }); }
  }
}
function collectOre(o) {
  G.ores.splice(G.ores.indexOf(o), 1); if (o.zone) { o.zone.life = 0; burst(o.zone.x, o.zone.y, 30, '#c9a0ff', 150, .8, 2.6, true); } burst(o.x, o.y - 6, 18, '#ffd27a', 110, .7, 2.2, true); G.fx.push({ k: 'ring', p: [o.x, o.y], r: 28, t: 0 }); SFX.play('shatter');
  const g = 8; G.gold += g; G.nums.push({ x: o.x, y: o.y - 12, t: 0, text: '+' + g, col: NCOL.gold, big: false }); hud(); stats.ores = (stats.ores || 0) + 1;
}
function drawOres(time) {
  for (const o of G.ores) {
    const im = spr(o.im || 'p_ore'); if (!im) continue;
    const age = G.clock - o.born, left = o.life - age, pop = Math.min(1, age / .35), e = 1 - Math.pow(1 - pop, 3), bob = Math.sin(time / 260 + o.x) * 1.6, hgt = 42 * e, wid = im.naturalWidth / im.naturalHeight * hgt;
    if (left < 2.5 && Math.floor(time / 130) % 2) continue;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(o.x, o.y - 8 + bob, 0, o.x, o.y - 8 + bob, 32); gl.addColorStop(0, 'rgba(' + (o.col || '255,170,60') + ',' + (.45 + .15 * Math.sin(time / 200)) + ')'); gl.addColorStop(1, 'rgba(' + (o.col || '255,120,20') + ',0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(o.x, o.y - 8 + bob, 32, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 4, wid * .4, 3, 0, 0, 7); ctx.fill();
    ctx.drawImage(im, o.x - wid / 2, o.y + 4 - hgt + bob, wid, hgt); ctx.restore();
  }
}
function drawShards(time) {
  for (const sh of G.shards) {
    if (sh.dead > 0) continue;
    if (sh.delay > 0) { const f = 1 - sh.delay / 1.5, pu = .5 + .5 * Math.sin(time / 70); ctx.save(); ctx.translate(sh.x, sh.y); ctx.beginPath(); ctx.ellipse(0, 3, 10 + 8 * f, 5 + 3 * f, 0, 0, 7); ctx.fillStyle = 'rgba(120,200,255,' + (.12 + .2 * f) + ')'; ctx.fill(); ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(190,235,255,' + (.5 + .4 * pu) + ')'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
      const fz = sh.sz * 12, fy = -Math.pow(Math.min(1, sh.delay / .5), 2) * 330; if (sh.delay < .5) { ctx.globalCompositeOperation = 'lighter'; const tr = ctx.createLinearGradient(0, fy - 90, 0, fy); tr.addColorStop(0, 'rgba(160,220,255,0)'); tr.addColorStop(1, 'rgba(200,240,255,.7)'); ctx.fillStyle = tr; ctx.fillRect(-4, fy - 110, 8, 100); ctx.globalCompositeOperation = 'source-over'; const im = spr('p_shard'); if (im) { const hh = fz * 3.1, ww = im.naturalWidth / im.naturalHeight * hh; ctx.drawImage(im, -ww / 2, fy + 8 - hh, ww, hh); } }
      ctx.restore(); continue; }
    const grow = Math.min(1, (G.clock - sh.born + .001) / .25), e = 1 - Math.pow(1 - grow, 3), z = sh.sz * e * 12;
    ctx.save(); ctx.translate(sh.x, sh.y);
    if (sh.blk && G.clock - sh.blk < .6) { ctx.beginPath(); ctx.arc(0, -z * .6, SHARD_R + 5 + 3 * Math.sin(time / 90), 0, 7); ctx.setLineDash([4, 4]); ctx.strokeStyle = 'rgba(190,235,255,.9)'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle = 'rgba(0,10,30,.45)'; ctx.beginPath(); ctx.ellipse(1, 6, 3 + z * .95, 3.4, 0, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(0, -z * .5, 0, 0, -z * .5, z * 2.1); gl.addColorStop(0, 'rgba(120,210,255,' + (.34 + .1 * Math.sin(time / 700 + sh.sd)) + ')'); gl.addColorStop(1, 'rgba(120,210,255,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, -z * .5, z * 2.1, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
    const im = spr('p_shard'); if (im) { const hh = z * 3.1, ww = im.naturalWidth / im.naturalHeight * hh; ctx.drawImage(im, -ww / 2, 8 - hh, ww, hh); }
    const gp = (time / 900 + sh.sd) % 3; if (gp < 1) { const a = Math.sin(gp * Math.PI), gx = Math.sin(sh.sd) * z * .3, gy = -z * (1.2 + Math.cos(sh.sd) * .4); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(gx - 5 * a, gy); ctx.lineTo(gx + 5 * a, gy); ctx.moveTo(gx, gy - 5 * a); ctx.lineTo(gx, gy + 5 * a); ctx.stroke(); }
    ctx.restore();
  }
}
function hazardStep(dt) {
  G.hzT -= dt;
  for (const t of G.towers) {
    if (t.warn > 0) { t.warn -= dt; if (t.warn <= 0) { t.frz = HZ_DUR(); t.hzMax = t.frz; t.fzKind = 'ice'; const p = PADS()[t.pad]; G.fx.push({ k: 'ice', p: [p[0], p[1] - 14], t: 0 }); burst(p[0], p[1], 14, '#cfeeff', 70, .6, 2, true); SFX.play('freeze'); crumb('frozen ' + t.kind); } }
    if (t.frz > 0) { t.frz -= dt; if (t.frz <= 0) t.frz = 0; }
  }
  if (G.hzT <= 0) {
    const cand = G.towers.filter(t => !(t.frz > 0) && !(t.warn > 0) && TOWERS[t.kind].elem !== 'fire');
    if (cand.length) { cand[Math.floor(Math.random() * cand.length)].warn = 2; if (!G.hzSeen) { G.hzSeen = true; flash('❄ Frost storm!'); } }
    G.hzT = hazardInterval();
  }
}
function step(dt) {
  if (G.over) return;
  if (CUR.hazard === 'frost' && G.running) hazardStep(dt);
  if (CUR.hazard === 'heat' && G.running) heatStep(dt);
  if (CUR.hazard === 'storm' && G.running) stormStep(dt);
  if (CUR.hazard === 'gale' && G.running) galeStep(dt);
  if (CUR.hazard === 'flare' && G.running) flareStep(dt);
  if (CUR.hazard === 'haze' && G.running) hazeStep(dt);
  if (CUR.hazard === 'frost') shardStep(dt);
  G.overT = Math.max(0, G.overT - dt); G.overCd = Math.max(0, G.overCd - dt);
  G.t += dt; G.clock += dt; G.strike = Math.max(0, G.strike - dt); G.freeze = Math.max(0, G.freeze - dt); G.freezeT = Math.max(0, G.freezeT - dt); G.shake = Math.max(0, G.shake - dt * 2);
  while (G.spawnQ.length && G.spawnQ[0].at <= G.t) spawn(G.spawnQ.shift().type);
  if (autoWave && !G.running && G.wave > 0 && G.wave < maxWave() && G.autoT > 0) { G.autoT -= dt; if (G.autoT <= 0) sendWave(); hud(); }
  for (const e of G.enemies) { e.slow = G.freezeT > 0 ? .6 : 0; if (e.hs > 0) { e.hs -= dt; e.slow = Math.max(e.slow, .2); } }
  for (const t of G.towers) if (t.kind === 'cryo' && !(t.frz > 0)) {
    const s = tStats(t), p = PADS()[t.pad]; let any = false;
    for (const e of G.enemies) { const q = ePos(e); if (Math.hypot(q[0]-p[0], q[1]-p[1]) <= s.range) { e.slow = Math.max(e.slow, s.slow); any = true; } }
    t.ring -= dt; if (any && t.ring <= 0) { t.ring = 1.3; G.fx.push({ k: 'ring', p, r: s.range, t: 0 }); SFX.play('cryo'); }
    t.acc -= dt; if (t.acc <= 0) { t.acc = any ? .07 : .22; const a = Math.random() * 6.283; part(p[0] + Math.cos(a) * 8, p[1] - 22, Math.cos(a) * 8, -14 - Math.random() * 10, .9, 1.6, '#cfeeff', true); }
  }
  for (const t of G.towers) if (t.kind === 'wind' && !(t.frz > 0)) {
    const s = tStats(t), p = PADS()[t.pad]; t.cd = (t.cd || 0) - dt; t.rec = Math.max(0, t.rec - dt * 2);
    const hit = G.enemies.filter(e => { const q = ePos(e); return Math.hypot(q[0] - p[0], q[1] - p[1]) <= s.range; });
    if (hit.length && t.cd <= 0) {
      t.cd = s.rate; t.rec = 1; G.fx.push({ k: 'ring', p, r: s.range, t: 0 }); SFX.play('gust');
      hit.forEach(e => { e.d = Math.max(0, e.d - s.push * (e.type === 'boss' ? .35 : 1)); dealDamage(e, s.dmg, 'kinetic', 0, 'wind'); const q = ePos(e); burst(q[0], q[1] - 6, 4, '#bff5e6', 60, .35, 1.8, true); });
    }
  }
  for (const t of G.towers) if (t.kind === 'stun' && !(t.frz > 0)) {
    const s = tStats(t), p = PADS()[t.pad]; t.cd = (t.cd || 0) - dt; t.rec = Math.max(0, t.rec - dt * 2);
    const hit = G.enemies.filter(e => { const q = ePos(e); return Math.hypot(q[0] - p[0], q[1] - p[1]) <= s.range; });
    if (hit.length && t.cd <= 0) {
      t.cd = s.rate; t.rec = 1; G.fx.push({ k: 'ring', p, r: s.range, t: 0 }); SFX.play('emp'); G.shake = Math.max(G.shake, .12);
      hit.forEach(e => { e.stun = Math.max(e.stun || 0, s.stun * (e.type === 'boss' ? .3 : 1)); const q = ePos(e); burst(q[0], q[1] - 6, 5, '#9fe0ff', 50, .35, 1.8, true); });
    }
  }
  for (const t of G.towers) if (t.kind === 'gravity' && !(t.frz > 0)) {
    const s = tStats(t), p = PADS()[t.pad]; let any = false;
    for (const e of G.enemies) { const q = ePos(e); if (Math.hypot(q[0] - p[0], q[1] - p[1]) <= s.range) { const rs = Math.max(.12, 1 - (e.pulled || 0) / 7); e.pulled = (e.pulled || 0) + dt; e.d = Math.max(0, e.d - s.pull * rs * (e.type === 'boss' ? .3 : 1) * dt); e.slow = Math.max(e.slow, .18); any = true; } }
    t.ring -= dt; if (any && t.ring <= 0) { t.ring = 1.0; G.fx.push({ k: 'vortex', p, r: s.range, t: 0 }); SFX.play('gravity'); }
    t.acc -= dt; if (t.acc <= 0) { t.acc = any ? .05 : .2; const a = Math.random() * 6.283, rr = s.range * (.7 + Math.random() * .3); part(p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr, -Math.cos(a) * rr * 1.1 - Math.sin(a) * 18, -Math.sin(a) * rr * 1.1 + Math.cos(a) * 18, .8, 1.6, '#9aa8ff', true); }
  }
  for (let i = G.enemies.length - 1; i >= 0; i--) {
    const e = G.enemies[i], def = ENEMY[e.type];
    e.flash = Math.max(0, e.flash - dt);
    if (e.frostT > 0) { e.frostT -= dt; if (e.frostT <= 0) e.frost = 0; }
    if (e.burnT > 0) {
      e.burnT -= dt; const bd = e.burnStacks * e.burnPow * (e.burnMul || 1) * dt; e.hp -= bd; e.bAcc = (e.bAcc || 0) + bd; e.lk = 'fire'; stats.dmgBy.fire = (stats.dmgBy.fire || 0) + bd;
      if (e.bAcc >= 7) { numPop(e, e.bAcc, 'fire'); e.bAcc = 0; }
      if (Math.random() < dt * 9) { const q = ePos(e); part(q[0] + (Math.random() - .5) * 8, q[1] - 8, (Math.random() - .5) * 10, -22, .45, 1.8, '#ff9a3a', true); }
      if (e.burnT <= 0) e.burnStacks = 0;
    }
    if (e.drainT > 0) { e.drainT -= dt; const dd = e.drainPow * elemMult(e.elem ? { elem: e.elem } : def, 'siphon') * dt; e.hp -= dd; e.lk = 'siphon'; stats.dmgBy.siphon = (stats.dmgBy.siphon || 0) + dd; if (Math.random() < dt * 10) { const q = ePos(e); part(q[0] + (Math.random() - .5) * 8, q[1] - 8, (Math.random() - .5) * 12, -18, .5, 1.8, '#b07aff', true); } }
    if (e.fz > 0) { e.fz -= dt; e.slow = 1; }
    if (e.stun > 0) { e.stun -= dt; if (Math.random() < dt * 16) { const q = ePos(e); part(q[0] + (Math.random() - .5) * 14, q[1] - 6 - Math.random() * 8, (Math.random() - .5) * 40, (Math.random() - .5) * 40, .22, 1.6, '#bfe9ff', true); } }
    if (e.gust > 0) e.gust -= dt;
    e.d += def.sp * (1 - e.slow) * (e.stun > 0 ? 0 : 1) * (e.gust > 0 ? 1.35 : 1) * CUR.spMult * dt;
    if (e.slow > 0 && Math.random() < .15) { const q = ePos(e); part(q[0] + (Math.random()-.5) * 10, q[1] - 6, 0, -10, .5, 1.4, '#bfe6ff', true); }
    if (e.hp <= 0) { killEnemy(e, i); continue; }
    if (e.d >= PL[e.pi].len) {
      G.lives = Math.max(0, G.lives - def.leak); G.enemies.splice(i, 1); G.fx.push({ k: 'hit', t: 0 }); G.fx.push({ k: 'coreHit', t: 0 }); G.shake = .5; SFX.play('leak'); hud();
      if (G.lives <= 0) { endGame(false); return; }
    }
  }
  for (const t of G.towers) {
    t.rec = Math.max(0, t.rec - dt * 5);
    const s = tStats(t), p = PADS()[t.pad];
    if (t.frz > 0) { t.beamOn = null; t.has = false; continue; }
    if (t.kind === 'gravity' || t.kind === 'stun' || t.kind === 'wind' || t.kind === 'harvest') continue;
    let best = null, bd = -1;
    let blocked = false;
    for (const e of G.enemies) { if (!canHit(t.kind, e)) continue; const q = ePos(e); if (Math.hypot(q[0]-p[0], q[1]-p[1]) <= s.range && e.d > bd) { if (G.shards.length && shardBlocked(t.kind, p, q, ENEMY[e.type].air)) { blocked = true; continue; } best = e; bd = e.d; } }
    if (blocked && !best && !G.blkTip) { G.blkTip = true; flash('A fallen ice shard blocks the shot: tap it to break it'); }
    if (best) { const q = ePos(best); t.ang = Math.atan2(q[1] - (ENEMY[best.type].air ? 14 : 0) - p[1], q[0] - p[0]); t.has = true; } else t.has = false;
    let ready = true;
    if (ROT[t.kind]) {
      if (best) { const df = angDiff(t.ang, t.aim), mx = TURN[t.kind] * dt * (G.overT > 0 ? 1.3 : 1); t.aim += Math.max(-mx, Math.min(mx, df)); ready = Math.abs(angDiff(t.ang, t.aim)) < .2; }
      else t.aim += Math.sin(G.clock * .7 + t.pad) * .35 * dt;
    } else t.aim = t.ang;
    if (t.kind === 'beam') {
      if (best && ready) {
        if (t.tgt === best) t.chan = (t.chan || 0) + dt; else { t.tgt = best; t.chan = 0; }
        const ramp = 1 + Math.min(1, t.chan / (rk('beam.sp') ? 1.6 : 2.5)); t.ramp = ramp; t.beamOn = best;
        t.dacc = (t.dacc || 0) + s.dmg * ramp * (G.overT > 0 ? 1.5 : 1) * dt; t.dt2 = (t.dt2 || 0) + dt;
        if (t.dt2 >= .25) { dealDamage(best, t.dacc, 'energy', 3, 'beam'); t.dacc = 0; t.dt2 = 0; }
        t.acc -= dt; if (t.acc <= 0) { t.acc = .35; SFX.play('beam'); }
        t.rec = .5;
      } else { t.beamOn = null; t.chan = 0; t.tgt = null; }
      continue;
    }
    t.cd -= dt * (G.overT > 0 ? 1.5 : 1); if (t.cd > 0) continue;
    if (!best || !ready) { t.cd = 0; if (t.kind === 'tesla') { t.acc -= dt; } continue; }
    t.cd = s.rate; t.rec = 1; fire(t, p, best, s);
  }
  for (const t of G.towers) if (t.kind === 'tesla' && Math.random() < dt * 5) { const p = PADS()[t.pad]; part(p[0] + (Math.random()-.5) * 14, p[1] - 28 + Math.random() * 8, (Math.random()-.5) * 30, (Math.random()-.5) * 30, .25, 1.3, '#e6c8ff', true); }
  for (let i = G.waves.length - 1; i >= 0; i--) {
    const w = G.waves[i]; w.r += 300 * dt;
    for (const e of G.enemies) { if (w.hit.includes(e)) continue; const q = ePos(e), qy = q[1] - (ENEMY[e.type].air ? 14 : 0); if (Math.hypot(q[0] - w.x, qy - w.y) <= w.r) { w.hit.push(e); dealDamage(e, w.dmg, 'energy', 0, 'pulse'); if (rk('pulse.sp')) e.hs = 1; burst(q[0], qy, 3, '#bff4ff', 40, .25, 1.4, true); } }
    if (w.r >= w.max) G.waves.splice(i, 1);
  }
  for (let i = G.shots.length - 1; i >= 0; i--) {
    const s = G.shots[i], tg = s.tgt;
    if (tg.hp <= 0 || G.enemies.indexOf(tg) < 0) { if (s.kind === 'missile' || s.kind === 'flak') { hitShot(s, null, [s.x, s.y]); } G.shots.splice(i, 1); continue; }
    const q = ePos(tg), ty = q[1] - (ENEMY[tg.type].air ? 14 : 0), dx = q[0]-s.x, dy = ty-s.y, dist = Math.hypot(dx, dy);
    s.sp = Math.min(s.max, s.sp + s.acc * dt); const mv = s.sp * dt;
    s.trail.push([s.x, s.y]); if (s.trail.length > 6) s.trail.shift();
    if (s.kind === 'missile') part(s.x, s.y, (Math.random()-.5) * 12, (Math.random()-.5) * 12, .5, 2.2, 'rgba(210,210,220,.55)', false);
    if (dist <= mv + 4) { hitShot(s, tg, [q[0], ty]); G.shots.splice(i, 1); } else { s.x += dx/dist*mv; s.y += dy/dist*mv; s.ang = Math.atan2(dy, dx); }
  }
  for (let i = G.fx.length - 1; i >= 0; i--) { G.fx[i].t += dt; if (G.fx[i].t > .7) G.fx.splice(i, 1); }
  for (let i = G.nums.length - 1; i >= 0; i--) { const n = G.nums[i]; n.t += dt; n.y -= 26 * dt; if (n.t > .75) G.nums.splice(i, 1); }
  for (let i = G.decals.length - 1; i >= 0; i--) { G.decals[i].t += dt; if (G.decals[i].t > 7) G.decals.splice(i, 1); }
  G.warn = Math.max(0, G.warn - dt);
  for (const e of G.enemies) {
    e.age += dt; const def = ENEMY[e.type];
    if (def.air) { e.trail -= dt; if (e.trail <= 0) { e.trail = e.type === 'boss' ? .03 : .05; const q = ePos(e), n2 = posAt(e.pi, e.d + 3), dx = n2[0] - q[0], dy = n2[1] - q[1], l = Math.hypot(dx, dy) || 1; part(q[0] - dx / l * 9, q[1] - 14 - dy / l * 9, -dx / l * 14, -dy / l * 14, .35, e.type === 'boss' ? 3 : 1.6, def.col, true); } }
  }
  for (let i = G.parts.length - 1; i >= 0; i--) { const q = G.parts[i]; q.life -= dt; if (q.life <= 0) { G.parts.splice(i, 1); continue; } q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.grav * dt; q.vx *= .98; }
  if (G.running && !G.spawnQ.length && !G.enemies.length) {
    G.running = false; stats.wavesCleared++; save();
    if (G.wave >= maxWave()) { endGame(true); return; }
    SFX.play('clear'); G.autoT = 4; const bonus = 25 + G.wave * 7; G.gold += bonus;
    if (CUR.tier > 0 && !CUR.daily) { const lost = (G.waveLives || G.lives) - G.lives, cap = CUR.tier === 1 ? 1.6 : 2.0, e0 = G.esc || 1; if (lost <= 1) G.esc = Math.min(cap, e0 * 1.1); else if (lost >= 4) G.esc = Math.max(1, e0 * .92); if (G.esc > 1.3 && !G.escSeen) { G.escSeen = true; flash('The enemy adapts to a strong defense'); } }
    let hv = 0; for (const t of G.towers) if (t.kind === 'harvest' && !(t.frz > 0)) { const v = tStats(t).income, p = PADS()[t.pad]; hv += v; G.nums.push({ x: p[0], y: p[1] - 26, t: 0, text: '+' + v, col: NCOL.gold, big: false }); burst(p[0], p[1] - 10, 12, '#ffd24a', 70, .7, 2.2, true); t.rec = 1; }
    if (hv) { G.gold += hv; SFX.play('harvest'); stats.harvested = (stats.harvested || 0) + hv; }
    flash('Wave clear +' + bonus + (hv ? ' · harvested +' + hv : '') + '⚡'); hud(); coach();
    
  }
}
function fire(t, p, best, s) {
  const m = muzzle(t), b = TOWERS[t.kind], q = ePos(best), air = ENEMY[best.type].air, ty = q[1] - (air ? 14 : 0);
  burst(m[0], m[1], 4, tcol(t.kind), 55, .25, 1.8, true); SFX.play(t.kind === 'tesla' ? 'arc' : t.kind);
  G.fx.push({ k: 'light', p: [m[0], m[1]], col: tcol(t.kind), r: t.kind === 'rail' ? 46 : 30, t: 0 });
  if (t.kind === 'pulse') { G.waves.push({ x: PADS()[t.pad][0], y: PADS()[t.pad][1] - 4, r: 8, max: s.range, dmg: s.dmg, hit: [] }); burst(m[0], m[1], 6, '#aef2ff', 40, .3, 1.6, true); return; }
  if (t.kind === 'tesla') { chain(t, m, best, s); return; }
  if (t.kind === 'fire') { flame(t, m, best, s); return; }
  if (t.kind === 'siphon') {
    dealDamage(best, s.dmg, 'energy', b.ap, 'siphon'); best.drainT = 4; best.drainPow = s.drain; G.fx.push({ k: 'beam', a: m, b: [q[0], ty], t: 0 }); burst(q[0], ty, 8, '#b07aff', 60, .4, 2, true); return;
  }
  if (t.kind === 'prism') {
    const dx = q[0] - m[0], dy = ty - m[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, ex = m[0] + ux * s.range, ey = m[1] + uy * s.range;
    G.enemies.slice().forEach(e => { const eq = ePos(e), ey2 = eq[1] - (ENEMY[e.type].air ? 14 : 0), u = (eq[0] - m[0]) * ux + (ey2 - m[1]) * uy, v = Math.abs((eq[0] - m[0]) * uy - (ey2 - m[1]) * ux); if (u > -6 && u <= s.range + 6 && v <= 13) dealDamage(e, s.dmg, 'energy', b.ap, 'prism'); });
    G.fx.push({ k: 'beam', a: m, b: [ex, ey], t: 0 }); burst(q[0], ty, 8, '#fff1b0', 70, .3, 1.8, true); return;
  }
  if (t.kind === 'rail') { // instant beam
    const crit = rk('rail.sp') && Math.random() < .2; dealDamage(best, s.dmg * (crit ? 2 : 1), b.type, b.ap, 'rail'); G.fx.push({ k: 'beam', a: m, b: [q[0], ty], t: 0 }); burst(q[0], ty, 8, '#cfe6ff', 70, .3, 1.8, true); G.shake = Math.max(G.shake, .08); return;
  }
  const sp0 = t.kind === 'missile' ? 90 : t.kind === 'flak' ? 300 : 340, mx = t.kind === 'missile' ? 300 : t.kind === 'flak' ? 380 : 340;
  G.shots.push({ x: m[0], y: m[1], tgt: best, kind: t.kind, dmg: s.dmg, splash: s.splash, type: b.type, ap: b.ap, sp: sp0, max: mx, acc: t.kind === 'missile' ? 380 : 0, trail: [], ang: t.ang });
}
function chain(t, m, first, s) {
  const hitSet = [first], tv = e => { const q = ePos(e); return [q[0], q[1] - (ENEMY[e.type].air ? 14 : 0)]; };
  let cur = tv(first), pts = [[m[0], m[1]], cur];
  for (let n = 1; n < s.chain; n++) {
    let nx = null, nd = 52;
    for (const e of G.enemies) { if (hitSet.includes(e) || !canHit('tesla', e)) continue; const q = tv(e), d = Math.hypot(q[0]-cur[0], q[1]-cur[1]); if (d < nd) { nd = d; nx = e; } }
    if (!nx) break; hitSet.push(nx); cur = tv(nx); pts.push(cur);
  }
  hitSet.forEach((e, ji) => { dealDamage(e, s.dmg * Math.pow(.8, ji), 'electric', 0, 'tesla'); const q = tv(e); burst(q[0], q[1], 4, '#d9b6ff', 50, .25, 1.6, true); });
  G.fx.push({ k: 'bolt', pts, t: 0 });
}
function hitShot(s, tg, q) {
  if (s.splash) {
    const wantAir = s.kind === 'flak';
    const passes = (s.kind === 'flak' && rk('flak.sp') && Math.random() < .25) ? 2 : 1;
    for (let ps = 0; ps < passes; ps++) for (const e of G.enemies) { if (ENEMY[e.type].air !== wantAir) continue; const r = ePos(e), ry = r[1] - (wantAir ? 14 : 0); if (Math.hypot(r[0]-q[0], ry-q[1]) <= s.splash) dealDamage(e, s.dmg, s.type, s.ap, s.kind); }
    G.fx.push({ k: s.kind === 'flak' ? 'flakburst' : 'boom', p: q, t: 0, r: s.splash }); SFX.play(s.kind === 'flak' ? 'flakburst' : 'boom'); G.fx.push({ k: 'light', p: q, col: s.kind === 'flak' ? '#ffe9a0' : '#ff9a4a', r: s.splash * 2.2, t: 0 });
    if (s.kind !== 'flak') G.decals.push({ x: q[0], y: q[1], r: s.splash * .8, t: 0 });
    if (s.kind === 'flak') { burst(q[0], q[1], 10, '#ffcf6b', 70, .4, 1.8, true); burst(q[0], q[1], 5, '#444', 30, .7, 3, false); }
    else { burst(q[0], q[1], 16, '#ff9a4a', 90, .5, 2.2, true); burst(q[0], q[1], 8, '#3a3a40', 40, .9, 3.2, false); G.shake = Math.max(G.shake, .12); }
  } else if (tg) { dealDamage(tg, s.dmg, s.type, s.ap, s.kind); if (s.kind === 'cryo') addFrost(tg); burst(q[0], q[1], 4, tcol(s.kind), 45, .25, 1.6, true); }
}
function funDue() { const n = (stats.funYes || 0) + (stats.funNo || 0); if (n >= 8) return false; if (!prog.funLast) return stats.wins >= 2; return Date.now() - prog.funLast > 2 * 86400000; }
function endGame(win) { crumb('end ' + (win ? 'WIN' : 'LOSS') + ' wave ' + G.wave + ' lives ' + G.lives);
  G.over = true; G.running = false; SFX.play(win ? 'win' : 'lose'); if (win) stats.wins++; else stats.losses++; if (G.regret && !win) stats.regretLosses = (stats.regretLosses || 0) + 1;
  const lost = G.maxLives - G.lives, stars = win ? (lost <= 2 ? 3 : lost <= 8 ? 2 : 1) : 0;
  let rpGain = 0;
  let dailyMsg = '';
  if (win && CUR.daily) { if (prog.daily.last !== dayStr()) { const y = new Date(); y.setDate(y.getDate() - 1); const ys = String(y.getFullYear() * 10000 + (y.getMonth() + 1) * 100 + y.getDate()); prog.daily.streak = prog.daily.last === ys ? (prog.daily.streak || 0) + 1 : 1; prog.daily.last = dayStr(); const r = 5 + Math.min(5, prog.daily.streak - 1); prog.rp += r; dailyMsg = '<br><b>Daily reward:</b> +' + r + ' RP · streak ' + prog.daily.streak; checkMedals(); } else dailyMsg = '<br>Daily reward already claimed today.'; }
  if (win && !CUR.daily) { const k = scKey(LV, IDX, TIER), prev = prog.sc[k] || 0; prog.sc[k] = Math.max(prev, stars); rpGain = Math.max(0, stars - prev) * (TIER + 1) + (stars <= prev ? TIER + 1 : 0); prog.rp += rpGain;
    if (G.lives >= G.maxLives) prog.flags.perfect = 1; if (TIER === 1) prog.flags.hard = 1; if (TIER === 2) prog.flags.night = 1; if (IDX >= 4 && !G.abUsed) prog.flags.noab = 1; checkMedals(); }
  save();
  $('eTitle').textContent = win ? 'Sector secured!' : 'Station lost';
  $('eStars').textContent = win ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  $('eText').textContent = 'Level ' + (IDX + 1) + ' · ' + TIERS[TIER].n + ' — ' + (win ? 'You held all ' + maxWave() + ' waves with ' + G.lives + ' lives left.' : 'You reached wave ' + G.wave + ' of ' + maxWave() + '. Check each enemy\'s weakness and try a different mix.');
  const wd = WORLDS[LV], fin = IDX === LPW - 1 && TIER === 0 && !CUR.daily, spkId = wd.win[0], q = win ? (fin ? wd.win : [spkId, QUIPS[spkId][(IDX + TIER) % QUIPS[spkId].length]]) : wd.lose, spk = SPEAK[q[0]];
  const nextOpen = win && IDX < LPW - 1 && !CUR.daily;
  $('eNext').style.display = nextOpen ? 'block' : 'none';
  { const ad = adsOn(); $('eAd').style.display = ad ? 'block' : 'none'; $('eAd').dataset.k = win ? 'rp' : 'retry'; $('eAd').textContent = win ? 'Watch an ad: +5 research points' : 'Watch an ad: retry with +60 energy to start'; $('eAd').disabled = false; }
  let extra = (rpGain ? '<br><b>Research:</b> +' + rpGain + ' RP' : '') + dailyMsg;
  if (win && fin && wd.reward && !prog.ab[wd.reward]) { prog.ab[wd.reward] = true; extra = '<br><b>New ability:</b> ' + REWARDS[wd.reward]; save(); }
  if (win && fin) { [].concat(wd.tower || []).forEach(tk => { if (!prog.tw[tk]) { prog.tw[tk] = true; extra += '<br><b>New tower:</b> ' + TWTXT[tk]; save(); } }); }
  $('eQuote').innerHTML = '<b>' + spk.name + ':</b> ' + q[1].replace('{c}', (prog.call || 'Cadet').replace(/</g, '&lt;')) + extra + (win ? '<br><b>Rank:</b> ' + rankOf() : '');
  const fd = win && funDue() && !STORE_LIVE; $('eFun').style.display = fd ? 'block' : 'none'; document.querySelectorAll('#eFun button').forEach(x => x.style.opacity = 1);
  setTimeout(() => show('ovEnd'), 700);
}

/* ---------- drawing ---------- */
const ART_V = '1797866782';
const IM = {};
['bg_1','bg_2','bg_3','bg_4','bg_5','lane_1','lane_2','lane_3','lane_4','lane_5','p_pad','p_core','e_icebreaker','u_planet_glacier','u_mira','e_magmabreaker','bg_5','lane_5','u_bruck','p_ore','p_vent','p_shard','e_stormbreaker','u_planet_storm','u_ione','bg_6','lane_6','p_cell','e_galebreaker','u_planet_gale','u_wynn','bg_7','lane_7','p_pod','p_twister','p_portal','e_abyssbreaker','u_planet_void','u_vey','bg_9','lane_9','p_vcrystal','p_haze','e_dawnbreaker','u_planet_sol','u_solene','bg_8','lane_8','p_mote','ic_energy','ic_heart','ic_star','ic_staroff','ic_lock','ic_unlock','ic_air','ic_ground','ic_ice','ic_fire','ic_wind','ic_vent','ic_storm','ic_void','ic_light','ic_warn','ic_medal','ic_check','ic_repair','ic_strike','ic_boost','ic_prism','ic_siphon','ic_harvest','ic_up','ic_down','ic_t_pulse','ic_t_rail','ic_t_missile','ic_t_flak','ic_t_beam','ic_t_gatling','ic_t_stun','ic_arc'].concat(Object.keys(ENEMY).map(t => 'e_' + t), KINDS.filter(k => k !== 'beam' && k !== 'fire' && k !== 'gatling').flatMap(k => [1,2,3,4].map(n => 't_' + k + '_' + n)), ['pulse','rail','missile','flak','beam','fire','gatling'].flatMap(k => [1,2,3,4].map(n => 'h_' + k + '_' + n))).forEach(n => { const i = new Image(); i.src = 'art/' + n + '.webp?v=' + ART_V; IM[n] = i; });
const spr = n => { const i = IM[n]; return i && i.complete && i.naturalWidth ? i : null; };
const ROT = { rail: 1, missile: 1, flak: 1, beam: 1, fire: 1, gatling: 1 }, TURN = { rail: 5, missile: 5.5, flak: 8, beam: 6, fire: 7, gatling: 9 }, HL = [0, 44, 48, 53, 58];
let HM = {}; fetch('art/heads.json?v=' + ART_V).then(r => r.json()).then(j => { HM = j; }).catch(() => {});
function headInfo(t) {
  const n = 'h_' + t.kind + '_' + t.lvl, im = spr(n), m = HM[n];
  if (!ROT[t.kind] || !im || !m) return null;
  const w = HL[t.lvl] * (t.kind === 'rail' ? 1.15 : 1), h = w * im.naturalHeight / im.naturalWidth;
  return { im, w, h, cx: m.cx, cy: m.cy };
}
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 6.283185; while (d < -Math.PI) d += 6.283185; return d; };
const cv = $('cv'), ctx = cv.getContext('2d');
let SC = 1, OX = 0, OY = 0;
const STARS = Array.from({ length: 90 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.4 + .3, Math.random() * 6]);
function resize() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, LOWFX ? 1.25 : 2.5);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  SC = Math.min(cv.width / W, cv.height / H); OX = (cv.width - W*SC) / 2; OY = (cv.height - H*SC) / 2;
}
window.addEventListener('resize', resize);
const trace = pts => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); };
function glow(x, y, r, col, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
const ease = x => { x = Math.min(1, Math.max(0, x)); const c = 1.7; return Math.max(.001, 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)); };

/* Puppet animation: the picture is split into parts so legs step, arms swing and wings flap (the AI cannot redraw clean walking poses). */
const FLY = { scout: 1, rimewing: 1, cinderwing: 1, stormwing: 1, galewing: 1, sunwing: 1, voidwing: 1 };
function puppet(sp, w, h, type, ph, time, e) {
  const sw = sp.naturalWidth, sh = sp.naturalHeight;
  if (FLY[type]) {
    const fl = Math.sin(time / 38 + e.ph * 3), lift = Math.sin(time / 38 + e.ph * 3 + 1.2) * 1.2;
    ctx.drawImage(sp, 0, sh * .5, sw, sh * .5, -w/2, 0, w, h * .5);
    ctx.save(); ctx.translate(0, lift); ctx.scale(1, 1 + .16 * fl); ctx.drawImage(sp, 0, 0, sw, sh * .5, -w/2, -h/2, w, h * .5); ctx.restore();
    return;
  }
  if (type === 'bomber' || type === 'boss') { ctx.drawImage(sp, -w/2, -h/2, w, h); return; }
  const seam = .6, ov = .05, lift = h * .075, sg = w * .028;
  const sL = Math.sin(ph), sR = Math.sin(ph + Math.PI), lL = Math.max(0, sL) * lift, lR = Math.max(0, sR) * lift;
  const ly = sh * (seam - ov), lh = sh * (1 - seam + ov), dy = -h / 2 + h * (seam - ov), dh = h * (1 - seam + ov), mw = .04;
  ctx.drawImage(sp, 0, ly, sw * (.5 + mw), lh, -w/2 + sL * sg, dy - lL, w * (.5 + mw), dh);
  ctx.drawImage(sp, sw * (.5 - mw), ly, sw * (.5 + mw), lh, -w * mw + sR * sg, dy - lR, w * (.5 + mw), dh);
  const arm = (type === 'brute' || type === 'shield' || type === 'glacier' || type === 'magmabrute' || type === 'thunderbrute' || type === 'gustbrute' || type === 'radiantbrute' || type === 'umbrabrute') ? Math.sin(ph) * .07 : 0, uh = sh * (seam + ov), dh2 = h * (seam + ov);
  if (arm) {
    const e1 = .34, e2 = .66, ov2 = .03;
    ctx.save(); ctx.translate(-w * (.5 - e1 / 2), -h / 2 + h * .18); ctx.rotate(arm); ctx.drawImage(sp, 0, 0, sw * (e1 + ov2), uh, -w * e1 / 2, -h * .18, w * (e1 + ov2), dh2); ctx.restore();
    ctx.save(); ctx.translate(w * (.5 - (1 - e2) / 2), -h / 2 + h * .18); ctx.rotate(-arm); ctx.drawImage(sp, sw * (e2 - ov2), 0, sw * (1 - e2 + ov2), uh, -w * (1 - e2) / 2 - w * ov2, -h * .18, w * (1 - e2 + ov2), dh2); ctx.restore();
    ctx.drawImage(sp, sw * (e1 - ov2), 0, sw * (e2 - e1 + 2 * ov2), uh, -w / 2 + w * (e1 - ov2), -h / 2, w * (e2 - e1 + 2 * ov2), dh2);
  } else ctx.drawImage(sp, 0, 0, sw, uh, -w/2, -h/2, w, dh2);
}
function drawEnemy(e, time) {
  const q = ePos(e), def = ENEMY[e.type], r = EH[e.type] / 2, air = def.air, col = def.col;
  const nxt = posAt(e.pi, e.d + 3), ang = Math.atan2(nxt[1] - q[1], nxt[0] - q[0]), flip = nxt[0] < q[0];
  const sp = spr('e_' + (e.type === 'boss' && CUR.bossSkin ? CUR.bossSkin : e.type));
  const spd = def.sp * (1 - e.slow), cyc = time / (1000 / (1 + spd / 14)) * 6.283 + e.ph;
  if (!sp) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(q[0], q[1], r * .6, 0, 7); ctx.fill(); return; }
  const h = EH[e.type], w = sp.naturalWidth / sp.naturalHeight * h;
  ctx.save();
  // ground shadow (smaller and lower for flyers)
  ctx.fillStyle = air ? 'rgba(0,0,0,.28)' : 'rgba(0,0,0,.38)'; ctx.beginPath(); ctx.ellipse(q[0], q[1] + (air ? 12 : h*.28), w*(air ? .3 : .4), h*.12, 0, 0, 7); ctx.fill();
  let hop = 0, sway = 0, sq = 1;
  if (air) { hop = -14 + Math.sin(time/260 + e.ph) * 3; sway = Math.sin(time/380 + e.ph) * .08 + (flip ? -.05 : .05); }
  else if (e.type === 'swarm' || e.type === 'scout') { hop = -Math.abs(Math.sin(cyc * 2)) * 2.5; sway = Math.sin(cyc * 2) * .12; }
  else if (e.type === 'stalker') { hop = -Math.abs(Math.sin(cyc * 2)) * 2; sway = Math.sin(cyc * 2) * .08; sq = 1 + Math.sin(cyc * 2) * .04; }
  else { hop = -Math.abs(Math.sin(cyc)) * (e.type === 'brute' ? 2.5 : 3); sway = Math.sin(cyc) * (e.type === 'brute' ? .035 : .06); sq = 1 + Math.sin(cyc * 2) * .03; }
  ctx.translate(q[0], q[1] - h * .1 + hop); ctx.rotate(sway); if (flip) ctx.scale(-1, 1); ctx.scale(1 / sq, sq);
  const wp = Math.min(1, (e.age === undefined ? 1 : e.age) / .45); if (wp < 1) { const k2 = wp * (2 - wp); ctx.scale(Math.max(.05, k2), Math.max(.05, k2)); ctx.globalAlpha = .4 + .6 * wp; }
  if (air) { // engine glow trailing behind
    glow(-w * .35, h * .05, h * (e.type === 'boss' ? .5 : .35), col, .45 + .2 * Math.sin(time / 90 + e.ph));
  }
  ctx.shadowColor = col; ctx.shadowBlur = e.type === 'boss' ? 22 : 8; puppet(sp, w, h, e.type, cyc, time, e); ctx.shadowBlur = 0;
  if (e.type === 'shield') { ctx.globalAlpha = .25 + .15 * Math.sin(time / 200); ctx.strokeStyle = '#8fd0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, h * .62, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  if (e.slow > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .28; ctx.shadowColor = '#7fd8ff'; ctx.shadowBlur = 14; puppet(sp, w, h, e.type, cyc, time, e); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
  if (e.burnT > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .18 + .12 * (e.burnStacks || 1); ctx.shadowColor = '#ff8a2a'; ctx.shadowBlur = 14; puppet(sp, w, h, e.type, cyc, time, e); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
  if (e.fz > 0 || e.frost > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e.fz > 0 ? .6 : .12 * e.frost; ctx.shadowColor = '#bfe9ff'; ctx.shadowBlur = 16; puppet(sp, w, h, e.type, cyc, time, e); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
  if (e.flash > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .65; puppet(sp, w, h, e.type, cyc, time, e); }
  ctx.restore();
  const by = q[1] + hop - h/2 - 8;
  if (e.hp < e.max) { const bw = Math.max(18, w*.8); ctx.fillStyle = '#000b'; ctx.fillRect(q[0]-bw/2, by, bw, 3.5); ctx.fillStyle = prog.cb ? (e.hp/e.max > .5 ? '#3fa9ff' : e.hp/e.max > .25 ? '#ffe14a' : '#ff4fd8') : (e.hp/e.max > .5 ? '#5be07a' : e.hp/e.max > .25 ? '#ffd24a' : '#ff5470'); ctx.fillRect(q[0]-bw/2, by, bw*Math.max(0, e.hp/e.max), 3.5); }
  if (air) { ctx.fillStyle = '#cfe6ff'; ctx.font = 'bold 8px system-ui'; ctx.textAlign = 'center'; ctx.fillText('✈', q[0], by - 2); }
  const eel = e.elem || def.elem; if (eel) { const wk = ELEMS[ELEMS[eel].opp]; ctx.font = '11px serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(wk.ic, q[0] + (air ? 12 : 0), by - 4); }
}
const drawFrostLater = [];
function drawVortex(t, time) {
  const p = PADS()[t.pad], s = tStats(t); ctx.save(); ctx.translate(p[0], p[1]); ctx.globalCompositeOperation = 'lighter';
  glow(0, 0, s.range, '#4a5bd8', .22);
  for (let i = 0; i < 3; i++) { const k = ((time / 1400 + i / 3) % 1), r = s.range * (1 - k); ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2); ctx.strokeStyle = 'rgba(150,165,255,' + (.5 * k) + ')'; ctx.lineWidth = 1.6; ctx.stroke(); }
  ctx.rotate(time / 600); for (let i = 0; i < 4; i++) { ctx.rotate(1.571); ctx.beginPath(); ctx.arc(0, 0, s.range * .6, 0, .9); ctx.strokeStyle = 'rgba(180,190,255,.35)'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}
function drawFrost(t, time) {
  const p = PADS()[t.pad];
  if (t.warnH > 0) { const a = .5 + .5 * Math.sin(time / 80); ctx.beginPath(); ctx.arc(p[0], p[1], 27, 0, 7); ctx.strokeStyle = 'rgba(255,120,50,' + a + ')'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffb060'; const wi = spr('ic_warn'); if (wi) ctx.drawImage(wi, p[0] - 9, p[1] - 46, 18, 18); }
  if (t.warn > 0) { const a = .5 + .5 * Math.sin(time / 90); ctx.beginPath(); ctx.arc(p[0], p[1], 27, 0, 7); ctx.strokeStyle = 'rgba(160,225,255,' + a + ')'; ctx.lineWidth = 3; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); ctx.font = '16px serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('❄', p[0], p[1] - 34); }
  if (t.frz > 0 && t.fzKind === 'blind') {
    const mp = 6.283 * (t.frz / (t.hzMax || 4)), pu = .5 + .5 * Math.sin(time / 90);
    ctx.globalCompositeOperation = 'lighter'; glow(p[0], p[1] - 6, 34, '#fff3c0', .6 + .3 * pu); ctx.strokeStyle = 'rgba(255,250,220,.9)'; ctx.lineWidth = 1.6; for (let k = 0; k < 6; k++) { const a = k * 1.047 + time / 400; ctx.beginPath(); ctx.moveTo(p[0] + Math.cos(a) * 8, p[1] - 6 + Math.sin(a) * 8); ctx.lineTo(p[0] + Math.cos(a) * 26, p[1] - 6 + Math.sin(a) * 26); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath(); ctx.arc(p[0], p[1], 28, -1.57, -1.57 + mp, false); ctx.strokeStyle = 'rgba(255,225,130,.95)'; ctx.lineWidth = 3; ctx.stroke();
  } else if (t.frz > 0 && t.fzKind === 'gale') {
    const mp = 6.283 * (t.frz / (t.hzMax || 4)); ctx.save(); ctx.translate(p[0], p[1] - 6); ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(0, 0, 14 + k * 5, time / 140 + k * 2.1, time / 140 + k * 2.1 + 2.2); ctx.strokeStyle = 'rgba(190,245,225,' + (.8 - k * .18) + ')'; ctx.lineWidth = 2.2; ctx.stroke(); }
    ctx.restore(); ctx.beginPath(); ctx.arc(p[0], p[1], 28, -1.57, -1.57 + mp, false); ctx.strokeStyle = 'rgba(150,235,210,.95)'; ctx.lineWidth = 3; ctx.stroke();
  } else if (t.frz > 0 && t.fzKind === 'shock') {
    const pu = .5 + .5 * Math.sin(time / 70), mp = 6.283 * (t.frz / (t.hzMax || 4));
    ctx.globalCompositeOperation = 'lighter'; glow(p[0], p[1] - 4, 32, '#5aa8ff', .4 + .3 * pu); ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(200,235,255,' + (.5 + .5 * pu) + ')'; ctx.lineWidth = 1.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); let x = p[0] + (Math.random() - .5) * 8, y = p[1] - 26; ctx.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (Math.random() - .5) * 14; y += 11; ctx.lineTo(x, y); } ctx.stroke(); }
    ctx.beginPath(); ctx.arc(p[0], p[1], 28, -1.57, -1.57 + mp, false); ctx.strokeStyle = 'rgba(140,200,255,.95)'; ctx.lineWidth = 3; ctx.stroke();
  } else if (t.frz > 0 && t.fzKind === 'heat') {
    const pu = .5 + .5 * Math.sin(time / 120), mp = 6.283 * (t.frz / (t.hzMax || 4));
    ctx.globalCompositeOperation = 'lighter'; glow(p[0], p[1] - 4, 34, '#ff4a12', .55 + .25 * pu); ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath(); ctx.arc(p[0], p[1] - 4, 24, 0, 7); ctx.fillStyle = 'rgba(255,70,20,' + (.22 + .12 * pu) + ')'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,200,120,.8)'; ctx.lineWidth = 1.6; for (let k = 0; k < 3; k++) { ctx.beginPath(); const yy = p[1] - 20 + k * 11, ph0 = time / 180 + k; ctx.moveTo(p[0] - 18, yy); for (let x = -18; x <= 18; x += 4) ctx.lineTo(p[0] + x, yy + Math.sin(ph0 + x / 5) * 2.2); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(p[0], p[1], 28, -1.57, -1.57 + mp, false); ctx.strokeStyle = 'rgba(255,170,70,.95)'; ctx.lineWidth = 3; ctx.stroke();
  } else if (t.frz > 0) {
    ctx.save(); ctx.translate(p[0], p[1] - 6);
    const gr = ctx.createLinearGradient(-22, -28, 22, 16); gr.addColorStop(0, 'rgba(235,250,255,.78)'); gr.addColorStop(.5, 'rgba(150,215,250,.55)'); gr.addColorStop(1, 'rgba(90,170,230,.62)');
    ctx.shadowColor = '#9fe0ff'; ctx.shadowBlur = 14; ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(-21, 15); ctx.lineTo(-17, -6); ctx.lineTo(-9, -20); ctx.lineTo(-1, -29); ctx.lineTo(9, -22); ctx.lineTo(19, -9); ctx.lineTo(23, 15); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(240,252,255,.95)'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-9, -20); ctx.lineTo(-4, 15); ctx.moveTo(-1, -29); ctx.lineTo(3, 15); ctx.moveTo(9, -22); ctx.lineTo(10, 15); ctx.moveTo(-17, -6); ctx.lineTo(9, -22); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,' + (.5 + .5 * Math.sin(time / 140 + t.pad)) + ')'; ctx.fillRect(-8, -14, 2, 2); ctx.fillRect(7, -4, 2.5, 2.5); ctx.fillRect(-14, 4, 2, 2);
    ctx.restore();
    ctx.beginPath(); ctx.arc(p[0], p[1], 28, -1.57, -1.57 + 6.283 * (t.frz / (t.hzMax || 4)), false); ctx.strokeStyle = 'rgba(190,235,255,.95)'; ctx.lineWidth = 3; ctx.stroke();
  }
}
function drawTower(t, time) {
  if (t.kind === 'gravity') drawVortex(t, time);
  if (G.overT > 0) { const p0 = PADS()[t.pad]; ctx.globalCompositeOperation = 'lighter'; glow(p0[0], p0[1], 30, '#ffd24a', .35 + .2 * Math.sin(time / 90)); ctx.globalCompositeOperation = 'source-over'; }
  drawFrostLater.push(t);
  const p = PADS()[t.pad], b = TOWERS[t.kind], k = t.lvl, c = tcol(t.kind), sp = spr('t_' + t.kind + '_' + k), hi = headInfo(t);
  if (hi) {
    const age = G.clock - t.born, bs = age < .5 ? ease(age / .5) : 1, r = t.rec, ps = spr('p_pad'), ca = Math.cos(t.aim), sa = Math.sin(t.aim);
    ctx.save();
    ctx.translate(p[0], p[1]);
    glow(0, 0, 28, c, k === 4 ? .35 : .18);
    if (ps) { const pw = 46 * bs, ph = ps.naturalHeight / ps.naturalWidth * pw; ctx.drawImage(ps, -pw/2, -ph/2, pw, ph); }
    ctx.translate(-ca * 4 * r, -3 - sa * 4 * r);
    ctx.rotate(t.aim); ctx.scale(bs * (1 - .04 * r), bs * (1 + .03 * r));
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 4;
    ctx.drawImage(hi.im, -hi.cx * hi.w, -hi.cy * hi.h, hi.w, hi.h);
    ctx.shadowColor = k === 4 ? '#ffd24a' : c; ctx.shadowBlur = (k === 4 ? 12 : 4) + 8 * r; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    ctx.globalAlpha = .35 + .2 * Math.sin(time / 200 + t.pad) + r * .4; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(hi.im, -hi.cx * hi.w, -hi.cy * hi.h, hi.w, hi.h);
    ctx.restore();
    const m = muzzle(t);
    if (r > .3) { ctx.globalCompositeOperation = 'lighter'; glow(m[0], m[1], 9 + 12 * r, c, Math.min(1, r * 1.1)); ctx.globalCompositeOperation = 'source-over'; }
    for (let i = 0; i < Math.min(k, 3); i++) { ctx.beginPath(); ctx.arc(p[0] - (Math.min(k,3)-1)*4 + i*8, p[1] + 25, 2.4, 0, 7); ctx.fillStyle = k === 4 ? '#ffd24a' : '#fff'; ctx.fill(); }
    if (k === 4) { ctx.font = 'bold 9px system-ui'; ctx.fillStyle = '#ffd24a'; ctx.textAlign = 'center'; ctx.fillText('PRIME', p[0], p[1] + 35); }
    return;
  }
  if (!sp) { ctx.beginPath(); ctx.arc(p[0], p[1], 18, 0, 7); ctx.fillStyle = c; ctx.fill(); return; }
  const h = TH[k], w = sp.naturalWidth / sp.naturalHeight * h, flip = flipOf(t), r = t.rec, dx = Math.cos(t.ang), dy = Math.sin(t.ang);
  const age = G.clock - t.born, bs = age < .5 ? ease(age / .5) : 1, idle = Math.sin(time / 500 + t.pad);
  ctx.save(); ctx.translate(p[0], p[1]);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 12, w*.42*bs, 8, 0, 0, 7); ctx.fill();
  const lean = t.kind === 'pulse' ? Math.sin(time / 700 + t.pad) * .01 : (t.has ? Math.max(-1, Math.min(1, dy)) * .1 * (flip ? -1 : 1) : Math.sin(time / 900 + t.pad) * .02) + (t.kind === 'flak' && t.has ? dx * .12 : 0);
  ctx.translate(-dx * 4.5 * r * (t.kind === 'cryo' || t.kind === 'tesla' || t.kind === 'pulse' || t.kind === 'gravity' || t.kind === 'stun' || t.kind === 'wind' || t.kind === 'prism' || t.kind === 'harvest' ? 0 : 1), -h*.32 + idle * .8 - (1 - bs) * 26 * (age < .5 ? 1 : 0));
  ctx.rotate(lean); if (flip) ctx.scale(-1, 1); const sq = 1 + .05 * r; ctx.scale(bs * sq, bs / sq);
  ctx.shadowColor = k === 4 ? '#ffd24a' : c; ctx.shadowBlur = (k === 4 ? 16 : 6) + 4 * Math.sin(time / 180 + t.pad) + 10 * r;
  ctx.drawImage(sp, -w/2, -h/2, w, h); ctx.shadowBlur = 0;
  if (r > .3) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = r * .35; ctx.drawImage(sp, -w/2, -h/2, w, h); }
  ctx.restore();
  if (t.kind === 'harvest') { ctx.globalCompositeOperation = 'lighter'; glow(p[0], p[1] - 6, 22 + 4 * Math.sin(time / 300 + t.pad), '#ffc83a', .3); ctx.globalCompositeOperation = 'source-over'; if (Math.random() < .08) part(p[0] + (Math.random() - .5) * 12, p[1] - 14, (Math.random() - .5) * 10, -22, .7, 1.6, '#ffe08a', true); }
  // muzzle flash / charge glow
  const m = muzzle(t);
  if (r > .35) { ctx.globalCompositeOperation = 'lighter'; glow(m[0], m[1], 10 + 12 * r, c, Math.min(1, r * 1.1)); ctx.globalCompositeOperation = 'source-over'; }
  else if (t.kind === 'rail' && t.has) { ctx.globalCompositeOperation = 'lighter'; glow(m[0], m[1], 6 + 6 * (1 - Math.max(0, t.cd) / tStats(t).rate), '#9fd0ff', .5); ctx.globalCompositeOperation = 'source-over'; }
  else if (t.kind === 'tesla' || t.kind === 'cryo' || t.kind === 'pulse' || t.kind === 'gravity' || t.kind === 'stun' || t.kind === 'wind' || t.kind === 'prism' || t.kind === 'harvest') { ctx.globalCompositeOperation = 'lighter'; glow(m[0], m[1], 9 + 3 * Math.sin(time / 150 + t.pad), c, .35); ctx.globalCompositeOperation = 'source-over'; }
  for (let i = 0; i < Math.min(k, 3); i++) { ctx.beginPath(); ctx.arc(p[0] - (Math.min(k,3)-1)*4 + i*8, p[1] + 21, 2.4, 0, 7); ctx.fillStyle = k === 4 ? '#ffd24a' : '#fff'; ctx.fill(); }
  if (k === 4) { ctx.font = 'bold 9px system-ui'; ctx.fillStyle = '#ffd24a'; ctx.textAlign = 'center'; ctx.fillText('PRIME', p[0], p[1] + 31); }
}
function draw(time) {
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle = '#050816'; ctx.fillRect(0,0,cv.width,cv.height);
  const lv = LEVELS[LV], hue = laneHue(lv.hue), bgi = spr('bg_' + (LV + 1));
  if (bgi) { ctx.save(); const bv = CUR.bgv; if (bv === 1 || bv === 3) { ctx.translate(cv.width, 0); ctx.scale(-1, 1); } if (bv === 2 || bv === 3) { ctx.translate(0, cv.height); ctx.scale(1, -1); } const k = Math.max(cv.width / bgi.naturalWidth, cv.height / bgi.naturalHeight) * (1.05 + (bv === 2 ? .25 : 0)), dx = Math.sin(time / 9000) * 7, dy = Math.cos(time / 11000) * 7; ctx.drawImage(bgi, (cv.width - bgi.naturalWidth*k)/2 + dx, (cv.height - bgi.naturalHeight*k)/2 + dy, bgi.naturalWidth*k, bgi.naturalHeight*k); ctx.restore(); ctx.fillStyle = 'rgba(4,8,22,' + (LV === 2 ? .6 : .4) + ')'; ctx.fillRect(0,0,cv.width,cv.height); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'hsla(' + (hue + CUR.idx * 23) + ',70%,35%,.07)'; ctx.fillRect(0,0,cv.width,cv.height); ctx.globalCompositeOperation = 'source-over'; if (!LOWFX) lavaFlow(bgi, time); }
  const sx = G.shake > 0 ? (Math.random() - .5) * 6 * G.shake * SC : 0, sy = G.shake > 0 ? (Math.random() - .5) * 6 * G.shake * SC : 0;
  ctx.setTransform(SC,0,0,SC,OX + sx,OY + sy); ctx.save(); ctx.beginPath(); ctx.rect(-40,-40,W+80,H+80); ctx.clip();
  if (G.slowmo > 0) { const zk = Math.min(1, G.slowmo / 1.6), z = 1 + .16 * Math.sin(zk * Math.PI * .5) * zk, bp = (G.enemies.find(e => e.type === 'boss') ? ePos(G.enemies.find(e => e.type === 'boss')) : G.bossAt) || [W / 2, H / 2]; ctx.translate(bp[0], bp[1]); ctx.scale(z, z); ctx.translate(-bp[0], -bp[1]); }
  const g = ctx.createLinearGradient(0,0,0,H); g.addColorStop(0, 'hsl(' + hue + ',55%,9%)'); g.addColorStop(1, 'hsl(' + (hue+30) + ',60%,5%)'); if (!bgi) { ctx.fillStyle = g; ctx.fillRect(0,0,W,H); }
  for (const s of (bgi ? [] : STARS)) { ctx.globalAlpha = .4 + .5 * Math.abs(Math.sin(time/1500 + s[3])); ctx.fillStyle = '#fff'; ctx.fillRect(s[0], s[1], s[2], s[2]); } ctx.globalAlpha = 1;
  // slow drifting colored fog + dust motes (adds depth)
  if (!LOWFX) {
  ctx.globalCompositeOperation = 'lighter';
  glow(180 + Math.sin(time / 6000) * 90, 140 + Math.cos(time / 7000) * 60, 190, 'hsl(' + (hue + 20) + ',80%,30%)', .22);
  glow(180 + Math.cos(time / 5000) * 100, 460 + Math.sin(time / 6500) * 70, 200, 'hsl(' + (hue - 30) + ',80%,28%)', .18);
  for (const m of MOTES) { const yy = ((m[1] - time / 1000 * m[2]) % 620 + 620) % 620 - 10, xx = m[0] + Math.sin(time / 1500 + m[4]) * 8; ctx.globalAlpha = .25 + .2 * Math.sin(time / 700 + m[4]); ctx.fillStyle = LV === 4 ? '#ffb060' : '#bfe8ff'; ctx.beginPath(); ctx.arc(xx, yy, m[3], 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  // scorch marks left by explosions
  for (const d of (LOWFX ? [] : G.decals)) { const a = Math.max(0, 1 - d.t / 7) * .5; const gg = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r); gg.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 7); ctx.fill(); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const P of PL) { trace(P.pts); ctx.strokeStyle = 'rgba(3,6,16,.8)'; ctx.lineWidth = 35; ctx.stroke(); ctx.globalCompositeOperation = 'lighter'; trace(P.pts); ctx.strokeStyle = 'hsla(' + hue + ',95%,60%,.75)'; ctx.lineWidth = 30; ctx.shadowColor = 'hsl(' + hue + ',100%,60%)'; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over'; trace(P.pts); ctx.strokeStyle = bgi ? 'rgba(8,13,30,.78)' : 'hsl(' + hue + ',70%,12%)'; ctx.lineWidth = 27; ctx.stroke(); }
  drawLaneTex(hue, time);
  ctx.globalCompositeOperation = 'lighter';
  for (const P of PL) { trace(P.pts); ctx.setLineDash([3, 13]); ctx.lineDashOffset = -time/45; ctx.strokeStyle = 'hsla(' + hue + ',100%,75%,.9)'; ctx.lineWidth = 2.4; ctx.shadowColor = 'hsl(' + hue + ',100%,60%)'; ctx.shadowBlur = 8; ctx.stroke(); ctx.setLineDash([]); ctx.shadowBlur = 0; }
  ctx.globalCompositeOperation = 'source-over';
  drawPortals(hue, time);
  if (G.shards.length) drawShards(time);
  if (G.ores.length) drawOres(time);
  if (G.ls && G.ls.length) drawStrikes(time);
  if (G.tw && G.tw.length) drawTwisters(time);
  if (G.fr) drawFlare(time);
  if (G.hz && G.hz.length) drawHaze(time);
  const d = PL[0].pts[PL[0].pts.length - 1], cs = spr('p_core');
  if (cs) { const ch = 52, cw = cs.naturalWidth / cs.naturalHeight * ch; ctx.shadowColor = '#7defff'; ctx.shadowBlur = 20 + 6 * Math.sin(time / 300); ctx.drawImage(cs, d[0]-cw/2, d[1]+8-ch/2, cw, ch); ctx.shadowBlur = 0; }
  PADS().forEach((p, i) => {
    if (CUR.vents && CUR.vents.includes(i)) { drawVent(i, p, time); return; }
    if (G.towers.some(t => t.pad === i)) return;
    const selB = G.build === i, pulse = .5 + .5 * Math.sin(time/500 + i), ps = spr('p_pad');
    if (ps) { const pw = 44, ph = ps.naturalHeight / ps.naturalWidth * pw; ctx.globalAlpha = selB ? 1 : .75 + .25 * pulse * (G.wave === 0 && tips ? 1 : .3); ctx.drawImage(ps, p[0]-pw/2, p[1]-ph/2, pw, ph); ctx.globalAlpha = 1; if (selB) { ctx.beginPath(); ctx.arc(p[0], p[1], 22, 0, 7); ctx.strokeStyle = '#7defff'; ctx.lineWidth = 2; ctx.stroke(); } }
  });
  if (G.moving) {
    PADS().forEach((p, i) => { if (G.towers.some(t => t.pad === i) || (CUR.vents && CUR.vents.includes(i))) return; ctx.beginPath(); ctx.arc(p[0], p[1], 24 + 2 * Math.sin(time / 150), 0, 7); ctx.strokeStyle = 'rgba(90,255,150,.95)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.fillStyle = 'rgba(90,255,150,.12)'; ctx.fill(); });
    const mp = PADS()[G.moving.pad]; ctx.beginPath(); ctx.arc(mp[0], mp[1], 26, 0, 7); ctx.strokeStyle = 'rgba(255,210,74,.95)'; ctx.lineWidth = 3; ctx.stroke();
  }
  if (G.build != null && G.pick && G.pick !== 'harvest') {
    const sr = tStats({ kind: G.pick, lvl: 1 }).range, pb = PADS()[G.build], rc = tcol(G.pick), pu = .5 + .5 * Math.sin(time / 300);
    ctx.beginPath(); ctx.arc(pb[0], pb[1], sr, 0, 7); ctx.fillStyle = 'rgba(125,239,255,.14)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = rc; ctx.globalAlpha = .8 + .2 * pu; ctx.shadowColor = rc; ctx.shadowBlur = 10; ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    ctx.font = 'bold 12px Rajdhani, system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)';
    const ly = pb[1] + (pb[1] > 300 ? -34 : 34); ctx.strokeText('RANGE ' + sr, pb[0], ly); ctx.fillStyle = '#fff'; ctx.fillText('RANGE ' + sr, pb[0], ly);
  }
  if (G.sel && G.sel.lvl < 3 && G.sel.kind !== 'harvest') { const sn = tStats({ kind: G.sel.kind, lvl: G.sel.lvl + 1 }), pn = PADS()[G.sel.pad]; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.arc(pn[0], pn[1], sn.range, 0, 7); ctx.strokeStyle = 'rgba(255,210,74,.55)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]); }
  if (G.sel && G.sel.kind !== 'harvest') {
    const s = tStats(G.sel), p = PADS()[G.sel.pad]; ctx.beginPath(); ctx.arc(p[0], p[1], s.range, 0, 7); ctx.fillStyle = 'rgba(125,239,255,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(125,239,255,.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = 'bold 12px Rajdhani, system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; const ly2 = p[1] + (p[1] > 300 ? -36 : 36); ctx.strokeText('RANGE ' + s.range, p[0], ly2); ctx.fillStyle = '#fff'; ctx.fillText('RANGE ' + s.range, p[0], ly2);
  }
  // draw order: ground things by y, towers, then flyers on top
  const sorted = G.enemies.slice().sort((a, b) => ePos(a)[1] - ePos(b)[1]);
  sorted.filter(e => !ENEMY[e.type].air).forEach(e => drawEnemy(e, time));
  G.towers.slice().sort((a, b) => PADS()[a.pad][1] - PADS()[b.pad][1]).forEach(t => drawTower(t, time));
  sorted.filter(e => ENEMY[e.type].air).forEach(e => drawEnemy(e, time));
  while (drawFrostLater.length) drawFrost(drawFrostLater.pop(), time);
  // continuous beams
  for (const t of G.towers) if (t.kind === 'beam' && t.beamOn && G.enemies.includes(t.beamOn)) {
    const m = muzzle(t), q = ePos(t.beamOn), qy = q[1] - (ENEMY[t.beamOn.type].air ? 14 : 0), rp = (t.ramp || 1) - 1, fl = .8 + .2 * Math.sin(time / 30), w0 = 2 + 4 * rp;
    ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,90,220,' + (.35 * fl) + ')'; ctx.lineWidth = w0 * 3.2; ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(q[0], qy); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,150,240,' + fl + ')'; ctx.lineWidth = w0 * 1.5; ctx.shadowColor = '#ff5ae0'; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,' + fl + ')'; ctx.lineWidth = Math.max(1.2, w0 * .5); ctx.stroke();
    glow(q[0], qy, 14 + 12 * rp, '#ff7ae6', .8); glow(m[0], m[1], 10, '#ffd0f4', .7);
    if (Math.random() < .6) part(q[0], qy, (Math.random() - .5) * 70, (Math.random() - .5) * 70, .3, 1.5, '#ffb0f0', true);
    ctx.globalCompositeOperation = 'source-over';
  }
  // pulse shockwaves
  for (const w of G.waves) {
    const k = Math.min(1, w.r / w.max), a = Math.max(0, 1 - k * k);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(w.x, w.y, Math.max(0, w.r * .6), w.x, w.y, Math.max(1, w.r));
    g.addColorStop(0, 'rgba(111,227,255,0)'); g.addColorStop(1, 'rgba(111,227,255,' + (a * .35) + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w.x, w.y, Math.max(1, w.r), 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(190,245,255,' + a + ')'; ctx.lineWidth = 3.5 * (1 - k) + 1; ctx.shadowColor = '#6fe3ff'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(w.x, w.y, Math.max(1, w.r), 0, 7); ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(111,227,255,' + (a * .6) + ')'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(w.x, w.y, Math.max(1, w.r * .72), 0, 7); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  // projectiles
  for (const s of G.shots) {
    const c = tcol(s.kind);
    ctx.globalCompositeOperation = 'lighter';
    if (s.kind === 'pulse') { const a = s.ang || 0; ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.shadowColor = c; ctx.shadowBlur = 10; ctx.beginPath(); ctx.moveTo(s.x - Math.cos(a) * 12, s.y - Math.sin(a) * 12); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.shadowBlur = 0; }
    else if (s.kind === 'missile') { const a = s.ang || 0; glow(s.x - Math.cos(a) * 4, s.y - Math.sin(a) * 4, 9, '#ffb060', .8); ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a); ctx.fillStyle = '#d8dde6'; ctx.fillRect(-5, -1.6, 9, 3.2); ctx.fillStyle = '#ff6a2a'; ctx.beginPath(); ctx.moveTo(4, -1.6); ctx.lineTo(7, 0); ctx.lineTo(4, 1.6); ctx.fill(); ctx.restore(); }
    else { glow(s.x, s.y, 6, c, .9); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, 1.8, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = 'source-over';
  }
  // particles
  for (const q of G.parts) { const a = Math.max(0, q.life / q.max); ctx.globalCompositeOperation = q.add ? 'lighter' : 'source-over'; ctx.globalAlpha = a * (q.add ? 1 : .6); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (q.add ? a : 1.4 - a * .4), 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  for (const f of G.fx) {
    const a = Math.max(0, 1 - f.t / .5);
    if (f.k === 'corpse') { const sp = spr('e_' + f.type), h = EH[f.type]; if (sp) { const w = sp.naturalWidth / sp.naturalHeight * h, al = Math.max(0, 1 - f.t / .35); ctx.save(); ctx.translate(f.p[0], f.p[1]); if (f.flip) ctx.scale(-1, 1); ctx.scale(1 + f.t * .6, 1 - f.t * .5); ctx.globalAlpha = al; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(sp, -w/2, -h/2, w, h); ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; } }
    if (f.k === 'puff') { ctx.beginPath(); ctx.arc(f.p[0], f.p[1], 10 + f.t*60, 0, 7); ctx.strokeStyle = f.col; ctx.globalAlpha = a; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1; }
    if (f.k === 'boom') { glow(f.p[0], f.p[1], f.r * (.7 + f.t), '#ffb060', a * .9); ctx.beginPath(); ctx.arc(f.p[0], f.p[1], f.r * (.4 + f.t*1.5), 0, 7); ctx.strokeStyle = 'rgba(255,220,150,' + a + ')'; ctx.lineWidth = 2; ctx.stroke(); }
    if (f.k === 'flakburst') { glow(f.p[0], f.p[1], f.r * (.6 + f.t), '#ffe9a0', a * .8); ctx.beginPath(); ctx.arc(f.p[0], f.p[1], f.r * (.3 + f.t*1.6), 0, 7); ctx.strokeStyle = 'rgba(255,230,160,' + a + ')'; ctx.lineWidth = 2; ctx.stroke(); }
    if (f.k === 'beam') { const al = Math.max(0, 1 - f.t / .16); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(190,225,255,' + al + ')'; ctx.lineWidth = 6 * al + 1; ctx.shadowColor = '#7dc0ff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(f.a[0], f.a[1]); ctx.lineTo(f.b[0], f.b[1]); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.lineWidth = 2; ctx.stroke(); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over'; }
    if (f.k === 'bolt') { const al = Math.max(0, 1 - f.t / .22); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); f.pts.forEach((p, i) => { if (!i) { ctx.moveTo(p[0], p[1]); return; } const pr = f.pts[i-1], n = 5; for (let j = 1; j <= n; j++) { const u = j / n; ctx.lineTo(pr[0] + (p[0]-pr[0])*u + (j < n ? (Math.random()-.5)*8 : 0), pr[1] + (p[1]-pr[1])*u + (j < n ? (Math.random()-.5)*8 : 0)); } }); ctx.strokeStyle = 'rgba(200,150,255,' + al + ')'; ctx.lineWidth = 3; ctx.shadowColor = '#c28bff'; ctx.shadowBlur = 12; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.lineWidth = 1; ctx.stroke(); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over'; }
    if (f.k === 'ring') { ctx.beginPath(); ctx.arc(f.p[0], f.p[1], f.r * Math.min(1, f.t / .6), 0, 7); ctx.strokeStyle = 'rgba(170,225,255,' + Math.max(0, .5 - f.t * .8) + ')'; ctx.lineWidth = 3; ctx.stroke(); }
    if (f.k === 'strike') { ctx.globalCompositeOperation = 'lighter'; glow(f.p[0], f.p[1], 70 * (.4 + f.t), '#ffe38a', a); ctx.globalCompositeOperation = 'source-over'; ctx.beginPath(); ctx.arc(f.p[0], f.p[1], 55 * (.3 + f.t*1.6), 0, 7); ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = 3; ctx.stroke(); }
    if (f.k === 'merge') { ctx.beginPath(); ctx.arc(f.p[0], f.p[1], 20 + f.t*50, 0, 7); ctx.strokeStyle = f.col === '#fff' ? 'rgba(255,255,255,' + a + ')' : 'rgba(255,210,74,' + a + ')'; ctx.lineWidth = 3; ctx.stroke(); }
    if (f.k === 'build') { ctx.beginPath(); ctx.arc(f.p[0], f.p[1], 10 + f.t*40, 0, 7); ctx.strokeStyle = 'rgba(125,239,255,' + a + ')'; ctx.lineWidth = 2; ctx.stroke(); }
    if (f.k === 'skybeam') { const pr = Math.min(1, f.t / .22), a2 = f.t < .22 ? 1 : Math.max(0, 1 - (f.t - .22) / .35), yy = -40 + (f.p[1] + 40) * pr; ctx.globalCompositeOperation = 'lighter'; const wg = ctx.createLinearGradient(f.p[0] - 16, 0, f.p[0] + 16, 0); wg.addColorStop(0, 'rgba(255,200,80,0)'); wg.addColorStop(.5, 'rgba(255,250,220,' + a2 + ')'); wg.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = wg; ctx.fillRect(f.p[0] - 16, -40, 32, yy + 40); ctx.globalCompositeOperation = 'source-over'; }
    if (f.k === 'vortex') { ctx.beginPath(); ctx.arc(f.p[0], f.p[1], f.r * (1 - Math.min(1, f.t / .6)), 0, 7); ctx.strokeStyle = 'rgba(150,165,255,' + Math.max(0, .55 - f.t * .9) + ')'; ctx.lineWidth = 3; ctx.stroke(); }
    if (f.k === 'ice') { const al = Math.max(0, 1 - f.t / .6); ctx.strokeStyle = 'rgba(190,235,255,' + al + ')'; ctx.lineWidth = 1.6; for (let i = 0; i < 6; i++) { const a3 = i * 1.047 + f.t * 2, r1 = 3, r2 = 11 + f.t * 8; ctx.beginPath(); ctx.moveTo(f.p[0] + Math.cos(a3) * r1, f.p[1] + Math.sin(a3) * r1); ctx.lineTo(f.p[0] + Math.cos(a3) * r2, f.p[1] + Math.sin(a3) * r2); ctx.stroke(); } }
    if (f.k === 'heal') { const c0 = PL[0].pts[PL[0].pts.length - 1], al = Math.max(0, 1 - f.t / .6); ctx.beginPath(); ctx.arc(c0[0], c0[1] + 8, 14 + f.t * 160, 0, 7); ctx.strokeStyle = 'rgba(90,255,150,' + al + ')'; ctx.lineWidth = 4; ctx.stroke(); }
    if (f.k === 'flame') { const al = Math.max(0, 1 - f.t / .22); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,120,30,' + al * .5 + ')'; ctx.lineWidth = 9 * al + 2; ctx.shadowColor = '#ff7a2a'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(f.a[0], f.a[1]); ctx.lineTo(f.b[0], f.b[1]); ctx.stroke(); ctx.strokeStyle = 'rgba(255,225,130,' + al + ')'; ctx.lineWidth = 3 * al + 1; ctx.stroke(); ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'source-over'; }
    if (f.k === 'bolt') { const al = Math.max(0, 1 - f.t / .4); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(170,215,255,' + al * .22 + ')'; ctx.fillRect(-40, -40, W + 80, H + 80); ctx.lineJoin = 'round'; ctx.shadowColor = '#7fc0ff'; ctx.shadowBlur = 16; ctx.beginPath(); f.pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.strokeStyle = 'rgba(120,190,255,' + al + ')'; ctx.lineWidth = 7 * al + 1; ctx.stroke(); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,' + al + ')'; ctx.lineWidth = 2.6 * al + .5; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    if (f.k === 'erupt') { const al = Math.max(0, 1 - f.t / .6); ctx.globalCompositeOperation = 'lighter'; glow(f.p[0], f.p[1], 40 + f.t * 170, '#ff6a1a', al * .7); ctx.beginPath(); ctx.arc(f.p[0], f.p[1], 78 * Math.min(1, f.t / .3), 0, 7); ctx.strokeStyle = 'rgba(255,150,60,' + al + ')'; ctx.lineWidth = 4; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    if (f.k === 'freeze') { ctx.fillStyle = 'rgba(159,216,255,' + a*.25 + ')'; ctx.fillRect(-40, -40, W+80, H+80); }
    if (f.k === 'hit') { ctx.fillStyle = 'rgba(255,40,70,' + Math.max(0, .3 - f.t*.6) + ')'; ctx.fillRect(-40, -40, W+80, H+80); }
  }
  for (const f of G.fx) if (f.k === 'light' && !LOWFX) { const a = Math.max(0, 1 - f.t / .22); if (a > 0) { ctx.globalCompositeOperation = 'lighter'; glow(f.p[0], f.p[1], f.r, f.col, a * .55); ctx.globalCompositeOperation = 'source-over'; } }
  for (const f of G.fx) if (f.k === 'coreHit') { const c0 = PL[0].pts[PL[0].pts.length - 1], a = Math.max(0, 1 - f.t / .5); ctx.beginPath(); ctx.arc(c0[0], c0[1] + 8, 18 + f.t * 120, 0, 7); ctx.strokeStyle = 'rgba(255,70,90,' + a + ')'; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const n of G.nums) { const a = Math.min(1, (.75 - n.t) / .35), sc = n.t < .12 ? 1 + (.12 - n.t) * 6 : 1; ctx.save(); ctx.translate(n.x, n.y); ctx.scale(sc, sc); ctx.globalAlpha = Math.max(0, a); ctx.font = (n.big ? 'bold 15px' : 'bold 10.5px') + ' Rajdhani, system-ui'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.75)'; ctx.strokeText(n.text, 0, 0); ctx.fillStyle = n.col; ctx.fillText(n.text, 0, 0); ctx.restore(); }
  ctx.globalAlpha = 1;
  if (G.armed) { ctx.fillStyle = 'rgba(255,210,74,.1)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ffd24a'; ctx.font = 'bold 15px system-ui'; ctx.textAlign = 'center'; ctx.fillText('Tap where to strike', W/2, 22); }
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const vg = ctx.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * .35, cv.width / 2, cv.height / 2, Math.max(cv.width, cv.height) * .75);
  vg.addColorStop(0, 'rgba(0,0,8,0)'); vg.addColorStop(1, 'rgba(0,0,10,.62)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, cv.width, cv.height);
  if (G.warn > 0) { const wa = (.25 + .25 * Math.sin(time / 90)) * Math.min(1, G.warn); const wg = ctx.createRadialGradient(cv.width / 2, cv.height / 2, Math.min(cv.width, cv.height) * .2, cv.width / 2, cv.height / 2, Math.max(cv.width, cv.height) * .7); wg.addColorStop(0, 'rgba(255,0,40,0)'); wg.addColorStop(1, 'rgba(255,0,40,' + wa * 1.6 + ')'); ctx.fillStyle = wg; ctx.fillRect(0, 0, cv.width, cv.height); }
}
function drawPortals(hue, time) {
  PL.forEach(P => {
    const st = P.pts[0], x = Math.min(Math.max(st[0], 26), W - 26), y = st[1];
    ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
    glow(0, 0, 34, 'hsl(' + (hue + 150) + ',100%,55%)', .55 + .15 * Math.sin(time / 250));
    const pim = spr('p_portal');
    if (pim) { const sz = 58 + 2 * Math.sin(time / 300); ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.rotate(time / 5200); ctx.drawImage(pim, -sz / 2, -sz / 2, sz, sz); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, sz * .27, 0, 7); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.rotate(-time / 650); ctx.globalAlpha = .55 + .2 * Math.sin(time / 190); ctx.drawImage(pim, -sz * .62, -sz * .62, sz * 1.24, sz * 1.24); ctx.restore();
      ctx.restore(); return; }
    for (let i = 0; i < 3; i++) { ctx.rotate(time / (700 - i * 160) * (i % 2 ? -1 : 1)); ctx.beginPath(); ctx.arc(0, 0, 10 + i * 5, 0, 4.4); ctx.strokeStyle = 'hsla(' + (hue + 150 + i * 20) + ',100%,70%,' + (.9 - i * .2) + ')'; ctx.lineWidth = 2.2; ctx.stroke(); }
    ctx.restore();
  });
}
function drawLaneTex(hue, time) {
  const tx = spr('lane_' + (LV + 1)); if (!tx) return;
  const th = 190;
  for (const P of PL) {
    for (const sg of P.seg) {
      const ang = Math.atan2(sg.b[1] - sg.a[1], sg.b[0] - sg.a[0]);
      ctx.save(); ctx.translate(sg.a[0], sg.a[1]); ctx.rotate(ang - Math.PI / 2);
      ctx.beginPath(); ctx.rect(-13.5, -2, 27, sg.l + 4); ctx.clip();
      ctx.globalAlpha = .92;
      for (let y = -2; y < sg.l + 4; y += th) ctx.drawImage(tx, 110, 0, 36, 256, -13.5, y, 27, th);
      ctx.restore();
    }
    for (let i = 1; i < P.pts.length - 1; i++) { ctx.fillStyle = 'rgba(14,24,48,.96)'; ctx.beginPath(); ctx.arc(P.pts[i][0], P.pts[i][1], 13.5, 0, 7); ctx.fill(); ctx.strokeStyle = 'hsla(' + hue + ',95%,60%,.8)'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
}

/* ---------- HUD / sheets ---------- */

/* ---------- next-wave preview bar ---------- */
let prevKey = '';
const antiAir = () => avail().filter(k => TOWERS[k].dmg > 0 && TOWERS[k].hits.includes('air')).slice(0, 4).map(k => TOWERS[k].name);
function waveHint(groups) {
  const types = groups.map(g => g[0]), air = types.some(t => ENEMY[t].air), ground = types.some(t => !ENEMY[t].air);
  const dmgT = G.towers.filter(t => TOWERS[t.kind].dmg > 0);
  const canAir = dmgT.some(t => TOWERS[t.kind].hits.includes('air')), canGround = dmgT.some(t => TOWERS[t.kind].hits.includes('ground'));
  const tips = [];
  if (air && !canAir) tips.push('No tower can hit flyers yet' + (antiAir().length ? ': build ' + antiAir().join(', ').replace(/, ([^,]*)$/, ' or $1') : ''));
  if (ground && !canGround) tips.push('No tower can hit ground enemies yet');
  if (!tips.length) { const arm = types.find(t => ENEMY[t].armor >= 3 && !ENEMY[t].air), sh = types.includes('shield'), sw = types.includes('swarm'); if (arm) tips.push('Armored ' + ENEMY[arm].name + ': Rail pierces armor'); else if (sh) tips.push(avail().includes('tesla') ? 'Shield Walkers: Arc beats shields' : 'Shield Walkers resist energy: use Rail or Missile'); else if (sw) tips.push('Swarm: Missile and Pulse clear crowds'); }
  return tips[0] || '';
}
function updatePreview() {
  const bar = $('wprev'); if (!G || !bar) return;
  if (G.over) { bar.style.display = 'none'; prevKey = ''; return; }
  const nxt = WAVES[G.wave], n = G.wave + 1;
  if (!nxt) { const k = 'done' + G.running; if (k !== prevKey) { prevKey = k; bar.style.display = 'flex'; bar.innerHTML = '<span class="wl">' + (G.running ? 'FINAL WAVE IN PROGRESS' : 'ALL WAVES SENT') + '</span>'; } return; }
  const hint = waveHint(nxt) || (CUR.hazard === 'frost' ? '❄ Frost storms freeze random towers (Missile is immune). Tap a frozen tower to thaw it for ⚡20.' : CUR.hazard === 'heat' ? '🌋 Lava vents erupt and overheat nearby towers (ice towers are immune). Tap an overheated tower to cool it for ⚡20.' : CUR.hazard === 'storm' ? '⛈ Lightning strikes knock towers offline (Arc and EMP are grounded and immune). Tap a knocked-out tower to reboot it for ⚡20.' : CUR.hazard === 'gale' ? '🌪 Twisters spin towers around and speed up enemies inside them (Cyclone and Flak are anchored and immune). Tap a dizzy tower to realign it for ⚡20.' : CUR.hazard === 'flare' ? '☀ A solar flare beam sweeps along a marked route and blinds every tower it touches (Beam and Prism feed on light and are immune). Tap a blinded tower to refocus it for ⚡20.' : CUR.hazard === 'haze' ? '🌀 Void haze halves the range of towers inside it (Beam, Prism, Gravity and Siphon see through it). Tap the crystal at its heart to break the haze and earn energy.' : ''), key = [LV, IDX, TIER, G.wave, G.running, hint].join('|');
  if (key === prevKey) return; prevKey = key; bar.style.display = 'flex';
  const counts = {}; nxt.forEach(g => { counts[g[0]] = (counts[g[0]] || 0) + g[1]; });
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  bar.innerHTML = '<span class="wl">' + (G.running ? 'NEXT · WAVE ' + n : 'INCOMING · WAVE ' + n) + '<small>' + total + ' enemies</small></span><div class="wchips">' + Object.entries(counts).map(([t, c]) => '<button class="wc' + (t === 'boss' ? ' boss' : '') + '" data-e="' + t + '"><img src="art/e_' + t + '.webp?v=' + ART_V + '" alt=""><b>×' + c + '</b><i>' + (ENEMY[t].air ? '✈' : '⛰') + (ENEMY[t].elem ? ' ' + ELEMS[ELEMS[ENEMY[t].elem].opp].ic : '') + '</i></button>').join('') + '</div>' + (hint ? '<div class="wh">⚠ ' + hint + '</div>' : '');
  bar.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const d = ENEMY[b.dataset.e], el = $('intro'); SFX.play('click'); el.innerHTML = '<img src="art/e_' + b.dataset.e + '.webp?v=' + ART_V + '"><div><b>' + d.name + '</b> · ' + (d.air ? '✈ Air' : '⛰ Ground') + (d.armor ? ' · Armor ' + d.armor : '') + '<br><span>' + d.note + (d.elem ? '<br>' + elemNote(d) : '') + '</span></div>'; el.style.display = 'flex'; clearTimeout(intro.t); intro.t = setTimeout(() => el.style.display = 'none', 5000); });
}

function hud() {
  $('hLives').textContent = '❤ ' + G.lives; $('hGold').textContent = '⚡ ' + G.gold; $('hWave').textContent = 'Wave ' + G.wave + '/' + maxWave();
  const go = $('go');
  if (G.over) { go.textContent = 'Finished'; go.disabled = true; }
  else if (G.running) { go.textContent = 'Wave ' + G.wave + ' ▸▸'; go.disabled = true; }
  else { go.textContent = G.wave >= maxWave() ? 'Done' : (autoWave && G.autoT > 0 ? 'Next wave ' + Math.ceil(G.autoT) + ' · tap' : 'Send wave ' + (G.wave + 1)); go.disabled = G.wave >= maxWave(); }
  if ($('sheet').style.display === 'block') renderSheet();
  updatePreview();
}
let lastBoss = false;
function ui2() {
  const total = Math.max(1, G.waveTotal), left = G.spawnQ.length + G.enemies.length;
  const frac = (Math.max(0, G.wave - (G.running ? 1 : 0)) + (G.running ? 1 - left / total : 0)) / maxWave();
  $('wbar').firstElementChild.style.width = Math.min(100, frac * 100) + '%';
  const boss = G.enemies.find(e => e.type === 'boss');
  $('boss').style.display = boss ? 'block' : 'none'; if (boss) $('boss').querySelector('i').style.width = Math.max(0, boss.hp / boss.max * 100) + '%';
  $('warn').style.display = G.warn > 0 ? 'block' : 'none';
  if (!!boss !== lastBoss) { lastBoss = !!boss; SFX.boss(lastBoss); }
}
function abilityUI() {
  for (const [id, key, cdMax] of [['aStrike', 'strike', 45 * cdMult()], ['aFreeze', 'freeze', 40 * cdMult()]]) {
    const el = $(id), left = G[key]; el.querySelector('.cd').style.height = (left / cdMax * 100) + '%';
    el.classList.toggle('armed', id === 'aStrike' && G.armed);
  }
  $('aRepair').style.display = prog.ab.repair ? 'block' : 'none'; $('aOver').style.display = prog.ab.over ? 'block' : 'none';
  $('aRepair').querySelector('.cd').style.height = (G.repairUsed || G.lives >= G.maxLives ? 100 : 0) + '%';
  $('aOver').querySelector('.cd').style.height = (G.overCd / (50 * cdMult()) * 100) + '%'; $('aOver').classList.toggle('armed', G.overT > 0);
}
function coach() {
  const c = $('coach'); if (G.moving) { c.textContent = 'Tap a green pad to move the ' + TOWERS[G.moving.kind].name + '. Tap anywhere else to cancel.'; c.style.display = 'block'; return; }
  if (!tips || LV > 0 || IDX > 0 || TIER > 0) { c.style.display = 'none'; return; }
  let t = '';
  if (!G.towers.length && G.wave === 0) t = '1 · Tap a glowing + hex to build a tower.';
  else if (G.wave === 0) t = '2 · Press “Send wave 1” when ready.';
  else if (G.wave === 1 && G.running) t = 'Towers fire by themselves. Earn ⚡ to build more.';
  else if (G.wave === 1 && !G.running) t = '3 · Tap a tower to upgrade it. Flyers need Pulse, Arc or Flak!';
  c.textContent = t; c.style.display = t ? 'block' : 'none';
}
function closeSheet() { G.sel = null; G.build = null; $('sheet').style.display = 'none'; }
/* tower stats shown while building and when a tower is selected: includes tier, research, mastery and rank perks */
const elemNote = d => d.elem ? ('Element: ' + ELEMS[d.elem].ic + ' ' + ELEMS[d.elem].n + ' · weak to ' + ELEMS[ELEMS[d.elem].opp].ic + ' ' + ELEMS[ELEMS[d.elem].opp].n + ' · resists ' + ELEMS[d.elem].ic) : '';
function statRows(kind, lvl) {
  const b = TOWERS[kind], s = tStats({ kind, lvl }), f1 = x => (Math.round(x * 10) / 10), R = [];
  const shooter = b.dmg > 0 && !b.beam, dps = shooter ? s.dmg / s.rate : 0;
  R.push(['Targets', TAG(kind), 0]);
  if (kind === 'beam') R.push(['Damage', Math.round(s.dmg) + '/s → ' + Math.round(s.dmg * 2) + '/s', s.dmg]);
  else if (kind === 'pulse') R.push(['Damage', Math.round(s.dmg) + ' to all', s.dmg]);
  else if (b.dmg > 0) R.push(['Damage', Math.round(s.dmg) + ' / shot', s.dmg]);
  else R.push(['Damage', 'none', 0]);
  if (!b.harvest) R.push(['Range', String(s.range), s.range]);
  if (s.income) R.push(['Income', '+' + s.income + ' energy after every wave', s.income]);
  if (kind === 'beam') R.push(['Fire rate', 'continuous', 0]);
  else if (b.dmg > 0) R.push(['Fire rate', f1(1 / s.rate) + ' / s', 1 / s.rate]);
  if (shooter) R.push(['DPS (one target)', String(Math.round(dps)), dps]);
  if (s.splash) R.push(['Blast radius', String(s.splash), s.splash]);
  if (s.chain) R.push(['Chain jumps', String(s.chain), s.chain]);
  if (s.slow) R.push(['Slows by', Math.round(s.slow * 100) + '%', s.slow]);
  if (s.drain) R.push(['Drain', Math.round(s.drain) + '/s for 4 s, ignores armor', s.drain]);
  if (s.push) R.push(['Pushback', Math.round(s.push) + ' px every ' + s.rate.toFixed(1) + ' s', s.push]);
  if (s.stun) R.push(['Stun', s.stun.toFixed(1) + ' s every ' + s.rate.toFixed(1) + ' s', s.stun]);
  if (s.burn) R.push(['Burn', Math.round(s.burn) + '/s per stack (max ' + (rk('fire.sp') ? 5 : 3) + ', ignores armor)', s.burn]);
  if (s.pull) R.push(['Pull', f1(s.pull) + ' / s', s.pull]);
  if (b.ap) R.push(['Armor pierce', String(b.ap), b.ap]);
  if (b.elem) R.push(['Element', ELEMS[b.elem].ic + ' ' + ELEMS[b.elem].n, 0]);
  if (!b.harvest) R.push(['Damage type', b.type, 0]);
  return R;
}
function bonusLine(kind) {
  const d = Math.round((.06 * rk(kind + '.dmg') + (kind === 'harvest' ? 0 : masteryOf(kind).bonus + perkDmg())) * 100), r = rk(kind + '.rng') * 4, f = rk(kind + '.rate') * 5, p = [];
  if (d) p.push('+' + d + (kind === 'harvest' ? '% energy' : '% damage')); if (r) p.push('+' + r + '% range'); if (f) p.push('+' + f + '% fire rate'); if (rk(kind + '.sp')) p.push(SP_TXT[kind][0]);
  return p.length ? '<div class="info"><b>Your upgrades:</b> ' + p.join(' · ') + ' (research, mastery, rank)</div>' : '';
}
function statGrid(kind, lvl, nextLvl) {
  const cur = statRows(kind, lvl), nxt = nextLvl ? statRows(kind, nextLvl) : null;
  return '<div class="stg">' + cur.map((r, i) => { const n = nxt && nxt[i] && nxt[i][1] !== r[1] && r[2] !== 0 ? nxt[i][1] : ''; return '<div><span>' + r[0] + '</span><b>' + r[1] + '</b>' + (n ? '<i>→ ' + n + '</i>' : '') + '</div>'; }).join('') + '</div>';
}
const tooSoon = () => performance.now() - (G.shAt || 0) < 350;
function briefStats(kind) {
  const rows = statRows(kind, 1), get = l => { const r = rows.find(x => x[0] === l); return r ? r[1] : null; };
  const items = [['Range', get('Range')], ['Damage', get('Damage')], ['DPS', get('DPS (one target)')], ['Fire rate', get('Fire rate')]].filter(x => x[1]);
  return '<div class="brief">' + items.map(x => '<span><i>' + x[0] + '</i><b>' + x[1] + '</b></span>').join('') + '</div><div class="info" style="margin-top:2px">The ring on the map shows this tower\'s range. Tap another tower to compare.</div>';
}
function renderSheet() {
  const sh = $('sheet');
  const shKey = G.build != null ? 'b' + G.build : G.sel ? 's' + G.sel.pad : ''; if (shKey !== G.shKey) { G.shKey = shKey; G.shAt = performance.now(); }
  if (G.build != null) {
    const p = PADS()[G.build], list = avail(); sh.className = p[1] > 300 ? 'top' : 'bot'; sh.style.display = 'block';
    if (!G.pick || !list.includes(G.pick)) G.pick = (prog.lastBuild && list.includes(prog.lastBuild)) ? prog.lastBuild : list[0];
    const k = G.pick, b = TOWERS[k], cost = b.cost, can = G.gold >= cost;
    sh.innerHTML = '<h4>Build a tower · tap a tower to see its stats, then press Build</h4><div class="row" style="flex-wrap:wrap">' + list.map(q => { const bb = TOWERS[q]; return '<button class="tb' + (G.gold < bb.cost ? ' no' : '') + (q === k ? ' sel' : '') + '" style="flex:1 1 ' + (list.length > 6 ? '22%' : '14%') + '" data-b="' + q + '"><b>' + bb.icon + '</b>' + bb.name + '<br>⚡ ' + bb.cost + '<i class="tag ' + (bb.hits.length === 2 ? 'both' : bb.hits[0]) + '">' + (bb.hits.length === 2 ? 'G+A' : bb.hits[0] === 'air' ? 'AIR' : 'GND') + '</i></button>'; }).join('') + '</div>'
      + '<div class="info"><b>' + b.icon + ' ' + b.name + '</b> · ' + b.desc + '</div>'
      + (G.pickMore ? statGrid(k, 1, 2) + bonusLine(k) + '<div class="info"><b>Strong:</b> ' + b.strong + ' · <b>Weak:</b> ' + b.weak + '</div>' : briefStats(k))
      + '<div class="row"><button class="act up' + (can ? '' : ' no') + '" id="bBuild">Build ' + b.name + ' ⚡ ' + cost + '</button><button class="act mv" id="bMore" style="flex:0 0 92px">' + (G.pickMore ? 'Less' : 'Full stats') + '</button></div>';
    const doBuild = () => { if (G.gold < cost) { flash('Not enough ⚡ yet'); return; } const pd = G.build; if (buildTower(pd, k)) { prog.lastBuild = k; save(); closeSheet(); G.sel = G.towers.find(t => t.pad === pd); renderSheet(); coach(); } };
    sh.querySelectorAll('[data-b]').forEach(el => { el.onclick = () => { if (tooSoon()) return; if (G.pick !== el.dataset.b) { G.pick = el.dataset.b; SFX.play('click'); renderSheet(); } }; });
    $('bBuild').onclick = () => { if (tooSoon()) return; doBuild(); };
    $('bMore').onclick = () => { if (tooSoon()) return; G.pickMore = !G.pickMore; renderSheet(); };
  } else if (G.sel) {
    const t = G.sel, b = TOWERS[t.kind], p = PADS()[t.pad]; sh.className = p[1] > 300 ? 'top' : 'bot'; sh.style.display = 'block';
    const uc = upCost(t), partners = mergePartners(t);
    let btns = '';
    if (t.lvl < 3) btns += '<button class="act up' + (G.gold < uc ? ' no' : '') + '" id="bUp">Upgrade ⚡ ' + uc + '</button>';
    else if (t.lvl === 3) btns += '<button class="act mer' + (partners.length ? '' : ' no') + '" id="bMerge">' + (partners.length ? 'Merge → Prime' : 'Merge needs a 2nd max ' + b.name) + '</button>';
    else btns += '<button class="act up no">Prime tower</button>';
    const mfee = moveFee(t), canMove = !G.running && G.gold >= mfee;
    btns += '<button class="act mv' + (canMove ? '' : ' no') + '" id="bMove">' + (G.running ? 'Move<br><small>between waves</small>' : 'Move ⚡ ' + mfee) + '</button>';
    if (t.frz > 0) btns = '<button class="act up' + (G.gold < 20 ? ' no' : '') + '" id="bThaw" style="background:' + (t.fzKind === 'heat' ? '#c8531c' : t.fzKind === 'shock' ? '#3a6fd0' : t.fzKind === 'gale' ? '#2fa88a' : t.fzKind === 'blind' ? '#b8921c' : '#2b8fd0') + '">' + (t.fzKind === 'heat' ? 'Cool ⚡ 20' : t.fzKind === 'shock' ? 'Reboot ⚡ 20' : t.fzKind === 'gale' ? 'Realign ⚡ 20' : t.fzKind === 'blind' ? 'Refocus ⚡ 20' : 'Thaw ⚡ 20') + '</button>' + btns;
    btns += '<button class="act sell" id="bSell">Sell ⚡ ' + sellVal(t) + '</button>';
    const nextLvl = t.lvl < 3 ? t.lvl + 1 : t.lvl === 3 ? 4 : 0, mm = masteryOf(t.kind);
    sh.innerHTML = '<h4>' + b.icon + ' ' + tName(t) + ' · tier ' + Math.min(t.lvl, 3) + (t.lvl === 4 ? ' ★' : '') + (t.lvl < 4 ? '  (green = after upgrade)' : '') + '</h4>' + statGrid(t.kind, t.lvl, t.lvl < 3 ? nextLvl : 0) + (t.lvl === 3 ? '<div class="info">Merge with a second max-tier ' + b.name + ' to make a Prime: ' + (b.harvest ? 'about 3.6x the income.' : 'about 5x damage.') + '</div>' : '')
      + bonusLine(t.kind) + '<div class="info"><b>Strong:</b> ' + b.strong + ' · <b>Weak:</b> ' + b.weak + (b.harvest ? '' : '<br><b>Mastery:</b> ' + mm.name + (mm.bonus ? ' (+' + Math.round(mm.bonus * 100) + '%)' : '') + ' · ' + mm.kills + ' kills' + (mm.next ? ' (next at ' + mm.next + ')' : '')) + '</div><div class="row">' + btns + '</div>';
    if ($('bUp')) $('bUp').onclick = () => { if (tooSoon()) return; upgradeTower(t); };
    if ($('bMerge')) $('bMerge').onclick = () => {
      if (tooSoon() || !partners.length) return;
      const p0 = PADS()[t.pad]; partners.sort((x, y) => Math.hypot(PADS()[x.pad][0]-p0[0], PADS()[x.pad][1]-p0[1]) - Math.hypot(PADS()[y.pad][0]-p0[0], PADS()[y.pad][1]-p0[1]));
      mergeTowers(t, partners[0]); G.sel = t; renderSheet();
    };
    $('bMove').onclick = () => { if (tooSoon()) return; if (G.running) { flash('Move towers between waves'); return; } if (G.gold < mfee) { flash('Not enough ⚡ to move'); return; } G.moving = t; closeSheet(); coach(); };
    if ($('bThaw')) $('bThaw').onclick = () => { if (tooSoon() || G.gold < 20) return; G.gold -= 20; t.frz = 0; SFX.play('build'); hud(); renderSheet(); };
    $('bSell').onclick = () => { if (tooSoon()) return; sellTower(t); closeSheet(); coach(); };
  } else sh.style.display = 'none';
}
const show = id => $(id).style.display = 'flex', hide = id => $(id).style.display = 'none';
function hideAll() { document.querySelectorAll('.ov').forEach(o => o.style.display = 'none'); }

function showLevels() {
  $('mapRank').textContent = rankOf() + (prog.call ? ' ' + prog.call : ''); $('mapSub').textContent = totalCleared() + ' / ' + (SHOP_OFF ? WORLDS.filter(w => !w.paid).length : WORLDS.length) * LPW + ' levels · ★ ' + totalStars() + ' · ' + prog.rp + ' RP';
  let html = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><polyline points="' + WORLDS.filter(w => !w.paid).map(w => w.pos.join(',')).join(' ') + '" fill="none" stroke="rgba(125,239,255,.35)" stroke-width=".5" stroke-dasharray="1.5 1.5"/></svg>';
  let nextDone = false;
  WORLDS.forEach((w, i) => {
    if (SHOP_OFF && w.paid) return;
    const locked = !worldOpen(i), n = worldCleared(i), isNext = !locked && n < LPW && !nextDone; if (isNext) nextDone = true;
    html += '<button class="pl' + (locked ? ' lock' : '') + (isNext ? ' next' : '') + '" data-w="' + i + '" style="left:' + w.pos[0] + '%;top:' + w.pos[1] + '%"><img src="art/' + w.planet + '.webp?v=' + ART_V + '"><b>' + (locked ? '🔒 ' : '') + w.name + '</b><small>' + w.tag + '</small><span class="s">' + n + ' / ' + LPW + '</span>' + (w.paid ? '<em class="price">' + (owned(i) ? 'OWNED' : '$' + w.price.toFixed(2)) + '</em>' : '') + '</button>';
  });
  html += '';
  const unusedTeaser = '<button class="pl lock" data-soon="1" style="left:26%;top:12%"><img src="art/u_planet_cinder.webp?v=' + ART_V + '" style="width:70px;height:70px"><b>Cinder Moon</b><small>Expansion · coming soon</small></button>';
  $('mapBody').innerHTML = html;
  $('mapBody').querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const i = +b.dataset.w; if (b.classList.contains('lock')) { $('mapFoot').textContent = WORLDS[i].paid ? 'Finish the Hold Academy exam first to unlock expansions.' : 'Clear the final level of the world before it first.'; return; } playWorld(i); });
  $('mapBody').querySelectorAll('[data-soon]').forEach(b => b.onclick = () => { stats.soonTaps = (stats.soonTaps || 0) + 1; save(); $('mapFoot').textContent = 'More worlds are on the way. Your tap was counted so we know if you want them.'; });
  $('mapFoot').textContent = (totalCleared() >= 3 && !prog.lastBackup) ? 'Tip: make a backup of your progress (Stats, then Backup & restore).' : 'Tap a world to begin.';
  hideAll(); show('ovLevels');
}
function showWorld(w) {
  const wd = WORLDS[w]; $('wlTitle').textContent = wd.name; $('wlSub').textContent = wd.tag + ' · ' + worldCleared(w) + ' / ' + LPW + ' cleared' + ([].concat(wd.tower || []).length ? ' · Clear level 10 to unlock: ' + [].concat(wd.tower).map(k => TOWERS[k].icon + ' ' + TOWERS[k].name).join(', ') : '');
  const tierUnlocked = t => OPEN_ALL || t === 0 || (() => { for (let i = 0; i < LPW; i++) if (cleared(w, i, t - 1)) return true; return false; })();
  if (!tierUnlocked(prog.tier || 0)) prog.tier = 0;
  $('wlTiers').innerHTML = TIERS.map((T, t) => '<button class="chip2' + ((prog.tier || 0) === t ? ' on' : '') + (tierUnlocked(t) ? '' : ' lock') + '" data-t="' + t + '">' + (tierUnlocked(t) ? '' : '🔒 ') + T.n + '</button>').join('');
  $('wlTiers').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = +b.dataset.t; if (!tierUnlocked(t)) { $('wlFoot').textContent = 'Clear a level on ' + TIERS[t - 1].n + ' to unlock ' + TIERS[t].n + '.'; return; } prog.tier = t; save(); showWorld(w); });
  const t = prog.tier || 0; let html = '';
  for (let i = 0; i < LPW; i++) {
    const pay = levelPaid(w, i), open = !pay && levelOpen(w, i) && tierOpen(w, i, t), st = starsOf(w, i, t), boss = i === 4 || i === LPW - 1;
    html += '<button class="lvb' + (open ? '' : ' lock') + (pay ? ' pay' : '') + (st ? ' done' : '') + (boss ? ' boss' : '') + '" data-i="' + i + '"><b>' + (open ? (i + 1) : pay ? '$' : '🔒') + '</b>' + (boss ? '<em>' + (i === LPW - 1 ? 'FINAL' : 'BOSS') + '</em>' : '') + '<span>' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</span></button>';
  }
  $('wlGrid').innerHTML = html;
  $('wlGrid').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (b.classList.contains('pay')) { showBuy(w); return; } if (b.classList.contains('lock')) { $('wlFoot').textContent = tierOpen(w, i, t) ? 'Clear the level before it first.' : 'Clear this level on ' + TIERS[t - 1].n + ' first.'; return; } startLevel(w, i, t); });
  $('wlFoot').textContent = WORLDS[w].paid && !owned(w) ? 'The first ' + (WORLDS[w].freeLv || 3) + ' levels are free to try. Unlock the rest for $' + WORLDS[w].price.toFixed(2) + '.' : 'Stars: 3 = lose 2 lives or fewer. Hard and Nightmare give tougher waves.';
  $('wlBuy').style.display = WORLDS[w].paid && !owned(w) ? 'block' : 'none'; $('wlBuy').textContent = 'Unlock ' + WORLDS[w].name + ' · ' + (STORE_LIVE ? px('world_' + SKU[w], '$' + (WORLDS[w].price || 0).toFixed(2)) : '$' + (WORLDS[w].price || 0).toFixed(2));
  hideAll(); show('ovWorld');
}
$('wlBack').onclick = showLevels;
let ADBONUS = 0;
let buyWorld = 0;
const SKU = ['', '', '', 'glacier', 'cinder', 'storm', 'gale', 'solspire', 'umbral'], PRICE = {};
const px = (id, fallback) => PRICE[id] || fallback;
function applyOwned(ids) {
  if (!STORE_LIVE || !Array.isArray(ids)) return;
  prog.owned = {}; prog.bundle = ids.includes('bundle'); prog.noads = ids.includes('remove_ads'); prog.cos = {};
  WORLDS.forEach((w, i) => { if (SKU[i] && ids.includes('world_' + SKU[i])) prog.owned[i] = true; });
  ids.forEach(id => { if (/^(pal|lane)_/.test(id)) prog.cos[id] = true; });
  if (prog.skin && PALS[prog.skin.pal] && PALS[prog.skin.pal].price && !prog.cos['pal_' + prog.skin.pal]) prog.skin.pal = 'default';
  if (prog.skin && LANES[prog.skin.lane] && LANES[prog.skin.lane].price && !prog.cos['lane_' + prog.skin.lane]) prog.skin.lane = 'default';
  save();
}
function storeBuy(id) {
  if (!window.ABStore) { flash('The store is not available right now'); return Promise.reject(new Error('no store')); }
  return window.ABStore.buy(id).then(ids => { applyOwned(ids); SFX.play('upgrade'); return ids; }).catch(e => { if (!/cancel/i.test((e && e.message) || '')) flash('The purchase could not be completed'); throw e; });
}
function storeSync() {
  if (!STORE_LIVE || !window.ABStore) return;
  window.ABStore.prices().then(p => Object.assign(PRICE, p)).catch(() => {});
  window.ABStore.owned().then(ids => { applyOwned(ids); if ($('ovLevels').style.display === 'flex') showLevels(); }).catch(() => {});
}
function showBuy(w) {
  buyWorld = w; const wd = WORLDS[w], tw = [].concat(wd.tower || []).map(k => TOWERS[k].icon + ' ' + TOWERS[k].name).join(', ');
  $('buyTitle').textContent = wd.name; $('buyList').innerHTML = '<li>10 new levels on 3 difficulty tiers</li><li>New tower: <b>' + tw + '</b> (stays yours, usable everywhere)</li><li>A new hazard and new elemental enemies</li><li>Its own story and a new station ally</li><li>The main story never needs it: this is an optional expansion</li>';
  if (STORE_LIVE) { $('buyOk').textContent = 'Unlock for ' + px('world_' + SKU[w], '$' + wd.price.toFixed(2)); $('buyBundle').textContent = 'All six expansions bundle · ' + px('bundle', '$22.99'); $('buyMsg').textContent = 'One-time purchase, no subscription. Purchases are handled by the app store.'; }
  else { $('buyOk').textContent = 'Unlock for $' + wd.price.toFixed(2) + ' (free to try in this test)'; $('buyBundle').textContent = 'All six expansions bundle · $22.99 (free to try in this test)'; $('buyMsg').textContent = 'In this test build nothing is charged. Your tap is counted so we know if people would buy it.'; }
  hideAll(); show('ovBuy');
}
$('buyOk').onclick = () => { if (STORE_LIVE) { storeBuy('world_' + SKU[buyWorld]).then(() => showWorld(buyWorld)).catch(() => {}); return; } prog.owned[buyWorld] = true; stats.buyTaps = (stats.buyTaps || 0) + 1; save(); crumb('unlock ' + WORLDS[buyWorld].name); SFX.play('upgrade'); showWorld(buyWorld); };
$('buyNo').onclick = () => showWorld(buyWorld);
$('buyBundle').onclick = () => { if (STORE_LIVE) { storeBuy('bundle').then(() => showWorld(buyWorld)).catch(() => {}); return; } prog.bundle = true; stats.bundleTaps = (stats.bundleTaps || 0) + 1; save(); crumb('bundle'); SFX.play('upgrade'); showWorld(buyWorld); };
$('bkPurch').onclick = () => { if (STORE_LIVE) { if (!window.ABStore) { $('bkMsg').textContent = 'The store is not available right now.'; return; } $('bkMsg').textContent = 'Checking your purchases...'; window.ABStore.restore().then(ids => { applyOwned(ids); $('bkMsg').textContent = ids.length ? 'Your purchases were restored.' : 'No purchases were found for this account.'; }).catch(() => { $('bkMsg').textContent = 'Could not reach the store. Try again later.'; }); return; } $('bkMsg').textContent = 'In the store version this restores expansions you bought on this account. This test build charges nothing, so your unlocks are saved with the backup code above.'; };
let stLines = [], stI = 0, stDone = null;
function showStory(lines, done) { stLines = lines; stI = 0; stDone = done; renderStory(); hideAll(); show('ovStory'); }
function renderStory() {
  const l = stLines[stI], sp = SPEAK[l[0]];
  $('stImg').src = 'art/' + sp.img + '.webp?v=' + ART_V; $('stName').textContent = sp.name; $('stText').textContent = l[1].replace('{c}', prog.call || 'Cadet');
  $('stNext').textContent = stI >= stLines.length - 1 ? 'Start ▸' : 'Next ▸';
}
$('stNext').onclick = () => { if (stI < stLines.length - 1) { stI++; renderStory(); } else { hide('ovStory'); if (stDone) stDone(); } };
$('stSkip').onclick = () => { hide('ovStory'); if (stDone) stDone(); };
function playWorld(i) {
  const w = WORLDS[i];
  if (!prog.sawIntro.includes(i)) { prog.sawIntro.push(i); save(); showStory(w.intro, () => showWorld(i)); } else showWorld(i);
}
$('callOk').onclick = () => { prog.call = ($('callIn').value || '').trim().slice(0, 14) || 'Rookie'; save(); hide('ovCall'); showLevels(); };


/* ---------- Hangar (research, medals, stats, ...) ---------- */
let hubTab = 'research', hubScope = 'pulse', hubReturn = 'ovLevels';
const HUB_TABS = [['research', 'Research'], ['medals', 'Medals'], ['stats', 'Stats']];
const hubExtra = {};
function showHub(tab, from) { if (tab) hubTab = tab; if (from) hubReturn = from; renderHub(); hideAll(); show('ovHub'); }
function renderHub() {
  $('hubRP').textContent = prog.rp + ' Research Points · ' + resRanks() + ' ranks owned';
  $('hubTabs').innerHTML = HUB_TABS.map(([id, n]) => '<button class="chip2' + (hubTab === id ? ' on' : '') + '" data-tab="' + id + '">' + n + '</button>').join('');
  $('hubTabs').querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { hubTab = b.dataset.tab; renderHub(); });
  const body = $('hubBody');
  if (hubExtra[hubTab]) { hubExtra[hubTab](body); return; }
  if (hubTab === 'research') {
    const scopes = KINDS.map(k => [k, TOWERS[k].icon, !TOWERS[k].locked || prog.tw[k]]).concat([['g', '🛠', true]]);
    let html = '<div class="scopes">' + scopes.map(([k, ic, ok]) => '<button class="sc' + (hubScope === k ? ' on' : '') + (ok ? '' : ' lock') + '" data-sc="' + k + '">' + ic + '</button>').join('') + '</div>';
    html += '<div class="hubnote">' + (hubScope === 'g' ? '<b>Global upgrades</b>' : '<b>' + TOWERS[hubScope].name + '</b> · ' + TAG(hubScope) + (() => { const m = masteryOf(hubScope); return ' · Mastery: ' + m.name + ' (' + m.kills + ' kills' + (m.next ? ', next at ' + m.next : '') + ')'; })()) + '</div>';
    NODES.filter(n => n.scope === hubScope).forEach(n => {
      const r = rk(n.id), full = r >= n.max, cost = full ? 0 : n.costs[r], can = !full && prog.rp >= cost;
      html += '<div class="node' + (n.special ? ' sp' : '') + '"><div class="nt"><b>' + n.label + '</b><span>' + n.desc + '</span></div><div class="pips">' + '●'.repeat(r) + '○'.repeat(n.max - r) + '</div><button class="buy' + (can ? '' : ' no') + '" data-n="' + n.id + '">' + (full ? 'MAX' : cost + ' RP') + '</button></div>';
    });
    html += '<button class="btn alt" id="respec">Respec: refund everything</button>';
    body.innerHTML = html;
    body.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { hubScope = b.dataset.sc; renderHub(); });
    body.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { if (b.classList.contains('no') || b.textContent === 'MAX') return; if (buyNode(b.dataset.n)) renderHub(); });
    $('respec').onclick = () => { const n = respec(); renderHub(); $('hubBody').insertAdjacentHTML('afterbegin', '<div class="hubnote">Refunded ' + n + ' RP.</div>'); };
  } else if (hubTab === 'medals') {
    body.innerHTML = '<div class="hubnote">Each medal pays 3 Research Points once. ' + Object.keys(prog.medals).length + ' / ' + MEDALS.length + ' earned.</div>' + MEDALS.map(m => '<div class="node' + (prog.medals[m[0]] ? ' got' : '') + '"><div class="nt"><b>' + (prog.medals[m[0]] ? '🏅 ' : '🔒 ') + m[1] + '</b><span>' + m[2] + '</span></div></div>').join('');
  } else if (hubTab === 'stats') {
    const t = Math.round(stats.secs / 60), bt = Object.entries(stats.byType || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => (ENEMY[k] ? ENEMY[k].name : k) + ' ' + v).join(' · ') || '—';
    const tw = KINDS.map(k => { const m = masteryOf(k); return TOWERS[k].icon + ' ' + TOWERS[k].name + ': ' + m.kills + ' kills (' + m.name + '), ' + Math.round((stats.dmgBy && stats.dmgBy[k]) || 0) + ' damage'; });
    body.innerHTML = '<div class="tiles">' + [['Enemies defeated', stats.kills || 0], ['Flyers shot down', stats.air || 0], ['Bosses defeated', stats.bossKills || 0], ['Levels cleared', totalCleared() + ' / ' + WORLDS.length * LPW], ['Stars', totalStars()], ['Best wave', stats.bestWave], ['Merges', stats.merges], ['Minutes played', t], ['Wins / losses', stats.wins + ' / ' + stats.losses], ['Rank', rankOf()]].map(([a, b]) => '<div class="tile"><b>' + b + '</b><span>' + a + '</span></div>').join('') + '</div><div class="hubnote"><b>Kills by enemy:</b> ' + bt + '</div><div class="hubnote">' + tw.join('<br>') + '</div><div class="hubnote"><b>Rank perks:</b> Defender +20 energy · Guardian +1 core life · Warden +3% damage · Commander abilities recharge 10% faster.</div>';
  }
}

HUB_TABS.push(['armory', 'Armory'], ['loadout', 'Loadout']);
hubExtra.armory = body => {
  const medals = Object.keys(prog.medals).length, own = (def) => !def.need || medals >= def.need;
  const sw = (c) => Object.values(c).slice(0, 5).map(x => '<i style="background:' + x + '"></i>').join('');
  let html = '<div class="hubnote">Cosmetics only. They never change how strong anything is. ' + (STORE_LIVE && !SHOP_OFF ? 'Each one is a small one-time purchase.' : 'In this test build you can try everything free; the prices show what they would cost later (all together $4.99). Your taps are counted so we know what people like.') + '</div><div class="hubnote"><b>Tower colours</b></div>';
  html += Object.entries(PALS).filter(([id, p]) => !(SHOP_OFF && p.price)).map(([id, p]) => '<div class="node' + (prog.skin.pal === id ? ' got' : '') + '"><div class="nt"><b>' + p.n + '</b><span class="swatch">' + (id === 'default' ? 'Original colours' : sw(p.c)) + '</span><span>' + (p.price ? (STORE_LIVE ? (prog.cos && prog.cos['pal_' + id] ? 'Owned' : px('pal_' + id, '$' + p.price.toFixed(2))) : '$' + p.price.toFixed(2) + ' · free to try in test') : own(p) ? 'Unlocked' : 'Locked: ' + (p.need - medals) + ' more medals') + '</span></div><button class="buy' + (own(p) ? '' : ' no') + '" data-pal="' + id + '">' + (prog.skin.pal === id ? 'ON' : (STORE_LIVE && p.price && !(prog.cos && prog.cos['pal_' + id]) ? 'Buy' : 'Equip')) + '</button></div>').join('');
  html += '<div class="hubnote"><b>Lane themes</b></div>' + Object.entries(LANES).filter(([id, l]) => !(SHOP_OFF && l.price)).map(([id, l]) => '<div class="node' + (prog.skin.lane === id ? ' got' : '') + '"><div class="nt"><b>' + l.n + '</b><span class="swatch">' + (l.hue === null ? 'Each world uses its own colour' : '<i style="background:hsl(' + l.hue + ',90%,60%)"></i>') + '</span><span>' + (l.price ? (STORE_LIVE ? (prog.cos && prog.cos['lane_' + id] ? 'Owned' : px('lane_' + id, '$' + l.price.toFixed(2))) : '$' + l.price.toFixed(2) + ' · free to try in test') : 'Unlocked') + '</span></div><button class="buy" data-lane="' + id + '">' + (prog.skin.lane === id ? 'ON' : (STORE_LIVE && l.price && !(prog.cos && prog.cos['lane_' + id]) ? 'Buy' : 'Equip')) + '</button></div>').join('');
  body.innerHTML = html;
  body.querySelectorAll('[data-pal]').forEach(b => b.onclick = () => { if (b.classList.contains('no')) return; if (STORE_LIVE && PALS[b.dataset.pal].price && !(prog.cos && prog.cos['pal_' + b.dataset.pal])) { storeBuy('pal_' + b.dataset.pal).then(() => renderHub()).catch(() => {}); return; } prog.skin.pal = b.dataset.pal; if (PALS[b.dataset.pal].price) stats.cosTry++; save(); renderHub(); });
  body.querySelectorAll('[data-lane]').forEach(b => b.onclick = () => { if (STORE_LIVE && LANES[b.dataset.lane].price && !(prog.cos && prog.cos['lane_' + b.dataset.lane])) { storeBuy('lane_' + b.dataset.lane).then(() => renderHub()).catch(() => {}); return; } prog.skin.lane = b.dataset.lane; if (LANES[b.dataset.lane].price) stats.cosTry++; save(); renderHub(); });
};
hubExtra.loadout = body => {
  const u = KINDS.filter(k => !TOWERS[k].locked || prog.tw[k]);
  if (u.length <= LOADOUT_N) { body.innerHTML = '<div class="hubnote">You own ' + u.length + ' towers, so all of them come into every level. Once you unlock more than ' + LOADOUT_N + ', you will pick which ' + LOADOUT_N + ' to bring here.</div>'; return; }
  let lo = (prog.loadout || []).filter(k => u.includes(k)); if (lo.length !== LOADOUT_N) lo = u.slice(0, LOADOUT_N); prog.loadout = lo;
  body.innerHTML = '<div class="hubnote">Pick exactly ' + LOADOUT_N + ' towers to bring into levels (' + lo.length + ' chosen). Tap to swap.</div>' + u.map(k => '<div class="node' + (lo.includes(k) ? ' got' : '') + '"><div class="nt"><b>' + TOWERS[k].icon + ' ' + TOWERS[k].name + '</b><span>' + TAG(k) + ' · ' + TOWERS[k].desc + '</span></div><button class="buy" data-lo="' + k + '">' + (lo.includes(k) ? 'IN' : 'OUT') + '</button></div>').join('');
  body.querySelectorAll('[data-lo]').forEach(b => b.onclick = () => {
    const k = b.dataset.lo; let cur = prog.loadout.slice();
    if (cur.includes(k)) { $('hubBody').insertAdjacentHTML('afterbegin', '<div class="hubnote">Tap a tower that is OUT to swap it in for this one.</div>'); prog.swapOut = k; save(); return; }
    if (prog.swapOut && cur.includes(prog.swapOut)) { cur[cur.indexOf(prog.swapOut)] = k; prog.swapOut = null; prog.loadout = cur; save(); renderHub(); }
    else { $('hubBody').insertAdjacentHTML('afterbegin', '<div class="hubnote">First tap the tower you want to remove (IN), then the one to bring.</div>'); }
  });
};

$('hubBack').onclick = () => { hide('ovHub'); show(hubReturn); if (hubReturn === 'ovLevels') showLevels(); };
$('lvHub').onclick = () => showHub('research', 'ovLevels');
$('mHub').onclick = () => { hide('ovMenu'); showHub('research', 'ovMenu'); };


/* ---------- Daily challenge ---------- */
const TWISTS = [{ id: 'air', n: 'Air Raid', d: 'Only flyers attack. Bring Flak, Pulse and Arc.' }, { id: 'speed', n: 'Speed Run', d: 'Enemies move 30% faster.' }, { id: 'frugal', n: 'Frugal', d: 'You start with 30% less energy.' }, { id: 'swarm', n: 'Swarm', d: 'Double the enemies, half the health.' }, { id: 'tight', n: 'Tight Loadout', d: 'Only 4 random towers allowed.' }];
const dayNum = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
const dayStr = () => String(dayNum());
function dailyInfo() {
  const sd = dayNum(), w = sd % 3, i = 1 + ((sd >> 2) % 9), tw = TWISTS[(sd >> 4) % TWISTS.length], tier = totalCleared() >= 10 ? 1 : 0;
  return { sd, w, i, tw, tier };
}
function applyTwist(lv, tw, sd) {
  lv.daily = { tw: tw.id, date: dayStr() };
  if (tw.id === 'air') lv.airOnly = true;
  if (tw.id === 'speed') lv.spMult *= 1.3;
  if (tw.id === 'frugal') lv.gold = Math.round(lv.gold * .7);
  if (tw.id === 'swarm') { lv.swarm = true; lv.hp *= .5; }
  if (tw.id === 'tight') { const rng = mulberry(sd), u = KINDS.filter(k => !TOWERS[k].locked || prog.tw[k]).slice(); const pick = []; while (pick.length < 4 && u.length) pick.push(u.splice(Math.floor(rng() * u.length), 1)[0]); lv.only = pick; }
  lv.name = 'Daily: ' + tw.n;
}
function showDaily() {
  const d = dailyInfo(), done = prog.daily.last === dayStr();
  $('dlTitle').textContent = 'Daily challenge';
  $('dlBody').innerHTML = '<p><b>' + d.tw.n + '</b><br>' + d.tw.d + '</p><p>' + WORLDS[d.w].name + ' · level ' + (d.i + 1) + ' · ' + TIERS[d.tier].n + '</p><p>Streak: <b>' + (prog.daily.streak || 0) + '</b> day' + ((prog.daily.streak || 0) === 1 ? '' : 's') + '<br>' + (done ? 'Today\'s reward: claimed. You can still play for fun.' : 'Reward: ' + (5 + Math.min(5, prog.daily.streak || 0)) + ' Research Points') + '</p>';
  hideAll(); show('ovDaily');
}
$('lvDaily').onclick = () => { if (totalCleared() < 1 && !OPEN_ALL) { $('mapFoot').textContent = 'Beat the exam first to unlock the daily challenge.'; return; } showDaily(); };
$('dlGo').onclick = () => { const d = dailyInfo(); startLevel(d.w, d.i, d.tier, false, d); };
$('dlBack').onclick = showLevels;


/* ---------- backup / restore code (so progress survives a cleared browser or a new phone) ---------- */
const BK_KEYS = ['orbitbastion_stats_v1', 'orbitbastion_progress_v1', 'orbitbastion_auto', 'orbitbastion_tips', 'orbitbastion_sfx', 'orbitbastion_music'];
const bkSum = str => { let a = 1, b = 0; for (let i = 0; i < str.length; i++) { a = (a + str.charCodeAt(i)) % 65521; b = (b + a) % 65521; } return ((b << 16) | a) >>> 0; };
function makeBackup() {
  save(); const o = { v: 1, t: Date.now(), d: {} };
  BK_KEYS.forEach(k => { try { const v = localStorage.getItem(k); if (v !== null) o.d[k] = v; } catch (e) {} });
  const json = JSON.stringify(o), b64 = btoa(unescape(encodeURIComponent(json)));
  return 'OB1-' + bkSum(json).toString(16) + '-' + b64;
}
function readBackup(text) {
  const t = String(text || '').replace(/\s+/g, ''), m = /^OB1-([0-9a-f]+)-(.+)$/.exec(t);
  if (!m) throw new Error('That does not look like a backup code.');
  let json; try { json = decodeURIComponent(escape(atob(m[2]))); } catch (e) { throw new Error('The code is damaged or cut off. Copy the whole code and try again.'); }
  if (bkSum(json).toString(16) !== m[1]) throw new Error('The code does not match (part of it is missing or changed).');
  const o = JSON.parse(json); if (!o || o.v !== 1 || !o.d || !o.d.orbitbastion_progress_v1) throw new Error('This backup has no game progress in it.');
  return o;
}
let bkPending = null;
function showBackup() {
  $('bkText').value = ''; $('bkMsg').textContent = prog.lastBackup ? 'Last backup made ' + new Date(prog.lastBackup).toLocaleString() + '.' : 'You have not made a backup yet.'; bkPending = null; $('bkRestore').textContent = 'Restore from the code in the box';
  hideAll(); show('ovBackup');
}
$('bkMake').onclick = async () => {
  const c = makeBackup(); $('bkText').value = c; prog.lastBackup = Date.now(); save(); crumb('backup made');
  try { await navigator.clipboard.writeText(c); $('bkMsg').textContent = 'Backup code copied. Paste it somewhere safe (Notes, email to yourself).'; } catch (e) { $('bkText').select(); $('bkMsg').textContent = 'Select the code in the box and copy it. Keep it somewhere safe.'; }
};
$('bkRestore').onclick = () => {
  try {
    const o = readBackup($('bkText').value);
    if (!bkPending) { const p = JSON.parse(o.d.orbitbastion_progress_v1), n = Object.keys(p.sc || {}).length; bkPending = o; $('bkMsg').textContent = 'Found a backup from ' + new Date(o.t).toLocaleString() + ' with ' + n + ' recorded level results and ' + (p.rp || 0) + ' research points. Press the button again to REPLACE the progress on this phone with it.'; $('bkRestore').textContent = 'Yes, replace my progress'; return; }
    BK_KEYS.forEach(k => { try { if (bkPending.d[k] !== undefined) localStorage.setItem(k, bkPending.d[k]); else localStorage.removeItem(k); } catch (e) {} });
    $('bkMsg').textContent = 'Restored. Reloading…'; saveRun.off = true; try { localStorage.removeItem('orbitbastion_run_v1'); } catch (e) {}   // the restored progress replaces the half-played board
    setTimeout(() => location.reload(), 600);
  } catch (e) { bkPending = null; $('bkRestore').textContent = 'Restore from the code in the box'; $('bkMsg').textContent = e.message; }
};
$('bkClose').onclick = () => { hide('ovBackup'); showLevels(); };
$('sBackup').onclick = showBackup;
$('mBackup').onclick = () => { hide('ovMenu'); showBackup(); };
if (window.KBug) {
  KBug.init({ game: 'Orbit Hold', version: '1.0', where: () => (CUR && G && G.running ? 'level ' + CUR.idx + ' wave ' + G.wave : 'menu'), state: () => ({ progress: prog, stats: stats }) });
  $('mReport').onclick = () => KBug.open();
} else $('mReport').style.display = 'none';

/* ---------- input ---------- */
cv.addEventListener('pointerdown', ev => {
  if (G.over) return;
  const r = cv.getBoundingClientRect(), dpr = cv.width / r.width;
  const x = ((ev.clientX - r.left) * dpr - OX) / SC, y = ((ev.clientY - r.top) * dpr - OY) / SC;
  if (G.armed) { G.armed = false; useStrike(x, y); abilityUI(); return; }
  if (G.moving) {
    let ph = -1, bd2 = 26; PADS().forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd2) { bd2 = d; ph = i; } });
    const mt = G.moving; G.moving = null;
    if (ph >= 0 && !G.towers.some(o => o.pad === ph) && !(CUR.vents && CUR.vents.includes(ph))) { if (moveTower(mt, ph)) { G.sel = mt; } } else flash('Move cancelled');
    coach(); renderSheet(); return;
  }
  const orr = G.ores.find(q => Math.hypot(q.x - x, q.y - 8 - y) < 20);
  if (orr) { collectOre(orr); if (!G.oreTip) { G.oreTip = true; } return; }
  const shh = PADS().some(p => Math.hypot(p[0] - x, p[1] - y) < 16) ? null : G.shards.find(q => !q.dead && !(q.delay > 0) && Math.abs(q.x - x) < 15 && y > q.y - 32 && y < q.y + 8);
  if (shh) { breakShard(shh); return; }
  let hit = -1, bd = 26;
  PADS().forEach((p, i) => { const d = Math.hypot(p[0]-x, p[1]-y); if (d < bd) { bd = d; hit = i; } });
  if (hit < 0) { closeSheet(); return; }
  if (CUR.vents && CUR.vents.includes(hit)) { closeSheet(); flash('Lava vent: nothing can be built here'); return; }
  const t = G.towers.find(tt => tt.pad === hit);
  if (t) { G.build = null; G.sel = t; } else { G.sel = null; G.build = hit; }
  renderSheet();
});
$('go').onclick = sendWave;
$('aStrike').onclick = () => { if (G.over || G.strike > 0) return; G.armed = !G.armed; abilityUI(); };
$('aFreeze').onclick = () => { if (!G.over) { useFreeze(); abilityUI(); } };
$('aRepair').onclick = () => { useRepair(); abilityUI(); };
$('aOver').onclick = () => { useOver(); abilityUI(); };
$('bSpeed').onclick = () => { G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 3 : 1; $('bSpeed').textContent = G.speed + '×'; stats.speedTaps++; save(); };
$('bAuto').onclick = () => { autoWave = !autoWave; try { localStorage.setItem('orbitbastion_auto', autoWave ? '1' : '0'); } catch (e) {} autoUI(); if (autoWave && !G.running && G.wave > 0 && G.wave < maxWave()) G.autoT = 4; hud(); };
function autoUI() { $('bAuto').innerHTML = 'Auto<br>' + (autoWave ? 'on' : 'off'); $('bAuto').classList.toggle('on', autoWave); }
$('bMenu').onclick = () => { $('tipState').textContent = tips ? 'on' : 'off'; menuStore(); show('ovMenu'); };
$('mResume').onclick = () => hide('ovMenu');
$('mRestart').onclick = () => { stats.restarts = (stats.restarts || 0) + 1; if (!G.over && G.clock < 60) stats.earlyRestarts = (stats.earlyRestarts || 0) + 1; save(); startLevel(LV, IDX, TIER, false, CUR.daily ? { tw: TWISTS.find(x => x.id === CUR.daily.tw), sd: dayNum() } : null); };
$('mLevels').onclick = showLevels;
$('mWorld').onclick = () => showWorld(LV);
function fxUI() { $('mFx').textContent = 'Effects: ' + (LOWFX ? 'Low (faster)' : 'High'); }
function setFx(low) { LOWFX = !!low; prog.lowfx = LOWFX; save(); fxUI(); resize(); crumb('effects ' + (LOWFX ? 'low' : 'high')); }
$('mFx').onclick = () => setFx(!LOWFX);
$('bMenu').addEventListener('click', fxUI);
$('perfOn').onclick = () => { setFx(true); $('perfBar').style.display = 'none'; };
$('perfNo').onclick = () => { $('perfBar').style.display = 'none'; };
$('sDebug').onclick = async () => { const t = debugReport(); try { await navigator.clipboard.writeText(t); $('sDebug').textContent = 'Copied ✓'; } catch (e) { prompt('Copy this:', t); } };
$('sClearLog').onclick = () => { LOG.errs = []; LOG.crumbs = []; logSave(); $('bMenu').classList.remove('err'); $('dbgLine').textContent = 'Problem log cleared.'; };
function sndUI() { $('mSound').textContent = 'Sound effects: ' + (SFX.on ? 'on' : 'off'); $('mMusic').textContent = 'Music: ' + (SFX.music ? 'on' : 'off'); }
$('mSound').onclick = () => { SFX.setOn(!SFX.on); sndUI(); SFX.play('click'); };
$('mMusic').onclick = () => { SFX.setMusic(!SFX.music); sndUI(); };
$('bMenu').addEventListener('click', sndUI);
$('mTips').onclick = () => { tips = !tips; try { localStorage.setItem('orbitbastion_tips', tips ? '1' : '0'); } catch (e) {} $('tipState').textContent = tips ? 'on' : 'off'; coach(); };
$('mUnlock').onclick = () => { if (STORE_LIVE) { storeBuy('remove_ads').then(() => menuStore()).catch(() => {}); return; } stats.unlockTaps++; save(); alert('Thanks! More sectors are not for sale yet. Your tap was counted so we know if people want them.'); };
$('mStats').onclick = () => { hide('ovMenu'); showStats(); };
$('lvStats').onclick = () => { showStats(); };
$('sClose').onclick = () => { hide('ovStats'); };
$('eAgain').onclick = () => startLevel(LV, IDX, TIER, false, CUR.daily ? { tw: TWISTS.find(x => x.id === CUR.daily.tw), sd: dayNum() } : null);
$('eNext').onclick = () => startLevel(LV, IDX + 1, TIER);
$('eWorld').onclick = () => showWorld(LV);
document.querySelectorAll('[data-fun]').forEach(b => b.onclick = () => {
  if (b.dataset.fun === '1') stats.funYes++; else stats.funNo++; prog.funLast = Date.now(); save();
  b.parentElement.querySelectorAll('button').forEach(x => x.style.opacity = x === b ? 1 : .35);
  if (b.closest('#ovFun')) setTimeout(() => hide('ovFun'), 350);
});
function statsText() {
  const days = Object.keys(stats.days).length;
  return ['Orbit Hold test stats', 'Days played: ' + days, 'Runs started: ' + stats.runs, 'Wins: ' + stats.wins + '  Losses: ' + stats.losses, 'Waves cleared: ' + stats.wavesCleared, 'Best wave: ' + stats.bestWave, 'Minutes played: ' + Math.round(stats.secs / 60), 'Fun yes/no: ' + stats.funYes + '/' + stats.funNo, 'Unlock taps: ' + stats.unlockTaps, 'Upgrades: ' + stats.upgrades + '  Merges: ' + stats.merges + '  Abilities: ' + stats.abilities, 'Speed taps: ' + stats.speedTaps, 'Auto wave on: ' + autoWave, 'Expansion unlock taps: ' + (stats.buyTaps || 0) + '  Bundle taps: ' + (stats.bundleTaps || 0) + '  Owned: ' + Object.keys(prog.owned || {}).join(','), 'Effects: ' + (LOWFX ? 'low' : 'high') + '  Problems logged: ' + LOG.errs.length + '  FPS: ' + fpsText(), 'Towers moved: ' + (stats.moves || 0) + '  Move fees paid: ' + (stats.moveFees || 0) + '  Restarts from pause menu: ' + (stats.restarts || 0) + '  (within first minute: ' + (stats.earlyRestarts || 0) + ')', 'Towers sold: ' + (stats.sells || 0) + '  Sold within 30 s of building: ' + (stats.regretSells || 0) + '  Lost a level after such a sell: ' + (stats.regretLosses || 0), 'More-worlds taps: ' + (stats.soonTaps || 0), 'Callsign set: ' + !!prog.call, 'Stars per sector: ' + prog.stars.join('/'), 'Towers built: ' + JSON.stringify(stats.builds)].join('\n');
}
function showStats() {
  $('dbgLine').textContent = LOG.errs.length ? LOG.errs.length + ' problem' + (LOG.errs.length === 1 ? '' : 's') + ' recorded. Tap Copy debug report and send it to me.' : 'No problems recorded.'; $('sDebug').textContent = 'Copy debug report';
  const days = Object.keys(stats.days).length;
  $('tiles').innerHTML = [['Days played', days], ['Runs', stats.runs], ['Wins', stats.wins], ['Waves cleared', stats.wavesCleared], ['Best wave', stats.bestWave], ['Minutes', Math.round(stats.secs/60)]].map(([a, b]) => '<div class="tile"><b>' + b + '</b><span>' + a + '</span></div>').join('');
  show('ovStats');
}
$('sCopy').onclick = async () => { try { await navigator.clipboard.writeText(statsText()); $('sCopy').textContent = 'Copied ✓'; } catch (e) { prompt('Copy this:', statsText()); } };

/* ---------- loop ---------- */
let last = 0;
function loop(ts) {
  const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
  const paused = [...document.querySelectorAll('.ov')].some(o => o.style.display === 'flex');
  perfTick(dt, !paused && !G.over && G.running);
  if (!paused && !G.over) { const sf = G.slowmo > 0 ? .35 : 1; G.slowmo = Math.max(0, G.slowmo - dt); for (let i = 0; i < G.speed; i++) { try { step(dt * sf); } catch (e) { logErr('step: ' + e.message, 'step'); } } stats.secs += dt; if (Math.random() < .01) save(); abilityUI(); ui2(); }
  else if (G.over) { G.clock += dt; for (let i = G.parts.length - 1; i >= 0; i--) { const q = G.parts[i]; q.life -= dt; if (q.life <= 0) G.parts.splice(i, 1); else { q.x += q.vx * dt; q.y += q.vy * dt; } } for (const f of G.fx) f.t += dt; }
  requestAnimationFrame(loop);
  try { draw(ts); } catch (e) { window.__drawErr = e; logErr('draw: ' + e.message, 'draw'); try { ctx.restore(); } catch (e2) {} }
}
window.__td = { buildLevel, get CUR() { return CUR; }, LPW, TIERS, prog, avail, endGame, step, get G() { return G; }, startLevel, sendWave, buildTower, upgradeTower, mergeTowers, mergePartners, useFreeze, useStrike, LEVELS, TOWERS, ENEMY, KINDS, PADS, canHit, get WAVES() { return WAVES; }, prog };
grantTowers(); autoUI(); resize(); startLevel(0, 0, 0, true); if (!prog.call) { hideAll(); show('ovCall'); } else showLevels(); requestAnimationFrame(loop); setTimeout(resize, 200);
// ?demo=3 (ice) or ?demo=4 (fire): the game plays itself so you can watch (add &unlock=1 so every tower is available)
{ const dm = /[?&]demo=(\d)/.exec(QS); if (dm) {
  const w = +dm[1], pref = w === 8 ? ['siphon', 'beam', 'prism', 'rail', 'pulse', 'gravity'] : w === 7 ? ['prism', 'beam', 'gravity', 'rail', 'pulse', 'missile'] : w === 6 ? ['wind', 'tesla', 'rail', 'gatling', 'stun', 'pulse'] : w === 5 ? ['stun', 'tesla', 'flak', 'rail', 'pulse', 'missile'] : w === 4 ? ['fire', 'rail', 'flak', 'cryo', 'missile', 'pulse'] : ['pulse', 'cryo', 'rail', 'flak', 'missile', 'tesla'];
  const lvl = +((/[?&]lvl=(\d+)/.exec(QS) || [0, 2])[1]);
  hideAll(); startLevel(w, lvl, 0, true); G.speed = 2; $('bSpeed').textContent = '2×'; let ki = 0;
  setInterval(() => { try {
    if (G.over) { setTimeout(() => { hideAll(); startLevel(w, lvl, 0, true); G.speed = 2; ki = 0; }, 3000); return; }
    const vt = CUR.vents || [], P = PADS(), S = []; CUR.paths.forEach(pp => pp.forEach(q => S.push(q)));
    const cov = i => S.filter(q => Math.hypot(q[0] - P[i][0], q[1] - P[i][1]) <= 80).length;
    const free = P.map((p, i) => i).filter(i => !vt.includes(i) && !G.towers.some(t => t.pad === i) && !vt.some(v => Math.hypot(P[v][0] - P[i][0], P[v][1] - P[i][1]) <= 80)).sort((a, b) => cov(b) - cov(a));
    const av = avail(), k = pref.filter(x => av.includes(x))[ki % pref.filter(x => av.includes(x)).length];
    if (free.length && G.towers.length < 8 + (G.wave >> 1) && G.gold >= TOWERS[k].cost && buildTower(free[0], k)) { ki++; return; }
    for (const t of G.towers.slice().sort((a, b) => a.lvl - b.lvl)) if (t.lvl < 3 && upgradeTower(t)) return;
    for (const t of G.towers) if (t.frz > 0 && G.gold >= 20) { G.gold -= 20; t.frz = 0; SFX.play('build'); hud(); return; }
    const sh = G.shards.find(s => !s.dead && s.blk && G.clock - s.blk < 1.2); if (sh) { breakShard(sh); return; }
    if (G.ores.length) { collectOre(G.ores[0]); return; }
    if (!G.running && G.wave < maxWave()) sendWave();
  } catch (e) {} }, 350);
} }

// the galaxy behind the map screens turns slowly: the whole painted nebula is rotated rigidly around its core (no shear, no ghosting), fading into dark space at the picture's edge
{
  const cvm = document.createElement('canvas'); cvm.id = 'mapfx'; document.body.insertBefore(cvm, document.body.firstChild);
  let gl = null, uT = null, uA = null, ready = false, mapDrawn = false;
  try { gl = cvm.getContext('webgl', { antialias: false, preserveDrawingBuffer: true }); } catch (e) {}
  const img = new Image(); img.src = 'art/bg_map.webp?v=' + ART_V;
  const sh = (t, src) => { const o = gl.createShader(t); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  img.onload = () => {
    if (!gl) { const c2 = cvm.getContext('2d'); cvm.width = 540; cvm.height = 960; c2.drawImage(img, 0, 0, 540, 960); ready = true; return; }
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; varying vec2 uv; void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float; varying vec2 uv; uniform sampler2D uB; uniform float uT, uA;\n' +
      'void main(){ vec2 c = vec2(.47, .52), q = vec2(uv.x, 1. - uv.y); if (uA > .684) q.y = .5 + (q.y - .5) * (.684 / uA); else q.x = .5 + (q.x - .5) * (uA / .684);\n' +
      ' vec2 d = (q - c) * vec2(.684, 1.); float a = uT * .05, s = sin(a), k = cos(a); d = vec2(k * d.x - s * d.y, s * d.x + k * d.y); vec2 p = c + d / vec2(.684, 1.) / 1.66;\n' +
      ' float e = min(min(p.x, 1. - p.x) * 6., min(p.y, 1. - p.y) * 6.); float m = clamp(e, 0., 1.);\n' +
      ' vec3 col = mix(vec3(.02, .03, .08), texture2D(uB, clamp(p, .002, .998)).rgb, m); float r = length(d); col += vec3(.5, .4, .8) * exp(-r * 7.) * (.05 + .035 * sin(uT * .8));\n' +
      ' gl_FragColor = vec4(col, 1.); }'));
    gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.uniform1i(gl.getUniformLocation(pr, 'uB'), 0); uT = gl.getUniformLocation(pr, 'uT'); uA = gl.getUniformLocation(pr, 'uA'); ready = true;
  };
  const MAPS = ['ovLevels', 'ovWorld', 'ovHub'];
  function mapfxLoop(ts) {
    requestAnimationFrame(mapfxLoop);
    if (LOWFX && mapDrawn) { const o2 = MAPS.some(id => { const e = document.getElementById(id); return e && e.style.display === 'flex'; }); cvm.style.display = o2 ? 'block' : 'none'; return; }
    const on = MAPS.some(id => { const e = document.getElementById(id); return e && e.style.display === 'flex'; });
    cvm.style.display = on ? 'block' : 'none'; if (!on || !ready || !gl) return;
    const w = Math.min(540, Math.round(innerWidth * Math.min(devicePixelRatio || 1, 1.5) / 1.4)), hh = Math.min(960, Math.round(innerHeight * Math.min(devicePixelRatio || 1, 1.5) / 1.4));
    if (cvm.width !== w || cvm.height !== hh) { cvm.width = w; cvm.height = hh; gl.viewport(0, 0, w, hh); }
    gl.uniform1f(uT, ts / 1000); gl.uniform1f(uA, w / hh); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); mapDrawn = true;
  }
  requestAnimationFrame(mapfxLoop);
}

// every emoji in the interface is swapped for an AI-made icon picture (the emoji stays as the alt text)
{
  const MAP = { '⚡': 'energy', '❤': 'heart', '★': 'star', '☆': 'staroff', '🔒': 'lock', '🔓': 'unlock', '✈': 'air', '⛰': 'ground', '❄': 'ice', '🔥': 'fire', '🌪': 'wind', '🌋': 'vent', '⛈': 'storm', '⚠': 'warn', '🏅': 'medal', '✓': 'check', '🌀': 'void', '☀': 'light', '🛠': 'repair', '🔧': 'repair', '☄': 'strike', '👍': 'up', '👎': 'down', '🔵': 't_pulse', '➖': 't_rail', '🚀': 't_missile', '🔆': 't_beam', '🔫': 't_gatling', '📡': 't_stun', ':arc:': 'arc', ':boost:': 'boost', ':flak:': 't_flak', ':prism:': 'prism', ':siphon:': 'siphon', ':harvest:': 'harvest' };
  const keys = Object.keys(MAP).sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const RE = new RegExp('(' + keys.join('|') + ')️?', 'g'), TEST = new RegExp('(' + keys.join('|') + ')');
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|NOSCRIPT)$/;
  function swap(root) {
    const list = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    for (let n = w.nextNode(); n; n = w.nextNode()) if (n.parentNode && !SKIP.test(n.parentNode.nodeName) && TEST.test(n.nodeValue)) list.push(n);
    list.forEach(n => {
      const txt = n.nodeValue, fr = document.createDocumentFragment(); let last = 0, m; RE.lastIndex = 0;
      while ((m = RE.exec(txt))) { if (m.index > last) fr.appendChild(document.createTextNode(txt.slice(last, m.index))); const im = document.createElement('img'); im.className = 'ic ic-' + MAP[m[1]]; im.alt = m[1]; im.src = 'art/ic_' + MAP[m[1]] + '.webp?v=' + ART_V; fr.appendChild(im); last = m.index + m[0].length; }
      if (last < txt.length) fr.appendChild(document.createTextNode(txt.slice(last)));
      n.parentNode.replaceChild(fr, n);
    });
  }
  let busy = false;
  const mo = new MutationObserver(ms => {
    if (busy) return; busy = true;
    try { for (const m of ms) { if (m.type === 'characterData') { if (m.target.parentNode) swap(m.target.parentNode); } else m.addedNodes.forEach(nd => { if (nd.nodeType === 3) { if (nd.parentNode) swap(nd.parentNode); } else if (nd.nodeType === 1 && nd.nodeName !== 'IMG') swap(nd); }); } } catch (e) {}
    mo.takeRecords(); busy = false;
  });
  swap(document.body); mo.observe(document.body, { childList: true, subtree: true, characterData: true });
}
// ghost-tap guard: a tap that STARTED on the map (and opened a panel under the finger) must never click a panel button when the finger lifts, however long the press was
{
  const sh = document.getElementById('sheet');
  if (sh) {
    sh.addEventListener('pointerdown', () => { G.shDown = performance.now(); }, true);
    sh.addEventListener('click', e => { if ((G.shDown || 0) < (G.shAt || 0)) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
}

// ---- store layer: menu, ads, accessibility ----
const adsOn = () => STORE_LIVE && !!window.ABAds && window.ABAds.ready() && !prog.noads;
function menuStore() {
  if (!STORE_LIVE) return;
  const b = $('mUnlock'); b.style.display = (!SHOP_OFF && window.ABAds && window.ABAds.ready() && !prog.noads) ? 'block' : 'none'; b.textContent = 'Remove ads · ' + px('remove_ads', '$3.99');
  $('mStats').style.display = 'none';
}
$('eAd').onclick = () => {
  if (!adsOn() || $('eAd').disabled) return; $('eAd').disabled = true; const k = $('eAd').dataset.k;
  window.ABAds.showRewarded().then(ok => {
    if (!ok) { $('eAd').disabled = false; flash('No ad is available right now'); return; }
    $('eAd').style.display = 'none';
    if (k === 'rp') { prog.rp += 5; save(); flash('+5 research points'); } else { ADBONUS = 60; $('eAgain').click(); setTimeout(() => { ADBONUS = 0; }, 80); }
  }).catch(() => { $('eAd').disabled = false; });
};
if (SHOP_OFF) { $('bkPurch').style.display = 'none'; $('mUnlock').style.display = 'none'; }
if (STORE_LIVE) { $('mTitleNote') && ($('mTitleNote').textContent = 'All art was made with AI tools.'); storeSync(); if (window.ABAds) window.ABAds.init(); }
// accessibility: text size and colour-blind-friendly health bars
function a11yApply() { document.body.classList.toggle('bigtext', !!prog.big); document.body.classList.toggle('cbmode', !!prog.cb); $('mText').textContent = 'Text size: ' + (prog.big ? 'Large' : 'Normal'); $('mCb').textContent = 'Colour-blind colours: ' + (prog.cb ? 'on' : 'off'); }
$('mText').onclick = () => { prog.big = !prog.big; save(); a11yApply(); };
$('mCb').onclick = () => { prog.cb = !prog.cb; save(); a11yApply(); };
a11yApply();

// privacy and support links (store requirement): inside the menu
$('mCredits').onclick = () => { window.KCredits.open('orbit'); };
$('mPriv').onclick = () => { window.open('https://games.kelbrasolutions.net/orbithold/privacy.html', '_blank'); };
$('mHelp').onclick = () => { window.open('https://games.kelbrasolutions.net/orbithold/support.html', '_blank'); };

/* ---------- auto save: the board you are in the middle of comes back after closing the app ---------- */
const RUNKEY = 'orbitbastion_run_v1', RUN_SKIP = ['fx', 'parts', 'shots', 'nums', 'decals', 'waves', 'sel', 'build', 'moving', 'shDown', 'shAt'];
function saveRun() {
  if (saveRun.off) return;
  try {
    if (G.over || (!G.wave && !G.towers.length)) { localStorage.removeItem(RUNKEY); return; }
    const g = {}; Object.keys(G).forEach(k => { if (!RUN_SKIP.includes(k)) g[k] = G[k]; });
    localStorage.setItem(RUNKEY, JSON.stringify({ v: 1, lv: LV, idx: IDX, tier: TIER, daily: CUR.daily || null, g }, (k, v) => k === 'tgt' ? null : v instanceof Set ? { pads: [...v].map(t => t.pad) } : v));
  } catch (e) {}
}
function resumeRun(r) {
  if (!r || r.v !== 1) return false;
  try {
    startLevel(r.lv, r.idx, r.tier, true, r.daily ? { tw: TWISTS.find(x => x.id === r.daily.tw), sd: +r.daily.date } : null);
    if (r.daily) CUR.daily.date = r.daily.date;
    Object.assign(G, r.g);
    if (G.fr && G.fr.hit) { const pads = G.fr.hit.pads || []; G.fr.hit = new Set(G.towers.filter(t => pads.includes(t.pad))); }
    G.ores.forEach(o => { if (o.zone) o.zone = G.hz.find(z => z.x === o.zone.x && z.y === o.zone.y) || o.zone; });
    $('bSpeed').textContent = G.speed + '×'; hud(); coach(); abilityUI();
    menuStore(); show('ovMenu'); flash('Saved game loaded');
    return true;
  } catch (e) { logErr('resume: ' + e.message, 'resume'); try { localStorage.removeItem(RUNKEY); } catch (e2) {} return false; }
}
{ let r = null; try { r = JSON.parse(localStorage.getItem(RUNKEY)); } catch (e) {}
  if (r && prog.call && !/[?&](demo|lvl)=/.test(QS)) { hideAll(); if (!resumeRun(r)) { startLevel(0, 0, 0, true); showLevels(); } } }
setInterval(saveRun, 1000);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveRun(); });
window.addEventListener('pagehide', saveRun);
