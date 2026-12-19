function toast(msg){
  const t=document.getElementById('toast'); t.textContent=msg; t.className='show';
  clearTimeout(toast.timer); toast.timer=setTimeout(()=>t.className='',3000);
}
function say(text, lang='en-IN', rate=.85){
  return new Promise(done=>{
    if(!('speechSynthesis' in window)){ toast('This browser cannot speak aloud.'); return done(); }
    const u=new SpeechSynthesisUtterance(text);
    const voices=speechSynthesis.getVoices();
    const voice=voices.find(v=>v.lang.replace('_','-')===lang);
    if(voice) u.voice=voice;
    else if(voices.length) toast(`No ${lang} voice on this device, using the closest one.`);
    u.lang=lang; u.rate=rate;
    const end=()=>{clearTimeout(guard);done();};
    const guard=setTimeout(done,4000); // some browsers never fire onend
    u.onend=u.onerror=end;
    speechSynthesis.speak(u);
  });
}
const hush = () => window.speechSynthesis && speechSynthesis.cancel();
