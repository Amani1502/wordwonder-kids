const app=document.getElementById('app');
const $=(s,el=app)=>el.querySelector(s);
const $$=(s,el=app)=>[...el.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>s.toLowerCase().replace(/[^a-z -]/g,'').trim().slice(0,24);
let visit=0; // ignores slow answers from a page you already left

const tile=w=>`<a class="tile" href="#/word/${encodeURIComponent(w)}"><b>${WORDS[w]?.emoji||'🔤'}</b>${esc(w)}</a>`;

function home(){
  const picks=['beautiful','elephant','rainbow','mango','butterfly','friend'];
  app.innerHTML=`<section class="hero">
   <div><h1>Welcome to<br><span class="rainbow">WordWonder!</span></h1>
   <p class="ribbon">A magical word adventure for curious minds</p>
   <p>Type any word. Watch it being written, hear it, learn what it means in English and हिंदी, and see pictures.</p>
   <div class="row"><a class="btn pink" href="#/word/beautiful">⭐ Try “beautiful”</a><a class="btn" href="#/dictionary">📖 Open Dictionary</a></div></div>
   <div>${SCENE}</div></section>
   <section class="card"><h2>Start with these</h2><div class="tiles">${picks.map(tile).join('')}</div></section>`;
}

async function wordPage(raw){
  const word=clean(raw), id=visit;
  if(!word) return dictionary();
  if(BLOCKED.test(word)){ app.innerHTML='<section class="card"><h1>Let’s try another word 🌈</h1><a class="btn" href="#/dictionary">Pick from the dictionary</a></section>'; return; }
  const own=Object.hasOwn(WORDS,word)?WORDS[word]:null;
  app.innerHTML=`
  <section class="card"><h1 class="rainbow">${esc(word)}</h1>
   <div class="letters">${[...word].map(c=>STROKES[c]?letterSVG(c):'<span style="width:20px"></span>').join('')}</div>
   <p>${own?'Say it in parts: <b>'+own.syll+'</b>':''} <span id="phon" class="note"></span></p>
   <div class="row"><button class="pink" id="write">✏️ Draw the word</button><button id="spell">🔡 Spell it</button>
    <button class="blue" id="us">🔊 US voice</button><button class="green" id="in">🔊 Indian voice</button></div>
   <p class="note">Tap a letter to practise tracing it.</p></section>
  <div class="grid">
   <section class="card"><h2>What it means</h2><div id="meaning">${own?`<p style="font-size:1.3rem">${own.meaning}</p><p>💬 <i>${own.example}</i></p><p class="hi" lang="hi">${own.hindi}</p><button id="hin">🔊 हिंदी</button>`:'<p>Looking it up… 🔍</p>'}</div></section>
   <section class="card"><h2>Picture</h2><div id="pic"><div class="big">${own?own.emoji:'🎈'}</div></div></section>
  </div><section id="more"></section>`;

  const svgs=$$('.letters svg');
  let run=0;
  const writeAll=async spoken=>{
    const mine=++run; hush();
    svgs.forEach(s=>{s.classList.remove('on');$$('.ink',s).forEach(p=>p.style.opacity=0);});
    for(const s of svgs){
      if(id!==visit||mine!==run) return;
      s.classList.add('on');
      await Promise.all([animateLetter(s), spoken?say(s.dataset.ch.toUpperCase(),'en-IN',.8):null]);
      s.classList.remove('on');
    }
    if(spoken&&id===visit&&mine===run) say(word);
  };
  $('#write').onclick=()=>writeAll(false);
  $('#spell').onclick=()=>writeAll(true);
  let audio;
  $('#us').onclick=()=>{hush(); audio?new Audio(audio).play().catch(()=>say(word,'en-US')):say(word,'en-US');};
  $('#in').onclick=()=>{hush(); say(word,'en-IN');};
  svgs.forEach(s=>s.onclick=()=>location.hash='#/draw/'+s.dataset.ch);
  if($('#hin')) $('#hin').onclick=()=>say(own.hindi,'hi-IN');
  writeAll(false);

  // photos: always for hand-picked words, only if a grown-up allows it for others
  const title=own?own.photo:(store.get('photos',false)?word:'');
  if(title) photoFor(title).then(p=>{
    if(p&&id===visit) $('#pic').insertAdjacentHTML('beforeend',`<img class="photo" src="${esc(p.src)}" alt="${esc(word)}"><p class="note">Photo from <a href="${esc(p.page||'https://wikipedia.org')}" target="_blank" rel="noopener">Wikipedia</a></p>`);
  }).catch(()=>{});
  else if(!own) $('#pic').insertAdjacentHTML('beforeend','<p class="note">Internet photos for new words are off. A grown-up can turn them on in <a href="#/parents">Grown-ups</a>.</p>');

  try{
    const d=await lookup(word);
    if(id!==visit) return;
    if(d){
      audio=d.audio; $('#phon').textContent=d.phonetic;
      const list=d.meanings.slice(0,3).map(m=>`<p><b>${esc(m.part)}</b>: ${esc(m.defs[0].definition)}${m.defs[0].example?`<br>💬 <i>${esc(m.defs[0].example)}</i>`:''}</p>`).join('');
      if(own) $('#more').innerHTML=`<details class="card"><summary><b>Grown-up dictionary meaning</b></summary>${list}</details>`;
      else{
        $('#meaning').innerHTML=(list||'<p>No child-friendly meaning found.</p>')+'<p class="note">From a general dictionary, so read it together with a grown-up.</p><div id="hindi"></div>';
        if(!list) return;
        const h=await toHindi(word).catch(()=>'');
        if(h&&id===visit){ $('#hindi').innerHTML=`<p class="hi" lang="hi">${esc(h)}</p><button id="hin">🔊 हिंदी</button> <span class="note">computer translation</span>`; $('#hin').onclick=()=>say(h,'hi-IN'); }
      }
    } else if(!own){
      const s=await suggest(word).catch(()=>[]);
      if(id!==visit) return;
      $('#meaning').innerHTML=`<p>I could not find “${esc(word)}”. ${s.length?'Did you mean:':'Check the spelling.'}</p><div class="tiles">${s.map(tile).join('')}</div>`;
    }
  }catch{
    if(!own&&id===visit) $('#meaning').innerHTML='<p>I could not reach the online dictionary. Check the internet and try again.</p>';
  }
}

async function dictionary(letter){
  const id=visit, l=/^[a-z]$/.test(letter)?letter:'';
  const az=[...'abcdefghijklmnopqrstuvwxyz'].map(c=>`<a class="btn ${c===l?'pink':'plain'}" href="#/dictionary/${c}">${c.toUpperCase()}</a>`).join('');
  const groups=l?[[`Picture words: ${l.toUpperCase()}`,Object.keys(WORDS).filter(w=>w[0]===l).sort()]]
    :Object.keys(TOPICS).map(t=>[t,Object.keys(WORDS).filter(w=>WORDS[w].topic===t)]);
  app.innerHTML=`<section class="card"><h1>Picture Dictionary</h1><div class="row">${az}</div></section>`
   +groups.map(([t,ws])=>`<section class="card"><h2>${t}</h2><div class="tiles">${ws.map(tile).join('')||'<p>None yet.</p>'}</div></section>`).join('')
   +(l?'<section class="card"><h2>More words</h2><div id="all" class="row">Loading…</div></section>':'');
  if(!l) return;
  try{
    const ws=await wordsStarting(l);
    if(id===visit) $('#all').innerHTML=ws.map(w=>`<a class="btn plain" href="#/word/${w}">${w}</a>`).join('')||'No words found.';
  }catch{ if(id===visit) $('#all').textContent='Connect to the internet to see more words.'; }
}

function drawPage(ch){
  const c=ch.length===1&&/[a-z]/i.test(ch)?ch:'a';
  const small=c===c.toLowerCase();
  const set=[...(small?'abcdefghijklmnopqrstuvwxyz':'ABCDEFGHIJKLMNOPQRSTUVWXYZ')];
  app.innerHTML=`<section class="card"><h1>Draw the letter “${c}”</h1>
   <div class="row">${set.map(x=>`<a class="btn ${x===c?'pink':'plain'}" href="#/draw/${x}">${x}</a>`).join('')}
   <a class="btn blue" href="#/draw/${small?c.toUpperCase():c.toLowerCase()}">Big / small</a></div></section>
   <section class="card" style="text-align:center"><div class="pad"></div><p id="result" style="font-size:2rem;min-height:1.4em"></p>
   <button class="blue" id="watch">▶ Watch</button> <button class="plain" id="clear">🧽 Clear</button> <button class="pink" id="check">⭐ Check</button></section>`;
  const pad=tracingPad($('.pad'),c);
  $('#watch').onclick=()=>pad.watch();
  $('#clear').onclick=()=>{pad.clear();$('#result').textContent='';};
  $('#check').onclick=()=>{
    const s=pad.score();
    $('#result').textContent=s?'⭐'.repeat(s)+(s===3?' Superb!':' Good try!'):'Trace over the purple letter 💜';
  };
}

function game(){
  const id=visit;
  const pool=Object.values(WORDS).filter(w=>w.word.length<=6);
  const w=pool[Math.floor(Math.random()*pool.length)];
  const mix=[...w.word].sort(()=>Math.random()-.5);
  if(mix.join('')===w.word) mix.reverse();
  let typed='';
  app.innerHTML=`<section class="card" style="text-align:center"><h1>Build the word</h1><p>⭐ Stars: <b id="stars">${store.get('stars',0)}</b></p>
   <div class="big">${w.emoji}</div><p>${w.meaning}</p><button class="blue" id="hear">🔊 Hear it</button>
   <div class="row" style="justify-content:center;margin:16px">${[...w.word].map(()=>'<span class="slot"></span>').join('')}</div>
   <div class="row" style="justify-content:center">${mix.map(c=>`<button class="key">${c}</button>`).join('')}</div>
   <p><button class="plain" id="undo">↩ Start again</button> <button class="pink" id="next">Next ➜</button></p></section>`;
  const paint=()=>$$('.slot').forEach((s,i)=>s.textContent=typed[i]||'');
  const reset=()=>{typed='';paint();$$('.key').forEach(k=>{k.disabled=false;k.style.opacity=1;});};
  $$('.key').forEach(k=>k.onclick=()=>{
    typed+=k.textContent; k.disabled=true; k.style.opacity=.3; paint();
    if(typed.length<w.word.length) return;
    if(typed===w.word){ const n=store.get('stars',0)+1; store.set('stars',n); $('#stars').textContent=n; $('#undo').disabled=true; toast('Shabash! You did it! 🎉'); say(w.word); }
    else { toast('Almost! Try again 💪'); setTimeout(()=>id===visit&&reset(),900); }
  });
  $('#undo').onclick=reset; $('#next').onclick=route; $('#hear').onclick=()=>say(w.word);
}

function talk(){
  const btn=(text,lang,cls)=>`<button class="${cls}" data-say="${text}" data-lang="${lang}">🔊 ${text}</button>`;
  const pairs=(title,rows)=>`<section class="card"><h2>${title}</h2><table><tr><th>🇺🇸 US</th><th>🇮🇳 India</th></tr>${rows.map(([a,b])=>`<tr><td>${btn(a,'en-US','plain')}</td><td>${btn(b,'en-IN','plain')}</td></tr>`).join('')}</table></section>`;
  app.innerHTML=`<h1>Same English, two styles</h1><div class="grid">${pairs('Spelling',SPELLINGS)}${pairs('Different words',SAYINGS)}</div>
   <section class="card"><h2>Friendly slang</h2><div class="grid">${SLANG.map(([p,l,m])=>`<div>${btn(p,l,l==='en-US'?'blue':'green')}<p>${l==='en-US'?'🇺🇸':'🇮🇳'} ${m}</p></div>`).join('')}</div></section>`;
  $$('[data-say]').forEach(b=>b.onclick=()=>{hush();say(b.dataset.say,b.dataset.lang);});
}

function parents(){
  app.innerHTML=`<section class="card"><h1>For grown-ups</h1>
   <label><input type="checkbox" id="photos" style="width:auto"> Show internet photos for new words</label>
   <p>The ${Object.keys(WORDS).length} picture words are hand-written for children. Other words come from free online services. A basic word filter is used, but it cannot catch everything, so please sit with younger children.</p>
   <p>Stars and this setting are saved only in this browser. Words you look up are sent to dictionaryapi.dev, MyMemory, Wikipedia and Datamuse.</p></section>`;
  $('#photos').checked=store.get('photos',false);
  $('#photos').onchange=e=>store.set('photos',e.target.checked);
}

const PAGES={'':home,word:wordPage,dictionary,draw:drawPage,game,talk,parents};
function route(){
  visit++; hush();
  let [,page='',arg='']=location.hash.split('/');
  try{arg=decodeURIComponent(arg);}catch{arg='';}
  (Object.hasOwn(PAGES,page)?PAGES[page]:home)(arg);
  $$('nav a',document).forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#/'+page));
  scrollTo(0,0);
}
document.getElementById('search').onsubmit=e=>{
  e.preventDefault();
  const q=document.getElementById('q'), w=clean(q.value);
  if(!w) return toast('Type an English word using letters.');
  q.value=''; location.hash='#/word/'+encodeURIComponent(w);
};
addEventListener('hashchange',route);
route();
