#!/usr/bin/env node
/* Balance sim: random / greedy / serious bots, 200 runs each. node sim.js [runs] [diff] */
'use strict';
const PP = require('./src/core.js');
const RUNS = parseInt(process.argv[2]||'200',10);
const DIFF = process.argv[3]||'normal';

function subsets(hand, maxSize=5){
  const out=[];
  const n=hand.length;
  for(let mask=1; mask<(1<<n); mask++){
    const s=[]; for(let i=0;i<n;i++) if(mask>>i&1) s.push(hand[i]);
    if(s.length<=maxSize) out.push(s);
  }
  return out;
}
function bestSubset(run, hand){
  let best=null;
  for(const s of subsets(hand)){
    const r=PP.evaluate(s,run,false);
    if(!best||r.score>best.res.score) best={sel:s,res:r};
  }
  return best;
}
// candidate subsets (fast approx of best) for serious-bot lookahead
function candidates(hand){
  const out=[]; const seen=new Set();
  const add=s=>{ if(s.length<1||s.length>5)return; const k=s.map(c=>c.id).sort((a,b)=>a-b).join(','); if(!seen.has(k)){seen.add(k);out.push(s);} };
  add([hand.slice().sort((a,b)=>b.rank-a.rank)[0]]);
  const byRank={}; for(const c of hand)(byRank[c.rank]=byRank[c.rank]||[]).push(c);
  const groups=Object.values(byRank).filter(g=>g.length>=2);
  for(const g of groups){
    add(g.slice(0,2)); if(g.length>=3)add(g.slice(0,3)); if(g.length>=4)add(g.slice(0,4)); if(g.length>=5)add(g.slice(0,5));
  }
  for(let i=0;i<groups.length;i++)for(let j=0;j<groups.length;j++){
    if(i===j)continue;
    add([...groups[i].slice(0,2),...groups[j].slice(0,2)]);
    if(groups[i].length>=3)add([...groups[i].slice(0,3),...groups[j].slice(0,2)]);
  }
  const bySuit={}; for(const c of hand){ const s=c.enh==='wild'?'wild':c.suit; (bySuit[s]=bySuit[s]||[]).push(c); }
  const wilds=bySuit.wild||[];
  for(const s of Object.keys(bySuit)){
    if(s==='wild')continue;
    const pool=[...bySuit[s],...wilds].sort((a,b)=>b.rank-a.rank);
    if(pool.length>=5)add(pool.slice(0,5));
  }
  // straights
  const rankCard={}; for(const c of hand) if(!rankCard[c.rank]||c.rank>rankCard[c.rank].rank) rankCard[c.rank]=c;
  for(let st=1;st<=9;st++){
    const s=[]; let ok=true;
    for(let k=0;k<5;k++){ const c=rankCard[st+k]; if(!c){ok=false;break;} s.push(c); }
    if(ok)add(s);
  }
  const ah=[1,10,11,12,13].map(r=>rankCard[r]); if(ah.every(Boolean))add(ah);
  return out;
}
function bestCandidate(run,hand){
  let best=null;
  for(const s of candidates(hand)){
    const r=PP.evaluate(s,run,false);
    if(!best||r.score>best.res.score)best={sel:s,res:r};
  }
  return best;
}
function coreKeep(run,hand){
  // cards worth keeping: rank groups, 4-flush suit, straight-draw ranks
  const keep=new Set();
  const byRank={}; for(const c of hand)(byRank[c.rank]=byRank[c.rank]||[]).push(c);
  for(const g of Object.values(byRank)) if(g.length>=2) g.forEach(c=>keep.add(c.id));
  const bySuit={}; for(const c of hand)(bySuit[c.suit]=bySuit[c.suit]||[]).push(c);
  for(const g of Object.values(bySuit)) if(g.length>=4) g.forEach(c=>keep.add(c.id));
  return keep;
}

// ---------- Bots: decide(run) -> {type:'play'|'discard', ids} ; shop(run, items) -> item|null ----------
const RandomBot = {
  decide(run){
    const ids=run.hand.map(c=>c.id);
    const n=1+Math.floor(PP.rngNext(run)*5);
    const sel=PP.shuffle(run,ids.slice()).slice(0,Math.min(n,ids.length));
    if(run.discardsLeft>0 && PP.rngNext(run)<0.3) return {type:'discard',ids:sel};
    return {type:'play',ids:sel};
  },
  shop(run,items){
    const afford=items.filter(i=>i.price<=run.gold);
    if(!afford.length||PP.rngNext(run)<0.3)return null;
    return afford[Math.floor(PP.rngNext(run)*afford.length)];
  }
};
const GreedyBot = {
  decide(run){
    const best=bestSubset(run,run.hand);
    const needed=PP.targetFor(run,run.round)-run.score;
    if(run.discardsLeft>0 && best.res.score<60 && best.res.score<needed){
      const low=run.hand.slice().sort((a,b)=>a.rank-b.rank).slice(0,3);
      return {type:'discard',ids:low.map(c=>c.id)};
    }
    return {type:'play',ids:best.sel.map(c=>c.id)};
  },
  shop(run,items){
    return items.find(i=>i.kind==='relic'&&i.price<=run.gold)
        || items.find(i=>i.price<=run.gold) || null;
  }
};
const SeriousBot = {
  decide(run){
    const target=PP.targetFor(run,run.round);
    const needed=target-run.score;
    const best=bestSubset(run,run.hand);
    // potions: concentrate if last play can't clear; double before a big hand
    if(run.potions.includes('concentrate') && run.playsLeft===1 && best.res.score<needed && run.discardsLeft===0)
      PP.usePotion(run,'concentrate');
    if(run.potions.includes('double') && best.res.score>=needed*0.6 && best.res.score<needed)
      PP.usePotion(run,'double');
    const b2=bestSubset(run,run.hand);
    if(b2.res.score>=needed){
      // smallest clearing subset
      let pick=null;
      for(const s of subsets(run.hand)){
        const r=PP.evaluate(s,run,false);
        if(r.score>=needed && (!pick||s.length<pick.sel.length||(s.length===pick.sel.length&&r.score<pick.res.score)))
          pick={sel:s,res:r};
      }
      return {type:'play',ids:(pick||b2).sel.map(c=>c.id)};
    }
    const pace=needed/run.playsLeft;
    if(b2.res.score>=pace*1.1) return {type:'play',ids:b2.sel.map(c=>c.id)};
    if(run.discardsLeft>0 && run.playsLeft>1){
      const keep=coreKeep(run,run.hand);
      let toss=run.hand.filter(c=>!keep.has(c.id));
      if(toss.length===0) toss=run.hand.slice().sort((a,b)=>a.rank-b.rank).slice(0,2);
      toss=toss.slice(0,5);
      const kept=run.hand.filter(c=>!toss.includes(c));
      // Monte Carlo expected best after redraw
      const pool=run.deck.concat(run.discardPile);
      let sum=0; const SAMPLES=12;
      for(let i=0;i<SAMPLES;i++){
        const drawN=Math.min(toss.length,pool.length);
        const idx=new Set(); const drawn=[];
        while(drawn.length<drawN){ const j=Math.floor(PP.rngNext(run)*pool.length); if(!idx.has(j)){idx.add(j);drawn.push(pool[j]);} }
        sum+=bestCandidate(run,kept.concat(drawn)).res.score;
      }
      const expected=sum/SAMPLES;
      if(expected>b2.res.score*1.2 || b2.res.score<pace*0.65)
        return {type:'discard',ids:toss.map(c=>c.id)};
    }
    return {type:'play',ids:b2.sel.map(c=>c.id)};
  },
  shop(run,items){
    const afford=items.filter(i=>i.price<=run.gold && !(i.kind==='potion'&&run.potions.length>=3));
    if(!afford.length)return null;
    // value each item by simulated average best-hand over random hands
    const base={...run,handsThisRound:1,playsLeft:2,doubleNext:false};
    const hands=[];
    for(let i=0;i<10;i++){
      const deck=PP.shuffle(run,run.fullDeck.slice());
      hands.push(deck.slice(0,PP.computeMods(run).handSize));
    }
    const avgBest=r=>hands.reduce((a,h)=>a+bestCandidate(r,h).res.score,0)/hands.length;
    const baseAvg=avgBest(base);
    let bestItem=null,bestVal=1.06; // must beat saving gold
    for(const item of afford){
      let val=1.0;
      if(item.kind==='relic'){
        const r2={...base,relics:[...run.relics,item.id]};
        val=avgBest(r2)/Math.max(1,baseAvg);
        if(['satchel','extrahand','secondwind','oracle','purse'].includes(item.id))val=Math.max(val,1.18);
        if(item.id==='extrahand')val=1.45;
        if(item.id==='satchel')val=Math.max(val,1.25);
      } else if(item.kind==='upgrade') val=item.id==='crystal'?1.22:1.1;
      else val=item.id==='concentrate'?1.2:1.08;
      const score=val - item.price*0.008;
      if(score>bestVal){bestVal=score;bestItem=item;}
    }
    return bestItem;
  }
};

function playRun(bot, seed){
  const run=PP.newRun({deckId:'apprentice',diff:DIFF,seed});
  let reached=0;
  for(let round=1;round<=8;round++){
    PP.startRound(run); reached=round;
    let guard=0;
    while(!PP.roundCleared(run) && run.playsLeft>0 && guard++<60){
      const act=bot.decide(run);
      if(act.type==='discard'){ if(!PP.discardCards(run,act.ids)) PP.playHand(run,act.ids); }
      else PP.playHand(run,act.ids);
    }
    if(!PP.roundCleared(run)) return {won:false,reached,bestHand:run.bestHand,total:run.totalScore};
    run.gold+=PP.roundReward(run);
    run.stats.maxGold=Math.max(run.stats.maxGold,run.gold);
    if(round===8) return {won:true,reached:8,bestHand:run.bestHand,total:run.totalScore};
    const items=PP.genShop(run);
    const choice=bot.shop(run,items);
    if(choice) PP.buyItem(run,choice); else run.gold+=2;
  }
}
for(const [name,bot] of [['random',RandomBot],['greedy',GreedyBot],['serious',SeriousBot]]){
  let wins=0,reachedSum=0,bestSum=0; const reachDist={};
  for(let i=0;i<RUNS;i++){
    const r=playRun(bot, 1000003+i*7919);
    if(r.won)wins++;
    reachedSum+=r.reached; bestSum+=r.bestHand;
    reachDist[r.reached]=(reachDist[r.reached]||0)+1;
  }
  console.log(`${name.padEnd(8)} win ${(100*wins/RUNS).toFixed(1)}%  avgRound ${(reachedSum/RUNS).toFixed(2)}  avgBestHand ${Math.round(bestSum/RUNS)}  reach ${JSON.stringify(reachDist)}`);
}
