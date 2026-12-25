#!/usr/bin/env node
/* True-browser verification: CDP + local Chromium, real mouse clicks, all buttons/modals,
   desktop + 390x844 mobile, screenshots in shots/. Usage: node verify.js [url] */
'use strict';
const fs=require('fs'),path=require('path');
const {spawn}=require('child_process');
const ROOT=__dirname;
const URL_ARG=process.argv[2]||('file://'+path.join(ROOT,'index.html')+'?internal=1');
const SHOTS=path.join(ROOT,'shots');fs.mkdirSync(SHOTS,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws,msgId=0;const pending=new Map();
const consoleErrors=[],failedRequests=[];const reqUrls=new Map();
const results=[];
function check(name,ok,extra){results.push({name,ok:!!ok,extra:extra||''});
  console.log((ok?'PASS':'FAIL')+' '+name+(extra?' — '+extra:''));}
function send(method,params={}){return new Promise((resolve,reject)=>{
  const id=++msgId;pending.set(id,{resolve,reject});
  ws.send(JSON.stringify({id,method,params}));
  setTimeout(()=>{if(pending.has(id)){pending.delete(id);reject(new Error('CDP timeout '+method));}},30000);});}
async function ev(expr){const r=await send('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
  if(r.exceptionDetails)throw new Error('JS: '+JSON.stringify(r.exceptionDetails).slice(0,400));
  return r.result.value;}
async function shot(name){const r=await send('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(SHOTS,name),Buffer.from(r.data,'base64'));}
async function clickEl(sel){
  const rect=await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});
    if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();
    return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};})()`);
  if(!rect)throw new Error('clickEl not found: '+sel);
  await send('Input.dispatchMouseEvent',{type:'mousePressed',x:rect.x,y:rect.y,button:'left',clickCount:1});
  await sleep(60);
  await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:rect.x,y:rect.y,button:'left',clickCount:1});
  await sleep(120);
  return rect;
}
async function waitFor(expr,timeout=9000,label=''){
  const t0=Date.now();
  while(Date.now()-t0<timeout){if(await ev(expr))return true;await sleep(200);}
  throw new Error('waitFor timeout: '+(label||expr));
}
const state=()=>ev(`(()=>{const r=window.__pp.run;return{round:r.round,score:r.score,plays:r.playsLeft,
  disc:r.discardsLeft,gold:r.gold,relics:r.relics.length,hand:r.hand.length,best:r.bestHand,
  target:window.__pp.PP.targetFor(r,r.round),modal:!!document.querySelector('.overlay'),modalText:(document.querySelector('.panel')||{}).innerText?.slice(0,80)||''};})()`);

async function main(){
  const chrome=spawn('/home/hatch/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome',['--headless=new','--no-sandbox','--disable-gpu',
    '--no-first-run','--remote-debugging-port=9333','--window-size=1280,900',
    '--user-data-dir=/tmp/chrome-verify-potion','about:blank'],{stdio:'ignore'});
  try{
    let targets;
    for(let i=0;i<40;i++){try{targets=await(await fetch('http://127.0.0.1:9333/json')).json();break;}catch(e){await sleep(300);}}
    const page=targets.find(t=>t.type==='page');
    ws=new WebSocket(page.webSocketDebuggerUrl);
    await new Promise(r=>ws.onopen=r);
    ws.onmessage=m=>{const d=JSON.parse(m.data);
      if(d.id&&pending.has(d.id)){pending.get(d.id).resolve(d.result);pending.delete(d.id);}
      if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')
        consoleErrors.push(d.params.args.map(a=>a.value||a.description||'').join(' '));
      if(d.method==='Runtime.exceptionThrown')
        consoleErrors.push('exception: '+(d.params.exceptionDetails.exception?.description||'').slice(0,200));
      if(d.method==='Network.requestWillBeSent')reqUrls.set(d.params.requestId,d.params.request.url);
      if(d.method==='Network.loadingFailed')failedRequests.push(d.params.errorText+' '+(reqUrls.get(d.params.requestId)||'').slice(0,120));
      if(d.method==='Network.responseReceived'&&d.params.response.status>=400)
        failedRequests.push(d.params.response.status+' '+d.params.response.url.slice(0,120));
    };
    await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
    // ---- desktop first screen ----
    const t0=Date.now();
    await send('Page.navigate',{url:URL_ARG});
    await waitFor(`!!(window.__pp&&document.querySelectorAll('.card').length===8)`,9000,'first hand');
    check('首屏即牌桌8张手牌',true,((Date.now()-t0)/1000).toFixed(1)+'s');
    await sleep(600);await shot('01-desktop-first.png');
    let st=await state();
    check('第1轮订单目标显示',await ev(`document.getElementById('targetLabel').innerText.includes('120')`));
    check('教学气泡出现',await ev(`document.getElementById('tutBubble').style.display==='block'`));
    // select trio of 7s
    const trioIds=await ev(`window.__pp.run.hand.filter(c=>c.rank===7).map(c=>c.id)`);
    check('保底手牌含三张7',trioIds.length===3,JSON.stringify(trioIds));
    for(const id of trioIds)await clickEl(`.card[data-id="${id}"]`);
    const preview=await ev(`document.getElementById('preview').innerText`);
    check('选中实时预览配方+分数',/三连味/.test(preview)&&/153/.test(preview),preview.replace(/\n/g,' '));
    await shot('02-trio-selected.png');
    await clickEl('#brewBtn');
    await waitFor(`window.__pp.run.score>=120`,6000,'trio clears round1');
    st=await state();check('首配方一手过单',st.score>=120,'score='+st.score);
    await sleep(400);await shot('03-big-settle.png');
    // shop
    await waitFor(`!!document.querySelector('[data-shop]')`,9000,'shop');
    await shot('04-shop.png');
    check('商店三选一遗物',await ev(`document.querySelectorAll('[data-shop]').length===3`));
    // free reroll via share fallback
    await clickEl('#rerollBtn');
    await waitFor(`!!document.getElementById('doCopyBtn')`,5000,'share modal');
    await shot('05-share-card.png');
    await clickEl('#doCopyBtn');
    await waitFor(`!!document.querySelector('[data-shop]')`,5000,'back to shop after share');
    check('分享免费重抽闭环',true);
    // double gold via share
    if(await ev(`!!document.getElementById('doubleGoldBtn')`)){
      const g0=(await state()).gold;
      await clickEl('#doubleGoldBtn');
      await waitFor(`!!document.querySelector('#doCopyBtn')`,5000,'share2');
      await clickEl('#doCopyBtn');
      await waitFor(`!!document.querySelector('[data-shop]')`,5000,'shop again');
      const g1=(await state()).gold;
      check('分享双倍金币到账',g1>g0,g0+'->'+g1);
    }
    // buy first relic
    await clickEl('[data-shop="0"]');
    await waitFor(`window.__pp.run.round===2&&!document.querySelector('.overlay')`,9000,'round2');
    st=await state();check('买遗物进第2轮',st.relics===1,'gold='+st.gold);
    await shot('06-round2-relic.png');
    // sort + discard + potion injection test
    await clickEl('#sortBtn');
    const firstTwo=await ev(`window.__pp.run.hand.slice(0,2).map(c=>c.id)`);
    for(const id of firstTwo)await clickEl(`.card[data-id="${id}"]`);
    const discBefore=(await state()).disc;
    await clickEl('#discardBtn');
    await waitFor(`window.__pp.run.discardsLeft===${discBefore-1}`,5000,'discard');
    check('弃牌换牌',true);
    await ev(`window.__pp.run.potions.push('double');window.__pp.render()`);
    await sleep(300);
    for(let attempt=0;attempt<4;attempt++){
      if(await ev(`window.__pp.run.doubleNext===true`))break;
      if(await ev(`!!document.getElementById('usePotionBtn')`))await clickEl('#usePotionBtn');
      else if(await ev(`!!document.querySelector('[data-potion="0"]')`))await clickEl('[data-potion="0"]');
      await sleep(700);
    }
    await waitFor(`window.__pp.run.doubleNext===true`,6000,'potion used');
    check('药剂使用',true);
    // header modals: book, achievements, settings
    await clickEl('#bookBtn');
    await waitFor(`document.querySelectorAll('.listRow').length===9`,6000,'book');
    await sleep(350);await shot('07-recipe-book.png');
    check('配方图鉴9种',await ev(`document.querySelectorAll('.listRow').length===9`));
    await clickEl('[data-close]');await waitFor(`!document.querySelector('.overlay')`,6000,'modal closed');
    await clickEl('#achBtn');
    await waitFor(`document.querySelectorAll('.listRow').length>=30`,6000,'ach');
    await sleep(350);await shot('08-achievements.png');
    check('成就30+',await ev(`document.querySelectorAll('.listRow').length>=30`),
      await ev(`document.querySelector('.panel h2').innerText`));
    await clickEl('[data-close]');await waitFor(`!document.querySelector('.overlay')`,6000,'modal closed');
    await clickEl('#setBtn');
    await waitFor(`document.querySelectorAll('[data-deck]').length===4`,6000,'settings');
    await sleep(350);await shot('09-settings.png');
    check('设置含4牌组3难度',await ev(`document.querySelectorAll('[data-deck]').length===4&&document.querySelectorAll('[data-diff]').length===3`));
    await clickEl('#soundTg');await clickEl('#shakeTg');
    check('音效/震屏开关落盘',await ev(`(()=>{const p=JSON.parse(localStorage.getItem('potion-panic-save-v1'));return p.sound===false&&p.shake===false;})()`));
    await clickEl('#soundTg');await clickEl('#shakeTg');
    // language toggle inside settings
    await clickEl('#langBtn');
    await waitFor(`document.getElementById('gameTitle').innerText==='Potion Panic'`,6000,'to en');
    check('切英文',true);
    await waitFor(`!!document.getElementById('langBtn')`,6000,'lang btn again');
    await clickEl('#langBtn');
    await waitFor(`document.getElementById('gameTitle').innerText==='爆单魔药'`,6000,'to zh');
    check('切回中文',true);
    await clickEl('[data-close]');await waitFor(`!document.querySelector('.overlay')`,6000,'modal closed');
    // ---- play out the run with best-subset bot via real clicks ----
    let guard=0,reviveTested=false;
    while(guard++<200){
      st=await state();
      const modalKind=await ev(`(()=>{const p=document.querySelector('.panel');if(!p)return '';
        if(document.getElementById('againBtn'))return 'end';
        if(document.getElementById('reviveBtn')||document.getElementById('giveUpBtn'))return 'bust';
        if(document.querySelector('[data-shop]'))return 'shop';
        if(document.getElementById('doCopyBtn'))return 'share';
        return 'other';})()`);
      if(guard%10===0)console.log('loop',guard,modalKind,JSON.stringify(st));
      if(modalKind==='end')break;
      if(modalKind==='bust'){
        await shot('10-bust.png');
        if(!reviveTested&&await ev(`!!document.getElementById('reviveBtn')`)){
          reviveTested=true;
          const plays0=st.plays;
          await clickEl('#reviveBtn');
          await waitFor(`!!document.getElementById('doCopyBtn')`,5000,'revive share');
          await clickEl('#doCopyBtn');
          await waitFor(`!document.querySelector('.overlay')`,5000,'revived');
          const plays1=(await state()).plays;
          check('爆单分享复活+2出牌',plays1===plays0+2,plays0+'->'+plays1);
          continue;
        }
        await clickEl('#giveUpBtn');await sleep(600);continue;
      }
      if(modalKind==='shop'){
        const idx=await ev(`(()=>{const r=window.__pp.run;
          const items=[...document.querySelectorAll('[data-shop]')];
          const i=items.findIndex(e=>!e.classList.contains('cant'));return i;})()`);
        if(idx>=0)await clickEl(`[data-shop="${idx}"]`);else await clickEl('#skipBtn');
        await sleep(900);continue;
      }
      if(modalKind==='share'){await clickEl('#doCopyBtn');await sleep(900);continue;}
      if(modalKind==='other'){await sleep(500);continue;}
      if(st.score>=st.target){await sleep(1700);continue;} // round-clear transition pending
      // in round: best subset
      const bestIds=await ev(`(()=>{const PP=window.__pp.PP,r=window.__pp.run,h=r.hand;let best=null;
        for(let mask=1;mask<(1<<h.length);mask++){const s=[];for(let i=0;i<h.length;i++)if(mask>>i&1)s.push(h[i]);
         if(s.length>5)continue;const res=PP.evaluate(s,r,false);
         if(!best||res.score>best.score)best={score:res.score,ids:s.map(c=>c.id)};}
        return best.ids;})()`);
      // clear existing selection first
      await ev(`document.querySelectorAll('.card.sel').forEach(e=>e.click())`);
      await sleep(150);
      try{for(const id of bestIds)await clickEl(`.card[data-id="${id}"]`);}
      catch(e){await sleep(1200);continue;}
      const playsBefore=st.plays;
      try{await waitFor(`!document.getElementById('brewBtn').disabled`,6000,'brew enabled');}
      catch(e){console.log('brew stuck',JSON.stringify(await state()),
        await ev(`document.getElementById('preview').innerText+' sel='+document.querySelectorAll('.card.sel').length`));
        await shot('99-brew-stuck.png');
        await ev(`document.querySelectorAll('.card.sel').forEach(e=>e.click())`);
        await sleep(800);continue;}
      await clickEl('#brewBtn');
      await waitFor(`window.__pp.run.playsLeft<${playsBefore}||!!document.querySelector('.overlay')`,9000,'hand played');
      await sleep(1600);
    }
    await waitFor(`!!document.getElementById('againBtn')`,9000,'run end modal');
    await shot('11-run-end.png');
    st=await state();
    check('整局打完到结算',true,'round='+st.round+' best='+st.best+' relics='+st.relics);
    // persistence across reload
    const runsBefore=await ev(`JSON.parse(localStorage.getItem('potion-panic-save-v1')).stats.runs`);
    await send('Page.navigate',{url:URL_ARG});
    await waitFor(`!!(window.__pp&&document.querySelectorAll('.card').length>=8)`,9000,'reload');
    const runsAfter=await ev(`window.__pp.profile.stats.runs`);
    check('刷新存档保留',runsAfter===runsBefore+1,runsBefore+'->'+runsAfter);
    // reset truly zeroes
    await clickEl('#setBtn');await sleep(350);
    await clickEl('#resetBtn');await sleep(350);
    await clickEl('#confirmResetBtn');await sleep(600);
    const afterReset=await ev(`(()=>{const p=window.__pp.profile;
      return{runs:p.stats.runs,ach:Object.keys(p.ach).length,best:p.best.bestHand};})()`);
    check('重置真归零',afterReset.runs===1&&afterReset.best===0,JSON.stringify(afterReset));
    // ---- mobile 390x844 ----
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
    await send('Page.navigate',{url:URL_ARG});
    await waitFor(`!!(window.__pp&&document.querySelectorAll('.card').length===8)`,9000,'mobile hand');
    await sleep(700);await shot('12-mobile-first.png');
    const overflow=await ev(`document.documentElement.scrollWidth<=392`);
    const cardW=await ev(`document.querySelector('.card').getBoundingClientRect().width`);
    check('手机390无横溢',overflow,'cardW='+cardW.toFixed(0));
    const mTrio=await ev(`window.__pp.run.hand.filter(c=>c.rank===7).map(c=>c.id)`);
    for(const id of mTrio)await clickEl(`.card[data-id="${id}"]`);
    await shot('13-mobile-selected.png');
    await clickEl('#brewBtn');
    await waitFor(`!!document.querySelector('[data-shop]')`,12000,'mobile shop');
    await shot('14-mobile-shop.png');
    check('手机全流程到商店',true);
    // ---- english + crazygames build ----
    await send('Emulation.clearDeviceMetricsOverride',{});
    await send('Page.navigate',{url:URL_ARG.split('?')[0]+'?lang=en&internal=1'});
    await waitFor(`!!window.__pp`,9000,'en load');
    await sleep(500);
    check('?lang=en英文首屏',await ev(`document.getElementById('brewBtn').innerText.includes('BREW')`));
    await shot('15-english.png');
    const cgUrl='file://'+path.join(ROOT,'crazygames-single/index.html');
    await send('Page.navigate',{url:cgUrl});
    await waitFor(`!!window.__pp`,9000,'cg load');
    await sleep(500);
    check('CrazyGames版强制英文',await ev(`document.getElementById('gameTitle').innerText==='Potion Panic'`));
    check('CrazyGames版无语言切换',await ev(`(()=>{document.getElementById('setBtn').click();
      return !document.getElementById('langBtn');})()`));
    await shot('16-crazygames-en.png');
    check('0控制台报错',consoleErrors.length===0,consoleErrors.slice(0,3).join(' | '));
    const realFailed=failedRequests.filter(f=>!/supabase/.test(f));
    check('0失败请求(除埋点)',realFailed.length===0,realFailed.slice(0,3).join(' | '));
    if(failedRequests.length)console.log('note failedRequests:',failedRequests.slice(0,5));
  }finally{
    try{ws&&ws.close();}catch(e){}
    chrome.kill();
  }
  const failed=results.filter(r=>!r.ok);
  console.log(`\n== ${results.length-failed.length}/${results.length} passed ==`);
  fs.writeFileSync(path.join(ROOT,'verify-result.json'),JSON.stringify(results,null,2));
  process.exit(failed.length?1:0);
}
main().catch(e=>{console.error('VERIFY ERROR',e.message);
  console.log('consoleErrors:',consoleErrors.slice(0,5));
  process.exit(2);});
