// Free web services, no keys needed
const store = {
  get(k,fallback){ try{ return JSON.parse(localStorage.getItem('ww_'+k)) ?? fallback; }catch{ return fallback; } },
  set(k,v){ try{ localStorage.setItem('ww_'+k, JSON.stringify(v)); }catch{} }
};
async function getJSON(url){
  const c=new AbortController(), t=setTimeout(()=>c.abort(),8000);
  try{
    const r=await fetch(url,{signal:c.signal});
    if(r.status===404) return null;
    if(!r.ok) throw new Error(r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
const enc = encodeURIComponent;

async function lookup(word){
  const data=await getJSON('https://api.dictionaryapi.dev/api/v2/entries/en/'+enc(word));
  if(!data) return null;
  const meanings=data.flatMap(e=>e.meanings||[])
    .map(m=>({part:m.partOfSpeech, defs:(m.definitions||[]).filter(d=>!BLOCKED.test(d.definition+' '+(d.example||'')))}))
    .filter(m=>m.defs.length);
  const audio=data.flatMap(e=>e.phonetics||[]).find(p=>/-us\.mp3$/.test(p.audio||''));
  return {meanings, phonetic:data[0].phonetic||'', audio:audio?.audio};
}
async function toHindi(text){
  const d=await getJSON(`https://api.mymemory.translated.net/get?q=${enc(text.slice(0,450))}&langpair=en|hi`);
  const out=d?.responseStatus==200 ? d.responseData.translatedText : '';
  return /[ऀ-ॿ]/.test(out) ? out : '';
}
async function photoFor(title){
  const d=await getJSON('https://en.wikipedia.org/api/rest_v1/page/summary/'+enc(title));
  if(!d?.thumbnail || d.type==='disambiguation' || BLOCKED.test((d.description||'')+' '+(d.extract||''))) return null;
  return {src:d.thumbnail.source, page:d.content_urls?.desktop?.page};
}
async function wordsStarting(letter){
  const d=await getJSON(`https://api.datamuse.com/words?sp=${letter}*&md=f&max=400`);
  return (d||[]).map(x=>x.word).filter(w=>/^[a-z]{3,12}$/.test(w)&&!BLOCKED.test(w)).slice(0,200).sort();
}
async function suggest(word){
  const d=await getJSON('https://api.datamuse.com/sug?max=6&s='+enc(word));
  return (d||[]).map(x=>x.word).filter(w=>w!==word&&!BLOCKED.test(w));
}
