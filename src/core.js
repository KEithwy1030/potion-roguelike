/* Potion Panic core logic — pure, no DOM. Shared by index.html and sim.js. */
'use strict';
const PP = (() => {
// ---------- RNG (mulberry32, state in run) ----------
function rngNext(run){ run.rngS|=0; run.rngS=run.rngS+0x6D2B79F5|0; let t=Math.imul(run.rngS^run.rngS>>>15,1|run.rngS); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }
function shuffle(run,a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(rngNext(run)*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
function pick(run,a){ return a[Math.floor(rngNext(run)*a.length)]; }

// ---------- Static data ----------
const SUITS = [
  {id:'fire', icon:'🔥', color:'#ff7a45', zh:'火', en:'Fire'},
  {id:'water',icon:'💧', color:'#4db8ff', zh:'水', en:'Water'},
  {id:'herb', icon:'🌿', color:'#5fd35f', zh:'草', en:'Herb'},
  {id:'star', icon:'⭐', color:'#ffd94d', zh:'星', en:'Star'},
  {id:'bone', icon:'🦴', color:'#e8e0d0', zh:'骨', en:'Bone'},
];
const suitById = id => SUITS.find(s=>s.id===id);
const RANK_LABEL = r => r===1?'A':r===11?'J':r===12?'Q':r===13?'K':String(r);

// 9 recipes: base chips x mult
const RECIPES = [
  {id:'solo',  icon:'🧪', chips:5,   mult:1, zh:'单味',     en:'Solo Brew'},
  {id:'pair',  icon:'👯', chips:10,  mult:2, zh:'双生',     en:'Twin Pair'},
  {id:'twopair',icon:'🎭',chips:20,  mult:2, zh:'双对',     en:'Double Pair'},
  {id:'trio',  icon:'🔺', chips:30,  mult:3, zh:'三连味',   en:'Triple'},
  {id:'straight',icon:'🌊',chips:30, mult:4, zh:'顺流',     en:'Flow Straight'},
  {id:'flush', icon:'🌈', chips:35,  mult:4, zh:'同源',     en:'Pure Source'},
  {id:'full',  icon:'🍲', chips:40,  mult:4, zh:'满釜',     en:'Full Cauldron'},
  {id:'four',  icon:'💥', chips:60,  mult:7, zh:'四重奏',   en:'Quad Burst'},
  {id:'sf',    icon:'👑', chips:100, mult:8, zh:'秘传同源顺',en:'Secret Flow'},
];
const recipeById = id => RECIPES.find(r=>r.id===id);

// 30 relics. rarity: c=common r=rare e=epic. price by rarity.
const RELICS = [
  {id:'ember',   icon:'🔥', rar:'c', zh:'火心',     en:'Ember Heart',   dzh:'每张计分火牌 +4 倍率', den:'Each scored Fire +4 Mult'},
  {id:'tide',    icon:'🫧', rar:'c', zh:'潮珠',     en:'Tide Pearl',    dzh:'每张计分水牌 +25 基础分', den:'Each scored Water +25 Chips'},
  {id:'herbcrown',icon:'👑',rar:'r', zh:'草冠',     en:'Herb Crown',    dzh:'计分草牌触发两次', den:'Scored Herb cards trigger twice'},
  {id:'starchart',icon:'🗺️',rar:'c', zh:'星图',     en:'Star Chart',    dzh:'每张计分星牌 +2 倍率 +10 分', den:'Each scored Star +2 Mult, +10 Chips'},
  {id:'bonedice',icon:'🎲', rar:'c', zh:'骨骰',     en:'Bone Dice',     dzh:'每张计分骨牌 1/2 概率 +6 倍率', den:'Each scored Bone: 1/2 chance +6 Mult'},
  {id:'recycler',icon:'♻️', rar:'r', zh:'回收炉',   en:'Recycler',      dzh:'本局每弃 1 张牌，永久 +1 倍率（上限+20）', den:'+1 Mult per card discarded this run (max +20)'},
  {id:'smallpot',icon:'🫖', rar:'r', zh:'小釜',     en:'Small Pot',     dzh:'出牌 ≤3 张时倍率 ×2', den:'Hands of 3 or fewer cards: Mult ×2'},
  {id:'bigpot',  icon:'🍲', rar:'c', zh:'大釜',     en:'Big Pot',       dzh:'出满 5 张 +50 基础分', den:'Playing 5 cards: +50 Chips'},
  {id:'twin',    icon:'👯', rar:'c', zh:'双生符',   en:'Twin Charm',    dzh:'双生/双对 +6 倍率', den:'Twin Pair / Double Pair +6 Mult'},
  {id:'precision',icon:'🎯',rar:'c', zh:'精准天平', en:'Precision Scale',dzh:'恰好 3 张计分 +6 倍率', den:'Exactly 3 scoring cards: +6 Mult'},
  {id:'prism',   icon:'🔷', rar:'r', zh:'棱镜',     en:'Prism',         dzh:'同源/秘传同源顺倍率 ×2', den:'Pure Source / Secret Flow: Mult ×2'},
  {id:'ruler',   icon:'📏', rar:'r', zh:'顺流尺',   en:'Flow Ruler',    dzh:'顺子可跨 K-A 环绕；顺流 +6 倍率', den:'Straights wrap around K-A; Flow +6 Mult'},
  {id:'fullpot', icon:'🏺', rar:'r', zh:'满釜盖',   en:'Cauldron Lid',  dzh:'满釜倍率 ×3', den:'Full Cauldron: Mult ×3'},
  {id:'oddidol', icon:'🌙', rar:'c', zh:'奇数像',   en:'Odd Idol',      dzh:'每张计分奇数牌 +18 基础分', den:'Each scored odd rank +18 Chips'},
  {id:'evenidol',icon:'☀️', rar:'c', zh:'偶数像',   en:'Even Idol',     dzh:'每张计分偶数牌 +2 倍率', den:'Each scored even rank +2 Mult'},
  {id:'royal',   icon:'♛',  rar:'r', zh:'王印',     en:'Royal Seal',    dzh:'每张计分 J/Q/K +4 倍率', den:'Each scored J/Q/K +4 Mult'},
  {id:'sprout',  icon:'🌱', rar:'r', zh:'幼苗',     en:'Sprout',        dzh:'计分点数 ≤4 的牌触发两次', den:'Scored cards rank 4 or less trigger twice'},
  {id:'purse',   icon:'👛', rar:'c', zh:'钱袋',     en:'Coin Purse',    dzh:'每轮结束：每持有 5 金币 +1 金币（上限5）', den:'Round end: +$1 per $5 held (max $5)'},
  {id:'satchel', icon:'🎒', rar:'r', zh:'大背包',   en:'Big Satchel',   dzh:'手牌上限 +1', den:'+1 hand size'},
  {id:'extrahand',icon:'✋',rar:'e', zh:'备用手',   en:'Extra Hand',    dzh:'每轮出牌次数 +1', den:'+1 play per round'},
  {id:'secondwind',icon:'🍃',rar:'c',zh:'回气叶',   en:'Second Wind',   dzh:'每轮弃牌次数 +2', den:'+2 discards per round'},
  {id:'alchemist',icon:'⚗️',rar:'r', zh:'炼金手',   en:'Alchemist',     dzh:'每轮第一手倍率 ×2', den:'First hand each round: Mult ×2'},
  {id:'lastdrop',icon:'💧', rar:'r', zh:'最后一滴', en:'Last Drop',     dzh:'每轮最后一手倍率 ×3', den:'Last play each round: Mult ×3'},
  {id:'momentum',icon:'📈', rar:'r', zh:'势头',     en:'Momentum',      dzh:'本轮每手比上一手高，+3 倍率叠加', den:'Each hand beating the last: +3 Mult, stacking'},
  {id:'clover',  icon:'🍀', rar:'e', zh:'四叶草',   en:'Lucky Clover',  dzh:'每手 1/4 概率倍率 ×3', den:'Each hand: 1/4 chance Mult ×3'},
  {id:'mirror',  icon:'🪞', rar:'r', zh:'镜像',     en:'Mirror',        dzh:'计分牌中点数最高的一张触发两次', den:'Highest scored card triggers twice'},
  {id:'oracle',  icon:'🔮', rar:'r', zh:'先知球',   en:'Oracle Orb',    dzh:'商店多 1 个选项', den:'Shop offers +1 choice'},
  {id:'ancientjar',icon:'🏛️',rar:'e',zh:'古瓮',     en:'Ancient Jar',   dzh:'每件遗物 +2 倍率', den:'+2 Mult per relic owned'},
  {id:'volcano', icon:'🌋', rar:'r', zh:'火山',     en:'Volcano',       dzh:'计分牌全部同花色 +8 倍率', den:'All scored cards same suit: +8 Mult'},
  {id:'recipebook',icon:'📚',rar:'e',zh:'配方书',   en:'Recipe Book',   dzh:'每打出一种配方，该配方永久 +12 分 +1 倍率', den:'Each recipe played permanently gains +12 Chips, +1 Mult'},
  {id:'honey',   icon:'🍯', rar:'c', zh:'蜜罐',     en:'Honey Jar',     dzh:'每持有 8 金币 +1 倍率', den:'+1 Mult per $8 held'},
];
const relicById = id => RELICS.find(r=>r.id===id);
const RELIC_PRICE = {c:5, r:7, e:9};
// first-shop curated pool: guarantees a build-defining first relic (3-5x jump)
const FIRST_SHOP_POOL = ['ember','twin','recipebook','evenidol','royal','precision','volcano','starchart'];

const POTIONS = [
  {id:'concentrate',icon:'🧪',zh:'浓缩剂',en:'Concentrate',dzh:'本轮出牌次数 +1',den:'+1 play this round'},
  {id:'breeze',icon:'🌬️',zh:'清风剂',en:'Breeze',dzh:'本轮弃牌次数 +2',den:'+2 discards this round'},
  {id:'transmute',icon:'🌈',zh:'同源剂',en:'Transmute',dzh:'手牌全部变成同一种花色',den:'All hand cards become one suit'},
  {id:'draw3',icon:'🃏',zh:'补给剂',en:'Supply',dzh:'立刻抽 3 张牌',den:'Draw 3 cards now'},
  {id:'double',icon:'✨',zh:'倍增剂',en:'Doubler',dzh:'下一手倍率 ×2',den:'Next hand Mult ×2'},
  {id:'goldrush',icon:'🪙',zh:'点金剂',en:'Gold Rush',dzh:'立刻 +8 金币',den:'Gain $8 now'},
  {id:'refresh',icon:'🔄',zh:'换牌剂',en:'Refresh',dzh:'免费换掉全部手牌',den:'Replace your whole hand free'},
  {id:'polish',icon:'💎',zh:'抛光剂',en:'Polish',dzh:'随机一张手牌获得镀金（+30分）',den:'Random hand card gains Foil (+30 Chips)'},
];
const potionById = id => POTIONS.find(p=>p.id===id);

const UPGRADES = [
  {id:'foil',   icon:'✨', zh:'镀金', en:'Foil',    dzh:'一张材料牌计分时 +30 基础分', den:'A card gains +30 Chips when scored'},
  {id:'gold',   icon:'🪙', zh:'金箔', en:'Gold Leaf',dzh:'一张材料牌计分时 +3 金币', den:'A card gains $3 when scored'},
  {id:'wild',   icon:'🌈', zh:'万能', en:'Wild',    dzh:'一张材料牌视为任意花色', den:'A card counts as any suit'},
  {id:'crystal',icon:'💎', zh:'水晶', en:'Crystal', dzh:'一张材料牌计分时倍率 ×2', den:'A card doubles Mult when scored'},
];
const upgradeById = id => UPGRADES.find(u=>u.id===id);

const DECKS = [
  {id:'apprentice',icon:'🧙',zh:'学徒牌组',en:'Apprentice Deck',dzh:'标准 65 张材料牌',den:'Standard 65 cards',unlockZh:'默认解锁',unlockEn:'Unlocked'},
  {id:'blaze',icon:'🔥',zh:'烈焰牌组',en:'Blaze Deck',dzh:'火牌翻倍，没有骨牌',den:'Double Fire, no Bone',unlockZh:'到达第 5 轮解锁',unlockEn:'Reach round 5'},
  {id:'verdant',icon:'🌿',zh:'丰饶牌组',en:'Verdant Deck',dzh:'草牌翻倍，每轮弃牌 +1',den:'Double Herb, +1 discard',unlockZh:'到达第 8 轮解锁',unlockEn:'Reach round 8'},
  {id:'stardust',icon:'⭐',zh:'星尘牌组',en:'Stardust Deck',dzh:'星牌翻倍，手牌 9 张，出牌 3 次',den:'Double Star, 9-card hand, 3 plays',unlockZh:'通关任意难度解锁',unlockEn:'Win any difficulty'},
];
const DIFFS = [
  {id:'easy',  icon:'🌱', zh:'简单', en:'Easy',   mult:0.65},
  {id:'normal',icon:'🔥', zh:'普通', en:'Normal', mult:1.0},
  {id:'hard',  icon:'💀', zh:'困难', en:'Hard',   mult:1.45},
];
const BASE_TARGETS = [120, 300, 550, 900, 1450, 2200, 3400, 5200];
const CUSTOMERS = ['🧙','🧛','🧚','🐸','🦉','🐲','👵','🤖'];

// 32 achievements
const ACHIEVEMENTS = [
  ['first_brew','🧪','第一锅','First Brew','打出第一个配方','Play your first recipe'],
  ['first_pair','👯','双生','Twins','打出双生','Play a Twin Pair'],
  ['first_flush','🌈','同源','Pure Source','打出同源','Play a Pure Source'],
  ['first_straight','🌊','顺流','Flow','打出顺流','Play a Flow Straight'],
  ['first_full','🍲','满釜','Full Cauldron','打出满釜','Play a Full Cauldron'],
  ['first_four','💥','四重奏','Quad Burst','打出四重奏','Play a Quad Burst'],
  ['first_sf','👑','秘传','Secret Flow','打出秘传同源顺','Play a Secret Flow'],
  ['hand_500','🔥','小爆','Small Burst','单手 ≥500 分','Score 500+ in one hand'],
  ['hand_2000','🌋','大爆','Big Burst','单手 ≥2,000 分','Score 2,000+ in one hand'],
  ['hand_10000','☄️','爆单','Order Rush','单手 ≥10,000 分','Score 10,000+ in one hand'],
  ['hand_50000','🌌','传说一锅','Legendary Pot','单手 ≥50,000 分','Score 50,000+ in one hand'],
  ['reach_4','🛒','小有名气','Getting Known','到达第 4 轮','Reach round 4'],
  ['reach_6','🏪','门庭若市','Busy Stall','到达第 6 轮','Reach round 6'],
  ['reach_8','🎪','大单之夜','Big Order Night','到达第 8 轮','Reach round 8'],
  ['win_1','🏆','爆单王','Potion Tycoon','通关 8 轮','Clear all 8 rounds'],
  ['win_hard','💀','地狱摊主','Hell Stall','困难难度通关','Win on Hard'],
  ['win_blaze','🔥','烈焰摊主','Blaze Master','用烈焰牌组通关','Win with Blaze Deck'],
  ['win_verdant','🌿','丰饶摊主','Verdant Master','用丰饶牌组通关','Win with Verdant Deck'],
  ['win_stardust','⭐','星尘摊主','Stardust Master','用星尘牌组通关','Win with Stardust Deck'],
  ['relics_5','🎒','收藏家','Collector','一局拥有 5 件遗物','Own 5 relics in a run'],
  ['relics_8','🏛️','博物馆','Museum','一局拥有 8 件遗物','Own 8 relics in a run'],
  ['gold_30','🪙','小富翁','Rich Stall','持有 30 金币','Hold $30'],
  ['discard_50','♻️','断舍离','Let It Go','累计弃牌 50 张','Discard 50 cards total'],
  ['hands_100','🥄','熟练工','Seasoned','累计出牌 100 手','Play 100 hands total'],
  ['runs_10','🔁','老摊主','Regular','累计开局 10 局','Start 10 runs'],
  ['revive_1','💖','起死回生','Back From Bust','爆单后复活并过关','Revive after a bust and clear'],
  ['share_1','📣','广而告之','Spread the Word','分享一次战绩','Share your result once'],
  ['no_discard','🎯','一气呵成','Clean Round','一轮不弃牌过关','Clear a round with no discards'],
  ['one_hand','⚡','一锅过单','One Pot Clear','一手打满整轮目标','Clear a round in one hand'],
  ['shop_skip','🐷','省钱达人','Saver','跳过商店 5 次','Skip the shop 5 times'],
  ['potion_5','🧪','药剂师','Alchemist','累计使用 5 瓶药剂','Use 5 potions total'],
  ['upgrade_5','💎','匠人','Craftsman','累计升级材料 5 次','Upgrade cards 5 times total'],
].map(a=>({id:a[0],icon:a[1],zh:a[2],en:a[3],dzh:a[4],den:a[5]}));

// ---------- Deck building ----------
let cardSeq = 1;
function buildDeck(deckId){
  const cards = [];
  const add = (suit,rank)=>cards.push({id:cardSeq++,suit,rank,enh:null});
  for(const s of SUITS) for(let r=1;r<=13;r++) add(s.id,r);
  if(deckId==='blaze'){ const c=cards.filter(x=>x.suit!=='bone'); for(let r=1;r<=13;r++) c.push({id:cardSeq++,suit:'fire',rank:r,enh:null}); return c; }
  if(deckId==='verdant'){ for(let r=1;r<=13;r++) add('herb',r); return cards; }
  if(deckId==='stardust'){ for(let r=1;r<=13;r++) add('star',r); return cards; }
  return cards;
}

// ---------- Run state ----------
function computeMods(run){
  const has = id => run.relics.includes(id);
  return {
    handSize: 8 + (has('satchel')?1:0) + (run.deckId==='stardust'?1:0),
    plays: 4 + (has('extrahand')?1:0) - (run.deckId==='stardust'?1:0),
    discards: 3 + (has('secondwind')?2:0) + (run.deckId==='verdant'?1:0)
      + (run.diff==='easy'?1:0) - (run.diff==='hard'?1:0),
    shopChoices: 3 + (has('oracle')?1:0),
  };
}
function targetFor(run, round){
  const d = DIFFS.find(x=>x.id===run.diff);
  return Math.round(BASE_TARGETS[round-1]*d.mult/10)*10;
}
function newRun(opts){
  const run = {
    deckId: opts.deckId||'apprentice', diff: opts.diff||'normal',
    rngS: (opts.seed>>>0) || 123456789,
    round:0, gold:4, relics:[], potions:[], recipeLevels:{},
    deck:[], hand:[], discardPile:[],
    score:0, playsLeft:0, discardsLeft:0,
    discardTotal:0, roundDiscards:0, handsThisRound:0, lastHandScore:0, momentum:0,
    doubleNext:false, revived:false, shopSkips:0, bestHand:0, totalScore:0,
    tutorial: !!opts.tutorial, over:false, won:false,
    stats:{hands:0,discards:0,potionsUsed:0,upgrades:0,recipes:{},maxGold:4},
  };
  run.fullDeck = buildDeck(run.deckId);
  return run;
}
function draw(run,n){
  for(let i=0;i<n;i++){
    if(run.deck.length===0){ run.deck = shuffle(run, run.discardPile); run.discardPile=[]; }
    if(run.deck.length===0) break;
    run.hand.push(run.deck.pop());
  }
}
function startRound(run){
  run.round++;
  run.score = 0; run.roundDiscards=0; run.handsThisRound=0; run.lastHandScore=0; run.momentum=0;
  const mods = computeMods(run);
  run.playsLeft = mods.plays; run.discardsLeft = Math.max(0,mods.discards);
  run.deck = shuffle(run, run.fullDeck.slice());
  run.hand = []; run.discardPile = [];
  if(run.round===1){
    // guaranteed opening: a trio + a pair in hand, every run (first-60s promise)
    const want = [{suit:'fire',rank:7},{suit:'water',rank:7},{suit:'herb',rank:7},{suit:'star',rank:11},{suit:'bone',rank:11}];
    for(const w of want){
      const idx = run.deck.findIndex(c=>c.suit===w.suit&&c.rank===w.rank&&!c.enh);
      if(idx>=0) run.hand.push(run.deck.splice(idx,1)[0]);
    }
    draw(run, mods.handSize - run.hand.length);
    shuffle(run, run.hand);
    // keep trio findable: sort hand by rank for round 1 readability
    run.hand.sort((a,b)=>a.rank-b.rank);
  } else {
    draw(run, mods.handSize);
  }
  return run;
}

// ---------- Recipe detection ----------
function detectRecipe(sel, run){
  const n = sel.length;
  const byRank = {};
  for(const c of sel) (byRank[c.rank] = byRank[c.rank]||[]).push(c);
  const groups = Object.values(byRank).sort((a,b)=>b.length-a.length || b[0].rank-a[0].rank);
  const isFlush = n===5 && (()=>{ const suits=new Set(sel.filter(c=>c.enh!=='wild').map(c=>c.suit)); return suits.size<=1; })();
  let isStraight = false;
  if(n===5 && groups.length===5){
    const ranks = sel.map(c=>c.rank).sort((a,b)=>a-b);
    const key = ranks.join(',');
    if(ranks[4]-ranks[0]===4) isStraight = true;
    if(key==='1,10,11,12,13') isStraight = true; // A high
    if(run && run.relics.includes('ruler')){
      const set = new Set(ranks);
      for(let s=1;s<=13;s++){ let ok=true; for(let k=0;k<5;k++) if(!set.has(((s+k-1)%13)+1)) ok=false; if(ok) isStraight=true; }
    }
  }
  if(isFlush && isStraight) return {recipe:recipeById('sf'), scoring:sel.slice()};
  if(groups[0].length>=4) return {recipe:recipeById('four'), scoring:groups[0].slice()};
  if(groups[0].length===3 && groups[1] && groups[1].length===2) return {recipe:recipeById('full'), scoring:sel.slice()};
  if(isFlush) return {recipe:recipeById('flush'), scoring:sel.slice()};
  if(isStraight) return {recipe:recipeById('straight'), scoring:sel.slice()};
  if(groups[0].length===3) return {recipe:recipeById('trio'), scoring:groups[0].slice()};
  if(groups[0].length===2 && groups[1] && groups[1].length===2)
    return {recipe:recipeById('twopair'), scoring:[...groups[0],...groups[1]]};
  if(groups[0].length===2) return {recipe:recipeById('pair'), scoring:groups[0].slice()};
  const top = sel.slice().sort((a,b)=>b.rank-a.rank)[0];
  return {recipe:recipeById('solo'), scoring:[top]};
}

// ---------- Scoring ----------
/* evaluate(sel, run, useRng): pure preview when useRng=false (chance relics excluded).
   Returns {recipe, scoring, chips, mult, score, steps:[{icon,zh,en,chips,mult,x}], goldGain} */
function evaluate(sel, run, useRng){
  const {recipe, scoring} = detectRecipe(sel, run);
  const lvl = run.recipeLevels[recipe.id]||0;
  let chips = recipe.chips + lvl*12;
  let mult = recipe.mult + Math.min(6,lvl);
  let xmult = 1, goldGain = 0;
  const steps = [{icon:recipe.icon, zh:recipe.zh, en:recipe.en, chips, mult}];
  const has = id => run.relics.includes(id);
  const maxRank = Math.max(...scoring.map(c=>c.rank));
  let mirrorUsed = false;
  const trigger = (c) => {
    chips += c.rank;
    if(c.enh==='foil') chips += 30;
    if(c.enh==='gold') goldGain += 3;
    if(c.enh==='crystal') xmult *= 2;
    if(c.suit==='fire' && has('ember')) mult += 4;
    if(c.suit==='water' && has('tide')) chips += 25;
    if(c.suit==='star' && has('starchart')){ mult += 2; chips += 10; }
    if(c.suit==='bone' && has('bonedice') && useRng && rngNext(run)<0.5) mult += 6;
    if(c.rank%2===1 && has('oddidol')) chips += 18;
    if(c.rank%2===0 && has('evenidol')) mult += 2;
    if(c.rank>=11 && has('royal')) mult += 4;
  };
  for(const c of scoring){
    trigger(c);
    let retrigger = false;
    if(c.suit==='herb' && has('herbcrown')) retrigger = true;
    if(c.rank<=4 && has('sprout')) retrigger = true;
    if(has('mirror') && c.rank===maxRank && !mirrorUsed){ retrigger = true; mirrorUsed = true; }
    if(retrigger) trigger(c);
  }
  steps.push({icon:'🃏', zh:'材料', en:'Cards', chips, mult});
  const addMult = (id,amt)=>{ if(has(id)){ mult+=amt; steps.push({icon:relicById(id).icon, zh:relicById(id).zh, en:relicById(id).en, chips, mult}); } };
  const xMult = (id,f)=>{ if(has(id)){ xmult*=f; steps.push({icon:relicById(id).icon, zh:relicById(id).zh, en:relicById(id).en, chips, mult:Math.round(mult*xmult*10)/10, x:f}); } };
  if(has('bigpot') && sel.length===5){ chips+=50; steps.push({icon:'🍲',zh:'大釜',en:'Big Pot',chips,mult}); }
  if(recipe.id==='pair'||recipe.id==='twopair') addMult('twin',6);
  if(scoring.length===3) addMult('precision',6);
  if(recipe.id==='straight'||recipe.id==='sf') addMult('ruler',6);
  if(has('recycler') && run.discardTotal>0) addMult('recycler', Math.min(20, run.discardTotal));
  if(has('ancientjar')) addMult('ancientjar', run.relics.length*2);
  if(has('honey') && run.gold>=8) addMult('honey', Math.floor(run.gold/8));
  if(has('volcano')){
    const suits = new Set(scoring.filter(c=>c.enh!=='wild').map(c=>c.suit));
    if(suits.size<=1 && scoring.length>=2) addMult('volcano',8);
  }
  if(has('momentum') && run.momentum>0) addMult('momentum', run.momentum*3);
  if(sel.length<=3) xMult('smallpot',2);
  if(recipe.id==='flush'||recipe.id==='sf') xMult('prism',2);
  if(recipe.id==='full') xMult('fullpot',3);
  if(run.handsThisRound===0) xMult('alchemist',2);
  if(run.playsLeft===1) xMult('lastdrop',3);
  if(run.doubleNext){ xmult*=2; steps.push({icon:'✨',zh:'倍增剂',en:'Doubler',chips,mult:mult*xmult,x:2}); }
  if(has('clover') && useRng && rngNext(run)<0.25) xMult('clover',3);
  const finalMult = mult*xmult;
  const score = Math.floor(chips*finalMult);
  return {recipe, scoring, chips, mult:finalMult, score, steps, goldGain};
}

// ---------- Actions ----------
function playHand(run, selIds){
  const sel = run.hand.filter(c=>selIds.includes(c.id));
  if(sel.length===0 || sel.length>5 || run.playsLeft<=0) return null;
  const res = evaluate(sel, run, true);
  run.hand = run.hand.filter(c=>!selIds.includes(c.id));
  run.discardPile.push(...sel);
  run.playsLeft--;
  run.handsThisRound++;
  run.score += res.score;
  run.totalScore += res.score;
  run.bestHand = Math.max(run.bestHand, res.score);
  if(res.score > run.lastHandScore && run.handsThisRound>1) run.momentum++;
  run.lastHandScore = res.score;
  if(run.doubleNext) run.doubleNext = false;
  if(res.goldGain) run.gold += res.goldGain;
  if(run.relics.includes('recipebook')) run.recipeLevels[res.recipe.id]=(run.recipeLevels[res.recipe.id]||0)+1;
  run.stats.hands++;
  run.stats.recipes[res.recipe.id]=(run.stats.recipes[res.recipe.id]||0)+1;
  draw(run, computeMods(run).handSize - run.hand.length);
  return res;
}
function discardCards(run, selIds){
  const sel = run.hand.filter(c=>selIds.includes(c.id));
  if(sel.length===0 || sel.length>5 || run.discardsLeft<=0) return false;
  run.hand = run.hand.filter(c=>!selIds.includes(c.id));
  run.discardPile.push(...sel);
  run.discardsLeft--;
  run.discardTotal += sel.length;
  run.roundDiscards += sel.length;
  run.stats.discards += sel.length;
  draw(run, computeMods(run).handSize - run.hand.length);
  return true;
}
function roundCleared(run){ return run.score >= targetFor(run, run.round); }
function roundReward(run){
  let gold = 4 + run.playsLeft;
  if(run.relics.includes('purse')) gold += Math.min(5, Math.floor(run.gold/5));
  return gold;
}
function usePotion(run, potionId){
  const idx = run.potions.indexOf(potionId);
  if(idx<0) return false;
  run.potions.splice(idx,1);
  run.stats.potionsUsed++;
  if(potionId==='concentrate') run.playsLeft++;
  else if(potionId==='breeze') run.discardsLeft+=2;
  else if(potionId==='transmute'){
    const counts={}; for(const c of run.hand) counts[c.suit]=(counts[c.suit]||0)+1;
    const best = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0];
    for(const c of run.hand) c.suit = best;
  }
  else if(potionId==='draw3') draw(run,3);
  else if(potionId==='double') run.doubleNext = true;
  else if(potionId==='goldrush') run.gold += 8;
  else if(potionId==='refresh'){
    run.discardPile.push(...run.hand); run.hand=[];
    draw(run, computeMods(run).handSize);
  }
  else if(potionId==='polish'){
    const cands = run.hand.filter(c=>!c.enh);
    if(cands.length) pick(run,cands).enh='foil'; else run.gold+=3;
  }
  run.stats.maxGold = Math.max(run.stats.maxGold, run.gold);
  return true;
}

// ---------- Shop ----------
function genShop(run){
  const mods = computeMods(run);
  const items = [];
  const owned = new Set(run.relics);
  const relicPool = RELICS.filter(r=>!owned.has(r.id));
  const firstShop = run.round===1;
  const takeRelic = (pool)=>{
    if(!pool.length) return null;
    // rarity weights: c 55 r 33 e 12
    const bag=[]; for(const r of pool) bag.push(...Array(r.rar==='c'?55:r.rar==='r'?33:12).fill(r));
    const r = pick(run,bag);
    pool.splice(pool.indexOf(r),1);
    return {kind:'relic', id:r.id, icon:r.icon, price:firstShop?4:RELIC_PRICE[r.rar]};
  };
  if(firstShop){
    const pool = FIRST_SHOP_POOL.map(relicById).filter(r=>r && !owned.has(r.id));
    while(items.length<mods.shopChoices && pool.length){
      const r = pick(run,pool); pool.splice(pool.indexOf(r),1);
      items.push({kind:'relic', id:r.id, icon:r.icon, price:4});
    }
    return items;
  }
  const pool = relicPool.slice();
  // guarantee at least one relic in slot 0
  const first = takeRelic(pool); if(first) items.push(first);
  while(items.length<mods.shopChoices){
    const roll = rngNext(run);
    if(roll<0.5 && pool.length){ const it=takeRelic(pool); if(it){items.push(it); continue;} }
    if(roll<0.75){
      const u = pick(run,UPGRADES);
      if(!items.some(i=>i.kind==='upgrade'&&i.id===u.id)){ items.push({kind:'upgrade',id:u.id,icon:u.icon,price:4}); continue; }
    } else {
      const p = pick(run,POTIONS);
      if(!items.some(i=>i.kind==='potion'&&i.id===p.id)){ items.push({kind:'potion',id:p.id,icon:p.icon,price:3}); continue; }
    }
    if(pool.length){ const it=takeRelic(pool); if(it) items.push(it); }
    else break;
  }
  return items;
}
function buyItem(run, item){
  if(run.gold < item.price) return null;
  if(item.kind==='potion' && run.potions.length>=3) return null;
  run.gold -= item.price;
  if(item.kind==='relic'){ run.relics.push(item.id); return {kind:'relic',id:item.id}; }
  if(item.kind==='potion'){ run.potions.push(item.id); return {kind:'potion',id:item.id}; }
  if(item.kind==='upgrade'){
    const cands = run.fullDeck.filter(c=>!c.enh);
    run.stats.upgrades++;
    if(!cands.length){ run.gold+=4; return {kind:'upgrade',id:item.id,card:null}; }
    const card = pick(run,cands);
    card.enh = item.id;
    return {kind:'upgrade',id:item.id,card:{suit:card.suit,rank:card.rank}};
  }
  return null;
}

return {SUITS,suitById,RANK_LABEL,RECIPES,recipeById,RELICS,relicById,RELIC_PRICE,
  POTIONS,potionById,UPGRADES,upgradeById,DECKS,DIFFS,BASE_TARGETS,CUSTOMERS,ACHIEVEMENTS,
  buildDeck,computeMods,targetFor,newRun,startRound,detectRecipe,evaluate,playHand,
  discardCards,roundCleared,roundReward,usePotion,genShop,buyItem,rngNext,shuffle,pick,draw};
})();
if(typeof module!=='undefined' && module.exports) module.exports = PP;
