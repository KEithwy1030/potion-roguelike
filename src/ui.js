/* Potion Panic UI — DOM layer over PP core. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString('en-US');
// ---------- i18n ----------
const I18N={
zh:{title:'爆单魔药',round:(r,t)=>`第 ${r} / 8 单`,target:t=>`🎯 目标 ${fmt(t)}`,
 hint:'点选 1–5 张材料牌，凑配方！',discard:'🗑️ 弃牌',brew:'🧪 熬制!',relicEmpty:'遗物会出现在这里',
 best:(b,r)=>`🏆 最佳单手 ${fmt(b)} · 最远第 ${r} 单`,
 tut1:'👆 点选 3 张点数相同的牌！',tut2:'👆 点「熬制」！',tutShop:'👆 选一件遗物，下锅分数翻倍！',
 shop:t=>`🛒 商店 · 第 ${t} 单后`,shopSub:'选 1 件（遗物改变规则！）',skip:'跳过 +🪙2',
 reroll:c=>`🔄 重抽 🪙${c}`,freeReroll:'📣 分享免费重抽',doubleGold:g=>`📣 分享得双倍金币 +🪙${g}`,
 cleared:g=>`✅ 过单！+🪙${g}`,bust:'💥 爆单了！',bustSub:d=>`就差 ${fmt(d)} 分…`,
 revive:'📣 分享战绩复活（+2 次出牌）',giveUp:'放弃结算',revived:'💖 复活！+2 次出牌',
 win:'🏆 爆单王！8 单全清！',lose:'💥 爆单出局',again:'🔁 再来一局',changeDeck:'🃏 换牌组/难度',
 share:'📣 分享战绩',stRound:'到达轮次',stBest:'最佳单手',stTotal:'总分',stRelics:'遗物',
 nextUnlock:'下一个解锁',allUnlocked:'🎉 全部解锁！',
 ach:'🏆 成就',book:'📖 配方图鉴',bookSub:'基础分 × 倍率，材料点数加进基础分',
 settings:'⚙️ 设置',lang:'🌐 语言 Language',sound:'🔊 音效',shake:'📳 震屏',
 deck:'起始牌组',diff:'难度',newRun:'🔁 按此开新局',reset:'🗑️ 重置存档',resetConfirm:'确定清空全部存档？',
 cancel:'取消',confirmReset:'确定清空',close:'关闭',use:'使用',got:'获得',
 shareTitle:'📣 分享战绩',shareBtn:'📣 分享',copyBtn:'📋 复制战绩',copied:'✅ 已复制！奖励发放',
 shared:'✅ 分享成功！奖励发放',shareText:(r,b)=>`🧪《爆单魔药》我打到第 ${r} 单，单手最高 ${fmt(b)} 分！来凑配方爆单！`,
 upgradeGot:(u,c)=>`${u}！${c} 已升级`,cantAfford:'🪙 金币不够',potionFull:'药剂栏满了（3 瓶）',
 orderBanner:r=>`📜 第 ${r} 单！`,finalBanner:'👑 最后一单 · 大客户！',
 achGot:n=>`🏆 成就解锁：${n}`,unlockGot:n=>`🔓 解锁：${n}`,
 diffLocked:'通关普通难度解锁',deckLocked:'未解锁',
 potionUse:n=>`🧪 使用了${n}`,selectMax:'最多选 5 张',noDiscard:'弃牌次数用完了',
 recipeLv:lv=>`Lv.${lv}`,handScore:s=>`+${fmt(s)}`,
 shareCardLine:(r,b)=>`打到第 ${r} 单 · 单手最高`,winLine:'🏆 8 单全清 · 爆单王！',
 settingsDeckNote:'下一局生效',internalNote:''},
en:{title:'Potion Panic',round:(r,t)=>`Order ${r} / 8`,target:t=>`🎯 Goal ${fmt(t)}`,
 hint:'Tap 1–5 ingredient cards to brew a recipe!',discard:'🗑️ Discard',brew:'🧪 BREW!',relicEmpty:'Relics appear here',
 best:(b,r)=>`🏆 Best hand ${fmt(b)} · Furthest order ${r}`,
 tut1:'👆 Tap 3 cards with the same number!',tut2:'👆 Tap BREW!',tutShop:'👆 Pick a relic — watch scores explode!',
 shop:t=>`🛒 Shop · after order ${t}`,shopSub:'Pick 1 (relics change the rules!)',skip:'Skip +🪙2',
 reroll:c=>`🔄 Reroll 🪙${c}`,freeReroll:'📣 Share for free reroll',doubleGold:g=>`📣 Share for double gold +🪙${g}`,
 cleared:g=>`✅ Order cleared! +🪙${g}`,bust:'💥 BUST!',bustSub:d=>`Just ${fmt(d)} points short…`,
 revive:'📣 Share to revive (+2 plays)',giveUp:'Give up',revived:'💖 Revived! +2 plays',
 win:'🏆 POTION TYCOON! All 8 orders!',lose:'💥 Busted out',again:'🔁 Play again',changeDeck:'🃏 Deck / Difficulty',
 share:'📣 Share result',stRound:'Order reached',stBest:'Best hand',stTotal:'Total score',stRelics:'Relics',
 nextUnlock:'Next unlock',allUnlocked:'🎉 Everything unlocked!',
 ach:'🏆 Achievements',book:'📖 Recipe Book',bookSub:'Chips × Mult — card ranks add to Chips',
 settings:'⚙️ Settings',lang:'🌐 Language 语言',sound:'🔊 Sound',shake:'📳 Screen shake',
 deck:'Starting deck',diff:'Difficulty',newRun:'🔁 New run with these',reset:'🗑️ Reset save',resetConfirm:'Erase ALL save data?',
 cancel:'Cancel',confirmReset:'Erase all',close:'Close',use:'Use',got:'Got',
 shareTitle:'📣 Share result',shareBtn:'📣 Share',copyBtn:'📋 Copy result',copied:'✅ Copied! Reward granted',
 shared:'✅ Shared! Reward granted',shareText:(r,b)=>`🧪 Potion Panic: I reached order ${r} with a best hand of ${fmt(b)}! Come brew with me!`,
 upgradeGot:(u,c)=>`${u}! ${c} upgraded`,cantAfford:'🪙 Not enough gold',potionFull:'Potion belt full (3)',
 orderBanner:r=>`📜 Order ${r}!`,finalBanner:'👑 Final order · Big client!',
 achGot:n=>`🏆 Achievement: ${n}`,unlockGot:n=>`🔓 Unlocked: ${n}`,
 diffLocked:'Win on Normal to unlock',deckLocked:'Locked',
 potionUse:n=>`🧪 Used ${n}`,selectMax:'Max 5 cards',noDiscard:'No discards left',
 recipeLv:lv=>`Lv.${lv}`,handScore:s=>`+${fmt(s)}`,
 shareCardLine:(r,b)=>`Reached order ${r} · Best hand`,winLine:'🏆 All 8 orders cleared!',
 settingsDeckNote:'Applies next run',internalNote:''},
};
// ---------- profile / save ----------
const SAVE_KEY='potion-panic-save-v1';
function freshProfile(){return{lang:null,sound:true,shake:true,deckId:'apprentice',diff:'normal',
 ach:{},best:{round:0,bestHand:0,totalScore:0,wins:0},
 stats:{runs:0,hands:0,discards:0,potions:0,upgrades:0,shares:0,skips:0},
 lastVisit:0,firstVisit:Date.now()};}
let profile=freshProfile();
try{const raw=localStorage.getItem(SAVE_KEY);if(raw)profile=Object.assign(freshProfile(),JSON.parse(raw));}catch(e){}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile));}catch(e){}}
const urlParams=new URLSearchParams(location.search);
let lang=window.FORCE_LANG||urlParams.get('lang')||profile.lang||'zh';
if(lang!=='en')lang='zh';
profile.lang=lang;
const T=()=>I18N[lang];
const nm=o=>lang==='zh'?o.zh:o.en;
const ds=o=>lang==='zh'?o.dzh:o.den;
// ---------- art (base64-inlined by build.py; emoji stays as fallback) ----------
const ART=window.ART||{};
const img=(k,cls)=>ART[k]?`<img class="${cls||'artIc'}" src="${ART[k]}" alt="">`:'';
const coinify=str=>String(str).replaceAll('🪙',img('icon-coin'));
// 12 painted relic icons + coin/key/potion map 1:1; the other 15 relics
// sit their emoji inside the painted relic-frame so each stays distinct.
const RELIC_ART={ember:'relic-ember-core',tide:'relic-tide-flask',herbcrown:'relic-herb-wreath',
 starchart:'relic-star-chart',bonedice:'relic-bone-flute',twin:'relic-cat-charm',
 precision:'relic-golden-scale',royal:'relic-wax-seal',purse:'icon-coin',satchel:'icon-key',
 secondwind:'relic-hourglass',alchemist:'icon-potion',bigpot:'relic-cauldron',
 prism:'relic-lens',oddidol:'relic-jester-mask'};
function relicIcon(r,sm){
 const k=RELIC_ART[r.id];
 if(k&&ART[k])return img(k,'artIc');
 return `<span class="frameIc${sm?' sm':''}">${img('relic-frame','frameBg')}<span>${r.icon}</span></span>`;
}
const potionIcon=p=>ART['icon-potion']?img('icon-potion','')+`<span class="badge">${p.icon}</span>`:p.icon;
const DECK_ART={apprentice:'keeper',blaze:'suit-fire',verdant:'suit-herb',stardust:'suit-star'};
// ---------- telemetry (lab-logs Supabase, same pattern as cozy-cat-cafe) ----------
const TEL_ENDPOINT='https://hrqlyfsvhjvggnwksbbs.supabase.co/rest/v1/site_requests';
const TEL_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.'+
 'eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhycWx5ZnN2aGp2Z2dud2tzYmJzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MjAxMTUsImV4cCI6MjExMjQ5NjExNX0.'+
 'AEoTOytPuABEEOxeNewt5uNFExSm9HxKrExr49FlKE4';
const INTERNAL=urlParams.get('internal')==='1'||/^(localhost|127\.|192\.168\.)/.test(location.hostname)||location.protocol==='file:';
let deviceId='';try{deviceId=localStorage.getItem('potion-panic-device')||'';if(!deviceId){deviceId='d-'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);localStorage.setItem('potion-panic-device',deviceId);}}catch(e){deviceId='d-unknown';}
let telQueue=[];try{telQueue=JSON.parse(localStorage.getItem('potion-panic-telq')||'[]');}catch(e){}
let telFlushing=false,telFails=0;
function track(type,data){
 telQueue.push({type,ts:Date.now(),data:Object.assign({internal:INTERNAL?1:0,lang,deck:profile.deckId,diff:profile.diff},data||{})});
 if(telQueue.length>300)telQueue.splice(0,telQueue.length-300);
 try{localStorage.setItem('potion-panic-telq',JSON.stringify(telQueue));}catch(e){}
 setTimeout(flushTel,1200);
}
async function flushTel(){
 if(telFlushing||!telQueue.length||telFails>=3||navigator.onLine===false)return;
 telFlushing=true;
 try{
  while(telQueue.length){
   const ev=telQueue[0];
   const res=await fetch(TEL_ENDPOINT,{method:'POST',
    headers:{'Content-Type':'application/json',apikey:TEL_KEY,Authorization:'Bearer '+TEL_KEY,Prefer:'return=minimal'},
    body:JSON.stringify({site:'potion-roguelike',path:'/telemetry/'+ev.type,
     referer:JSON.stringify(Object.assign({ts:ev.ts,deviceId,version:'1.0.0'},ev.data)).slice(0,500),
     user_agent:navigator.userAgent}),keepalive:true});
   if(!res.ok)throw new Error('tel '+res.status);
   telQueue.shift();
  }
  telFails=0;
 }catch(e){telFails++;}
 try{localStorage.setItem('potion-panic-telq',JSON.stringify(telQueue));}catch(e){}
 telFlushing=false;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushTel();});
window.addEventListener('pagehide',flushTel);
// ---------- audio (WebAudio synth, zero files) ----------
let AC=null;
function audio(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;}
function tone(freq,dur,type,delay,vol){
 if(!profile.sound)return;const ac=audio();if(!ac)return;
 const t=ac.currentTime+(delay||0);
 const o=ac.createOscillator(),g=ac.createGain();
 o.type=type||'sine';o.frequency.setValueAtTime(freq,t);
 g.gain.setValueAtTime(vol||0.16,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+0.02);
}
const SFX={
 select:n=>tone(520+n*70,0.09,'triangle',0,0.14),
 deselect:()=>tone(340,0.08,'triangle',0,0.1),
 discard:()=>{tone(300,0.12,'sawtooth',0,0.06);tone(220,0.14,'sawtooth',0.07,0.06);},
 brew:tier=>{const base=392*Math.pow(2,(tier-1)*2/12);[0,4,7,12,16,19].slice(0,3+tier).forEach((s,i)=>tone(base*Math.pow(2,s/12),0.28,'triangle',i*0.07,0.18));if(tier>=4)tone(base*4,0.5,'sine',0.3,0.12);},
 coin:()=>{tone(1320,0.1,'square',0,0.07);tone(1760,0.16,'square',0.08,0.07);},
 buy:()=>{tone(880,0.12,'triangle',0,0.15);tone(1174,0.2,'triangle',0.09,0.15);},
 bust:()=>{[392,330,262,196].forEach((f,i)=>tone(f,0.32,'sawtooth',i*0.16,0.1));},
 win:()=>{[523,659,784,1046,784,1046,1318].forEach((f,i)=>tone(f,0.34,'triangle',i*0.13,0.18));},
 pop:()=>tone(700,0.07,'sine',0,0.12),
 ach:()=>{tone(1046,0.14,'sine',0,0.14);tone(1568,0.24,'sine',0.1,0.14);},
};
// ---------- particles ----------
const fx=$('fx'),fxc=fx.getContext('2d');let parts=[],fxRunning=false;
function fxResize(){fx.width=innerWidth;fx.height=innerHeight;}
addEventListener('resize',fxResize);fxResize();
function burst(x,y,n,colors,speed){
 for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(0.4+Math.random())*(speed||5);
  parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2.4,g:0.16,life:50+Math.random()*40,t:0,
   c:colors[i%colors.length],s:2.5+Math.random()*4.5,star:Math.random()<0.35});}
 if(!fxRunning){fxRunning=true;requestAnimationFrame(fxLoop);}
}
function fxLoop(){
 fxc.clearRect(0,0,fx.width,fx.height);
 parts=parts.filter(p=>p.t<p.life);
 for(const p of parts){p.t++;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=0.985;
  fxc.globalAlpha=1-p.t/p.life;fxc.fillStyle=p.c;
  if(p.star){fxc.save();fxc.translate(p.x,p.y);fxc.rotate(p.t*0.1);fxc.fillRect(-p.s,-p.s/3,p.s*2,p.s*0.66);fxc.fillRect(-p.s/3,-p.s,p.s*0.66,p.s*2);fxc.restore();}
  else{fxc.beginPath();fxc.arc(p.x,p.y,p.s/1.6,0,7);fxc.fill();}}
 fxc.globalAlpha=1;
 if(parts.length)requestAnimationFrame(fxLoop);else{fxRunning=false;fxc.clearRect(0,0,fx.width,fx.height);}
}
function tierOf(score){return score>=12000?5:score>=3000?4:score>=800?3:score>=200?2:1;}
function celebrate(score){
 const tier=tierOf(score);
 const n=[0,22,45,75,120,175][tier];
 burst(innerWidth/2,innerHeight*0.42,n,['#ffd94d','#ff9d5c','#c792ff','#5fd35f','#4db8ff'],3+tier*1.3);
 if(tier>=4)setTimeout(()=>burst(innerWidth*0.25,innerHeight*0.35,60,['#ffd94d','#fff','#ff9d5c'],5),180),
             setTimeout(()=>burst(innerWidth*0.75,innerHeight*0.35,60,['#ffd94d','#fff','#c792ff'],5),320);
 if(profile.shake&&tier>=2){const app=$('app');app.classList.remove('shake1','shake2','shake3');void app.offsetWidth;
  app.classList.add(tier>=5?'shake3':tier>=3?'shake2':'shake1');
  if(navigator.vibrate)navigator.vibrate(tier>=4?45:20);}
 SFX.brew(tier);
}
let toastTimer=0;
function toast(msg,ms){const el=$('toast');el.textContent=msg;el.classList.add('show');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),ms||2200);}
function banner(name,score){
 const b=$('banner');b.querySelector('.bName').textContent=name;
 b.querySelector('.bScore').textContent=score?('+'+fmt(score)):'';
 b.classList.remove('show');void b.offsetWidth;b.classList.add('show');
}
function floatTxt(txt,x,y,size){
 const el=document.createElement('div');el.className='floatTxt';el.textContent=txt;
 el.style.left=x+'px';el.style.top=y+'px';el.style.fontSize=(size||26)+'px';
 document.body.appendChild(el);setTimeout(()=>el.remove(),1250);
}

// ---------- game state ----------
let run=null,selected=new Set(),busy=false,sortMode='rank',idleTimer=0;
let shopState=null,runStartTs=0,reviveUsed=false;
const SUIT_BG={fire:['#5e2418','#33120c'],water:['#173d5e','#0d2138'],herb:['#1d4a24','#102a15'],star:['#5e4a14','#33270a'],bone:['#4a4438','#2a261e']};
function unlockedDecks(){
 const u=['apprentice'];
 if(profile.best.round>=5)u.push('blaze');
 if(profile.best.round>=8)u.push('verdant');
 if(profile.best.wins>=1)u.push('stardust');
 return u;
}
function hardUnlocked(){return profile.best.wins>=1;}
function startNewRun(){
 if(!unlockedDecks().includes(profile.deckId))profile.deckId='apprentice';
 if(profile.diff==='hard'&&!hardUnlocked())profile.diff='normal';
 run=PP.newRun({deckId:profile.deckId,diff:profile.diff,seed:(Math.random()*2**31)>>>0,tutorial:profile.stats.runs===0});
 selected.clear();busy=false;reviveUsed=false;runStartTs=Date.now();
 profile.stats.runs++;save();
 PP.startRound(run);
 track('run_start',{runNo:profile.stats.runs});
 track('round_reached',{round:1});
 renderAll(true);
 if(run.tutorial)showTut(T().tut1);
 checkAch();
}
function nextRound(){
 PP.startRound(run);selected.clear();
 track('round_reached',{round:run.round});
 banner(run.round===8?T().finalBanner:T().orderBanner(run.round),0);
 SFX.pop();
 renderAll(true);
 checkAch();
}
// ---------- rendering ----------
function renderAll(dealt){
 const t=T();
 $('gameTitle').textContent=t.title;
 document.title=t.title+' Potion Panic';
 $('goldNow').textContent=run.gold;
 $('customer').textContent=PP.CUSTOMERS[run.round-1]||'🧙';
 $('roundLabel').textContent=t.round(run.round);
 const target=PP.targetFor(run,run.round);
 $('targetLabel').textContent=t.target(target);
 $('scoreNow').textContent=fmt(run.score);
 $('scoreTarget').textContent='/ '+fmt(target);
 const pct=Math.min(100,run.score/target*100);
 $('bar').style.width=pct+'%';
 $('bar').className=pct>=75&&pct<100?'near':'';
 $('playsChip').textContent='🥄 ×'+run.playsLeft;
 $('playsChip').className='chip'+(run.playsLeft<=1?' low':'');
 $('discChip').textContent='🗑️ ×'+run.discardsLeft;
 $('deckChip').textContent='🃏 '+run.deck.length;
 $('pips').innerHTML=Array.from({length:8},(_,i)=>
   `<div class="pip ${i<run.round-1?'done':i===run.round-1?'now':''}"></div>`).join('');
 // relics
 const rel=$('relics');
 rel.innerHTML=run.relics.length?run.relics.map(id=>{const r=PP.relicById(id);
   return `<div class="relic rar-${r.rar}" data-relic="${id}" title="${nm(r)}">${relicIcon(r,true)}</div>`;}).join('')
   :`<span class="beltEmpty">${t.relicEmpty}</span>`;
 rel.querySelectorAll('[data-relic]').forEach(el=>el.onclick=()=>showRelicInfo(el.dataset.relic));
 $('potions').innerHTML=run.potions.map((id,i)=>{const p=PP.potionById(id);
   return `<div class="potion" data-potion="${i}" title="${nm(p)}">${potionIcon(p)}</div>`;}).join('');
 $('potions').querySelectorAll('[data-potion]').forEach(el=>el.onclick=()=>confirmPotion(+el.dataset.potion));
 renderHand(dealt);
 renderPreview();
 $('discardBtn').textContent=t.discard+' ×'+run.discardsLeft;
 $('brewBtn').innerHTML=img('icon-potion')+' '+t.brew.replace('🧪 ','');
 $('bestLine').textContent=t.best(Math.max(profile.best.bestHand,run.bestHand),Math.max(profile.best.round,run.round));
 updateButtons();
}
function sortedHand(){
 const h=run.hand.slice();
 if(sortMode==='rank')h.sort((a,b)=>a.rank-b.rank||a.suit.localeCompare(b.suit));
 else h.sort((a,b)=>a.suit.localeCompare(b.suit)||a.rank-b.rank);
 return h;
}
function renderHand(dealt){
 const hand=$('hand');
 hand.innerHTML=sortedHand().map((c,i)=>{
  const s=PP.suitById(c.suit),bg=SUIT_BG[c.suit];
  const enh=c.enh?PP.upgradeById(c.enh):null;
  return `<div class="card ${selected.has(c.id)?'sel':''} ${dealt?'dealt':''}" data-id="${c.id}"
    style="--cc:${s.color};--cbg1:${bg[0]};--cbg2:${bg[1]};animation-delay:${i*45}ms">
    <div class="rank">${PP.RANK_LABEL(c.rank)}</div>
    <div class="suit">${ART['suit-'+c.suit]?img('suit-'+c.suit,''):s.icon}</div>
    <div class="suitName">${nm(s)}</div>
    ${enh?`<div class="enh">${enh.id==='gold'&&ART['icon-coin']?img('icon-coin',''):enh.icon}</div>`:''}</div>`;
 }).join('');
 hand.querySelectorAll('.card').forEach(el=>el.onclick=()=>toggleCard(+el.dataset.id));
}
function selCards(){return run.hand.filter(c=>selected.has(c.id));}
function renderPreview(){
 const pv=$('preview'),sel=selCards();
 if(!sel.length){pv.innerHTML=`<span class="hint">${T().hint}</span>`;return;}
 const r=PP.evaluate(sel,run,false);
 const lvl=run.recipeLevels[r.recipe.id]||0;
 pv.innerHTML=`<span class="recipeName">${r.recipe.icon} ${nm(r.recipe)}${lvl?' '+T().recipeLv(lvl):''}</span>
  <span class="formula"><b>${fmt(r.chips)}</b> × <b>${fmt(r.mult)}</b> =</span>
  <span class="total">${fmt(r.score)}</span>`;
 pv.classList.remove('pop');void pv.offsetWidth;pv.classList.add('pop');
}
function updateButtons(){
 const n=selected.size;
 $('brewBtn').disabled=busy||n===0||run.playsLeft<=0;
 $('brewBtn').className='actbtn'+(n>0&&!busy?' ready':'');
 $('discardBtn').disabled=busy||n===0||run.discardsLeft<=0;
}
function showTut(msg){const b=$('tutBubble');b.innerHTML=img('keeper','')+msg;b.style.display='block';}
function hideTut(){$('tutBubble').style.display='none';}
function armIdleHint(){
 clearTimeout(idleTimer);
 document.querySelectorAll('.card.hintGlow').forEach(e=>e.classList.remove('hintGlow'));
 idleTimer=setTimeout(()=>{
  if(busy||selected.size||!run||run.playsLeft<=0)return;
  // suggest best subset after 8s idle
  let best=null;const h=run.hand;
  for(let mask=1;mask<(1<<h.length);mask++){const s=[];for(let i=0;i<h.length;i++)if(mask>>i&1)s.push(h[i]);
   if(s.length>5)continue;const r=PP.evaluate(s,run,false);
   if(!best||r.score>best.score)best={score:r.score,ids:s.map(c=>c.id)};}
  if(best)best.ids.forEach(id=>{const el=document.querySelector(`.card[data-id="${id}"]`);if(el)el.classList.add('hintGlow');});
 },8000);
}
// ---------- actions ----------
function toggleCard(id){
 if(busy)return;audio();
 if(selected.has(id)){selected.delete(id);SFX.deselect();}
 else{
  if(selected.size>=5){toast(T().selectMax);return;}
  selected.add(id);SFX.select(selected.size);
 }
 renderHand(false);renderPreview();updateButtons();armIdleHint();
 if(run.tutorial&&run.round===1){
  const sel=selCards();
  if(sel.length===3&&new Set(sel.map(c=>c.rank)).size===1)showTut(T().tut2);
  else showTut(T().tut1);
 }
}
$('sortBtn').onclick=()=>{sortMode=sortMode==='rank'?'suit':'rank';SFX.pop();renderHand(false);};
$('discardBtn').onclick=()=>{
 if(busy||!selected.size)return;
 if(run.discardsLeft<=0){toast(T().noDiscard);return;}
 busy=true;SFX.discard();
 const ids=[...selected];
 document.querySelectorAll('.card.sel').forEach(e=>{e.style.transition='all .35s';e.style.transform='translateY(50px) rotate(-6deg)';e.style.opacity='0';});
 setTimeout(()=>{
  PP.discardCards(run,ids);selected.clear();busy=false;
  profile.stats.discards+=ids.length;save();
  renderAll(true);armIdleHint();checkAch();
 },360);
};
$('brewBtn').onclick=()=>{
 if(busy||!selected.size||run.playsLeft<=0)return;
 busy=true;hideTut();
 const ids=[...selected];
 const sel=selCards();
 const preview=PP.evaluate(sel,run,false);
 document.querySelectorAll('.card.sel').forEach(e=>e.classList.add('fly'));
 setTimeout(()=>{
  const res=PP.playHand(run,ids);
  selected.clear();
  profile.stats.hands++;
  profile.best.bestHand=Math.max(profile.best.bestHand,run.bestHand);
  save();
  renderAll(false);
  banner(res.recipe.icon+' '+nm(res.recipe),res.score);
  celebrate(res.score);
  const pv=$('preview').getBoundingClientRect();
  floatTxt(T().handScore(res.score),pv.left+pv.width/2-40,pv.top-6,30);
  track('hand_played',{round:run.round,recipe:res.recipe.id,score:res.score});
  checkAch();
  setTimeout(()=>{busy=false;afterHand();},1150);
 },430);
};
function afterHand(){
 if(PP.roundCleared(run)){
  const reward=PP.roundReward(run);
  run.gold+=reward;run.stats.maxGold=Math.max(run.stats.maxGold,run.gold);
  profile.best.round=Math.max(profile.best.round,run.round);save();
  toast(T().cleared(reward));SFX.coin();
  burst(innerWidth/2,innerHeight*0.3,70,['#ffd94d','#fff','#ff9d5c'],5);
  track('round_cleared',{round:run.round,reward});
  if(run.roundDiscards===0)grantAch('no_discard');
  if(run.revived)grantAch('revive_1');
  checkAch();
  renderAll(false);
  if(run.round>=8){setTimeout(()=>endRun(true),900);}
  else setTimeout(()=>openShop(reward),1000);
 }else if(run.playsLeft<=0){
  track('bust',{round:run.round,short:PP.targetFor(run,run.round)-run.score});
  SFX.bust();
  setTimeout(openBust,700);
 }else{renderAll(false);armIdleHint();}
}
function confirmPotion(i){
 if(busy)return;
 const id=run.potions[i],p=PP.potionById(id);
 openModal(`<h2>${img('icon-potion')||p.icon} ${nm(p)}</h2><div class="sub">${ds(p)}</div>
  <button class="bigbtn green" id="usePotionBtn">${T().use} ${img('icon-potion')||p.icon}</button>
  <button class="bigbtn purple" data-close>${T().cancel}</button>`);
 $('usePotionBtn').onclick=()=>{
  closeModal();
  if(PP.usePotion(run,id)){profile.stats.potions++;save();
   toast(T().potionUse(nm(p)));SFX.buy();
   track('potion_used',{potion:id,round:run.round});
   renderAll(false);checkAch();}
 };
}
function showRelicInfo(id){
 const r=PP.relicById(id);
 openModal(`<h2>${relicIcon(r,true)} ${nm(r)}</h2><div class="sub">${ds(r)}</div>
  <button class="bigbtn purple" data-close>${T().close}</button>`);
}

// ---------- modal ----------
function openModal(html){
 $('modalRoot').innerHTML=`<div class="overlay" id="overlay"><div class="panel">${html}</div></div>`;
 $('overlay').addEventListener('click',e=>{if(e.target.id==='overlay'&&!$('overlay').dataset.lock)closeModal();});
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);
}
function closeModal(){$('modalRoot').innerHTML='';}
function lockModal(){$('overlay').dataset.lock='1';}
// ---------- shop ----------
function openShop(reward){
 shopState={items:PP.genShop(run),rerollCost:2,freeRerollUsed:false,doubleUsed:false,reward:reward||0};
 renderShop();
 if(run.tutorial&&run.round===1)toast(T().tutShop,3200);
}
function shopItemHtml(item,i){
 const obj=item.kind==='relic'?PP.relicById(item.id):item.kind==='potion'?PP.potionById(item.id):PP.upgradeById(item.id);
 const cant=run.gold<item.price||(item.kind==='potion'&&run.potions.length>=3);
 const ic=item.kind==='relic'?relicIcon(obj)
  :item.kind==='potion'?potionIcon(obj)
  :(item.id==='gold'&&ART['icon-coin'])?img('icon-coin','')
  :`<span class="frameIc">${img('relic-frame','frameBg')}<span>${obj.icon}</span></span>`;
 return `<div class="shopItem ${obj.rar?'rar-'+obj.rar:''} ${cant?'cant':''}" data-shop="${i}">
  <div class="ic">${ic}</div><div class="nm">${nm(obj)}</div>
  <div class="ds">${ds(obj)}</div><div class="price">${img('icon-coin')||'🪙'} ${item.price}</div></div>`;
}
function renderShop(){
 const t=T(),s=shopState;
 openModal(`<h2>${t.shop(run.round)}</h2><div class="sub">${t.shopSub} · ${img('icon-coin')||'🪙'} ${run.gold}</div>
  <div class="shopRow">${s.items.map(shopItemHtml).join('')}</div>
  ${s.reward>0&&!s.doubleUsed?`<button class="bigbtn green" id="doubleGoldBtn">${coinify(t.doubleGold(s.reward))}</button>`:''}
  <button class="bigbtn purple" id="rerollBtn">${coinify(s.freeRerollUsed?t.reroll(s.rerollCost):t.freeReroll)}</button>
  <button class="bigbtn purple" id="skipBtn">${coinify(t.skip)}</button>`);
 lockModal();
 document.querySelectorAll('[data-shop]').forEach(el=>el.onclick=()=>buyShopItem(+el.dataset.shop));
 $('skipBtn').onclick=()=>{run.gold+=2;run.shopSkips++;profile.stats.skips++;save();
  track('shop_skip',{round:run.round});closeModal();checkAch();nextRound();};
 $('rerollBtn').onclick=()=>{
  if(!s.freeRerollUsed){
   track('ad_offer',{kind:'free_reroll',round:run.round});
   openShare(()=>{s.freeRerollUsed=true;s.items=PP.genShop(run);
    track('ad_complete',{kind:'free_reroll',round:run.round});renderShop();},()=>renderShop());
  }else{
   if(run.gold<s.rerollCost){toast(t.cantAfford);return;}
   run.gold-=s.rerollCost;s.rerollCost++;s.items=PP.genShop(run);SFX.pop();renderShop();
  }
 };
 const dg=$('doubleGoldBtn');
 if(dg)dg.onclick=()=>{
  track('ad_offer',{kind:'double_gold',round:run.round});
  openShare(()=>{s.doubleUsed=true;run.gold+=s.reward;SFX.coin();
   track('ad_complete',{kind:'double_gold',round:run.round});renderShop();},()=>renderShop());
 };
}
function buyShopItem(i){
 const item=shopState.items[i];
 if(run.gold<item.price){toast(T().cantAfford);return;}
 if(item.kind==='potion'&&run.potions.length>=3){toast(T().potionFull);return;}
 const res=PP.buyItem(run,item);
 if(!res)return;
 SFX.buy();
 if(item.kind==='relic')track('relic_pick',{relic:item.id,round:run.round,relics:run.relics.length});
 else track('shop_buy',{kind:item.kind,id:item.id,round:run.round});
 if(item.kind==='upgrade'){
  profile.stats.upgrades++;save();
  if(res.card){const c=res.card,suit=PP.suitById(c.suit);
   toast(T().upgradeGot(nm(PP.upgradeById(item.id)),suit.icon+PP.RANK_LABEL(c.rank)),2800);}
 }
 checkAch();
 closeModal();
 setTimeout(nextRound,350);
}
// ---------- bust / revive ----------
function openBust(){
 const short=PP.targetFor(run,run.round)-run.score;
 openModal(`<h2>${T().bust}</h2><div class="sub">${T().bustSub(short)} · ${T().round(run.round)}</div>
  ${ART.keeper?`<img class="keeperBig" src="${ART.keeper}" alt="">`:'<div style="text-align:center;font-size:64px">🧪💥</div>'}
  ${!reviveUsed?`<button class="bigbtn green" id="reviveBtn">${T().revive}</button>`:''}
  <button class="bigbtn purple" id="giveUpBtn">${T().giveUp}</button>`);
 lockModal();
 const rb=$('reviveBtn');
 if(rb)rb.onclick=()=>{
  track('revive_click',{round:run.round});
  openShare(()=>{
   reviveUsed=true;run.playsLeft+=2;run.revived=true;
   track('revive_done',{round:run.round});
   toast(T().revived);SFX.win();closeModal();renderAll(false);armIdleHint();
  },()=>openBust());
 };
 $('giveUpBtn').onclick=()=>{closeModal();endRun(false);};
}
// ---------- share (ad-slot fallback: real share/copy grants reward) ----------
function openShare(onReward,onCancel){
 const t=T();
 const relicIcons=run.relics.map(id=>relicIcon(PP.relicById(id),true)).join('')||img('icon-potion')||'🧪';
 openModal(`<h2>${t.shareTitle}</h2>
  <div class="shareCard">
   ${ART.keeper?`<img class="keeper" src="${ART.keeper}" alt="">`:''}
   <div class="gname">${img('icon-potion')||'🧪'} ${t.title}</div>
   <div class="line">${run.round>=8&&PP.roundCleared(run)?t.winLine:t.shareCardLine(run.round)}</div>
   <div class="big">${fmt(run.bestHand)}</div>
   <div class="relicLine">${relicIcons}</div>
  </div>
  <button class="bigbtn gold" id="doShareBtn">${t.shareBtn}</button>
  <button class="bigbtn purple" id="doCopyBtn">${t.copyBtn}</button>
  <button class="bigbtn purple" id="shareCancelBtn">${t.cancel}</button>`);
 lockModal();
 let done=false;
 const grant=msg=>{if(done)return;done=true;profile.stats.shares++;save();
  track('share',{round:run.round});grantAch('share_1');toast(msg);onReward();};
 $('doShareBtn').onclick=async()=>{
  const text=t.shareText(run.round,run.bestHand);
  if(navigator.share){
   try{await navigator.share({title:t.title,text,url:location.href.split('?')[0]});grant(t.shared);}
   catch(e){/* user cancelled: no reward, stay */ }
  }else{
   try{await navigator.clipboard.writeText(text+' '+location.href.split('?')[0]);grant(t.copied);}
   catch(e){toast(text,4000);}
  }
 };
 $('doCopyBtn').onclick=async()=>{
  const text=t.shareText(run.round,run.bestHand)+' '+location.href.split('?')[0];
  try{await navigator.clipboard.writeText(text);grant(t.copied);}
  catch(e){
   const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);
   ta.select();try{document.execCommand('copy');grant(t.copied);}catch(e2){toast(text,4000);}
   ta.remove();
  }
 };
 $('shareCancelBtn').onclick=()=>{if(onCancel)onCancel();else closeModal();};
}
// ---------- run end ----------
function endRun(won){
 const firstEnd=!run.over;
 run.over=true;run.won=won;
 profile.best.round=Math.max(profile.best.round,run.round);
 profile.best.bestHand=Math.max(profile.best.bestHand,run.bestHand);
 profile.best.totalScore=Math.max(profile.best.totalScore,run.totalScore);
 if(won)profile.best.wins++;
 save();
 if(won){SFX.win();celebrate(20000);grantAch('win_1');
  if(run.diff==='hard')grantAch('win_hard');
  if(run.deckId==='blaze')grantAch('win_blaze');
  if(run.deckId==='verdant')grantAch('win_verdant');
  if(run.deckId==='stardust')grantAch('win_stardust');
  if(run.revived)grantAch('revive_1');
 }
 if(firstEnd)track('run_end',{won:won?1:0,round:run.round,bestHand:run.bestHand,total:run.totalScore,
  relics:run.relics.join(','),durSec:Math.round((Date.now()-runStartTs)/1000)});
 checkAch();
 const t=T();
 const next=nextUnlockText();
 openModal(`<h2>${won?t.win:t.lose}</h2>
  ${ART.keeper?`<img class="keeperBig" src="${ART.keeper}" alt="">`:`<div style="text-align:center;font-size:56px">${won?'🏆🧪👑':'💥🧪'}</div>`}
  <div class="statGrid">
   <div class="statCell"><div class="v">${run.round} / 8</div><div class="k">${t.stRound}</div></div>
   <div class="statCell"><div class="v">${fmt(run.bestHand)}</div><div class="k">${t.stBest}</div></div>
   <div class="statCell"><div class="v">${fmt(run.totalScore)}</div><div class="k">${t.stTotal}</div></div>
   <div class="statCell"><div class="v">${run.relics.length} ${run.relics.map(id=>relicIcon(PP.relicById(id),true)).join('')}</div><div class="k">${t.stRelics}</div></div>
  </div>
  <div class="sub">${next}</div>
  <button class="bigbtn gold" id="againBtn">${t.again}</button>
  <button class="bigbtn purple" id="deckBtn2">${t.changeDeck}</button>
  <button class="bigbtn purple" id="shareBtn2">${t.share}</button>`);
 lockModal();
 $('againBtn').onclick=()=>{closeModal();startNewRun();};
 $('deckBtn2').onclick=()=>openSettings(true);
 $('shareBtn2').onclick=()=>openShare(()=>endRun(won),()=>endRun(won));
}
function nextUnlockText(){
 const t=T(),u=unlockedDecks();
 if(!u.includes('blaze'))return `${t.nextUnlock}: 🔥 ${nm(PP.DECKS[1])}（${lang==='zh'?PP.DECKS[1].unlockZh:PP.DECKS[1].unlockEn}）`;
 if(!u.includes('verdant'))return `${t.nextUnlock}: 🌿 ${nm(PP.DECKS[2])}（${lang==='zh'?PP.DECKS[2].unlockZh:PP.DECKS[2].unlockEn}）`;
 if(!u.includes('stardust'))return `${t.nextUnlock}: ⭐ ${nm(PP.DECKS[3])}（${lang==='zh'?PP.DECKS[3].unlockZh:PP.DECKS[3].unlockEn}）`;
 return t.allUnlocked;
}
// ---------- achievements ----------
function grantAch(id){
 if(profile.ach[id])return;
 profile.ach[id]=Date.now();save();
 const a=PP.ACHIEVEMENTS.find(x=>x.id===id);
 if(a){toast(T().achGot(a.icon+' '+nm(a)),3000);SFX.ach();}
 track('achievement',{ach:id});
}
function checkAch(){
 if(!run)return;
 const st=run.stats,p=profile;
 const cond={
  first_brew:st.hands>=1||p.stats.hands>=1,
  first_pair:!!st.recipes.pair,first_flush:!!st.recipes.flush,first_straight:!!st.recipes.straight,
  first_full:!!st.recipes.full,first_four:!!st.recipes.four,first_sf:!!st.recipes.sf,
  hand_500:run.bestHand>=500,hand_2000:run.bestHand>=2000,hand_10000:run.bestHand>=10000,hand_50000:run.bestHand>=50000,
  reach_4:run.round>=4,reach_6:run.round>=6,reach_8:run.round>=8,
  relics_5:run.relics.length>=5,relics_8:run.relics.length>=8,
  gold_30:run.gold>=30||st.maxGold>=30,
  discard_50:p.stats.discards>=50,hands_100:p.stats.hands>=100,runs_10:p.stats.runs>=10,
  shop_skip:p.stats.skips>=5,potion_5:p.stats.potions>=5,upgrade_5:p.stats.upgrades>=5,
  one_hand:run.handsThisRound===1&&PP.roundCleared(run)&&run.round>1,
 };
 for(const[id,ok]of Object.entries(cond))if(ok)grantAch(id);
 // deck unlock announcements
 const u=unlockedDecks();
 for(const d of PP.DECKS){
  if(d.id!=='apprentice'&&u.includes(d.id)&&!p.ach['unlock_'+d.id]){
   p.ach['unlock_'+d.id]=Date.now();save();toast(T().unlockGot(d.icon+' '+nm(d)),3200);SFX.ach();
  }
 }
}
// ---------- book / achievements / settings ----------
$('bookBtn').onclick=()=>{
 const t=T();
 openModal(`<h2>${t.book}</h2><div class="sub">${t.bookSub}</div>`+
  PP.RECIPES.map(r=>{const lv=run?run.recipeLevels[r.id]||0:0;
   return `<div class="listRow"><div class="ic">${r.icon}</div>
    <div><div class="tt">${nm(r)}${lv?' '+t.recipeLv(lv):''}</div>
    <div class="dd">${r.chips+lv*12} × ${r.mult+Math.min(6,lv)}</div></div></div>`;}).join('')+
  `<button class="bigbtn purple" data-close>${t.close}</button>`);
};
$('achBtn').onclick=()=>{
 const t=T();
 const done=PP.ACHIEVEMENTS.filter(a=>profile.ach[a.id]).length;
 openModal(`<h2>${t.ach} ${done}/${PP.ACHIEVEMENTS.length}</h2><div class="sub">${nextUnlockText()}</div>`+
  PP.ACHIEVEMENTS.map(a=>`<div class="listRow ${profile.ach[a.id]?'':'locked'}">
   <div class="ic">${a.icon}</div><div><div class="tt">${nm(a)}</div><div class="dd">${ds(a)}</div></div>
   ${profile.ach[a.id]?'<div class="done">✓</div>':''}</div>`).join('')+
  `<button class="bigbtn purple" data-close>${t.close}</button>`);
};
function openSettings(fromEnd){
 const t=T(),u=unlockedDecks();
 openModal(`<h2>${t.settings}</h2>
  ${window.FORCE_LANG?'':`<div class="setRow">${t.lang}<button class="actbtn" id="langBtn" style="min-height:44px">${lang==='zh'?'中文 → EN':'EN → 中文'}</button></div>`}
  <div class="setRow">${t.sound}<div class="toggle ${profile.sound?'on':''}" id="soundTg"></div></div>
  <div class="setRow">${t.shake}<div class="toggle ${profile.shake?'on':''}" id="shakeTg"></div></div>
  <div class="secTitle">${t.deck} <span style="color:#a68fd6;font-size:12px">(${t.settingsDeckNote})</span></div>
  <div class="deckRow">${PP.DECKS.map(d=>`<div class="deckCard ${profile.deckId===d.id?'sel':''} ${u.includes(d.id)?'':'locked'}" data-deck="${d.id}">
    <div class="ic">${u.includes(d.id)?(img(DECK_ART[d.id],'')||d.icon):'🔒'}</div><div class="nm">${nm(d)}</div>
    <div class="ds">${u.includes(d.id)?ds(d):(lang==='zh'?d.unlockZh:d.unlockEn)}</div></div>`).join('')}</div>
  <div class="secTitle">${t.diff}</div>
  <div class="segRow">${PP.DIFFS.map(d=>`<div class="seg ${profile.diff===d.id?'sel':''} ${d.id==='hard'&&!hardUnlocked()?'locked':''}" data-diff="${d.id}">
    ${d.id==='hard'&&!hardUnlocked()?'🔒':d.icon} ${nm(d)}</div>`).join('')}</div>
  <button class="bigbtn gold" id="newRunBtn">${t.newRun}</button>
  <button class="bigbtn purple" id="resetBtn">${t.reset}</button>
  <button class="bigbtn purple" data-close>${t.close}</button>`);
 const lb=$('langBtn');
 if(lb)lb.onclick=()=>{lang=lang==='zh'?'en':'zh';profile.lang=lang;save();
  track('lang_switch',{to:lang});renderAll(false);openSettings(fromEnd);};
 $('soundTg').onclick=e=>{profile.sound=!profile.sound;save();e.target.classList.toggle('on',profile.sound);if(profile.sound)SFX.pop();};
 $('shakeTg').onclick=e=>{profile.shake=!profile.shake;save();e.target.classList.toggle('on',profile.shake);};
 document.querySelectorAll('[data-deck]').forEach(el=>el.onclick=()=>{
  if(!u.includes(el.dataset.deck)){toast(t.deckLocked);return;}
  profile.deckId=el.dataset.deck;save();SFX.pop();openSettings(fromEnd);});
 document.querySelectorAll('[data-diff]').forEach(el=>el.onclick=()=>{
  if(el.dataset.diff==='hard'&&!hardUnlocked()){toast(t.diffLocked);return;}
  profile.diff=el.dataset.diff;save();SFX.pop();openSettings(fromEnd);});
 $('newRunBtn').onclick=()=>{closeModal();startNewRun();};
 $('resetBtn').onclick=()=>{
  openModal(`<h2>${t.reset}</h2><div class="sub">${t.resetConfirm}</div>
   <button class="bigbtn gold" id="confirmResetBtn">${t.confirmReset}</button>
   <button class="bigbtn purple" id="cancelResetBtn">${t.cancel}</button>`);
  $('cancelResetBtn').onclick=()=>openSettings(fromEnd);
  $('confirmResetBtn').onclick=()=>{
   track('save_reset',{});
   try{localStorage.removeItem(SAVE_KEY);}catch(e){}
   profile=freshProfile();profile.lang=lang;save();
   closeModal();startNewRun();toast('✅');
  };
 };
}
$('setBtn').onclick=()=>openSettings(false);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('overlay')&&!$('overlay').dataset.lock)closeModal();
});
// ---------- init ----------
(function init(){
 document.querySelectorAll('[data-art]').forEach(el=>{if(ART[el.dataset.art])el.src=ART[el.dataset.art];});
 if(ART.bg)document.body.style.setProperty('--bgArt',`url(${ART.bg})`);
 const now=Date.now();
 const prevDay=profile.lastVisit?new Date(profile.lastVisit).toDateString():null;
 const today=new Date(now).toDateString();
 track('session_start',{returning:profile.lastVisit?1:0});
 if(prevDay&&prevDay!==today)track('return_visit',{days:Math.round((now-profile.lastVisit)/86400000)});
 profile.lastVisit=now;save();
 if(urlParams.get('test_ping')==='1'){track('test_ping',{ping:Date.now()});setTimeout(flushTel,300);}
 startNewRun();
 armIdleHint();
 window.__pp={PP,get run(){return run;},get profile(){return profile;},
  startNewRun,flushTel,track,render:()=>renderAll(false),selected:()=>[...selected]};
})();
})();
