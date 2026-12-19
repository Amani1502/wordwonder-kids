// Stroke paths in a 100 x 150 box, in the order a child should write them
const STROKES = {};
(`a:M75 75C68 55 25 55 25 88C25 122 68 122 75 100;M75 60V115
b:M25 15V115;M25 75C38 52 78 55 78 88C78 122 38 122 25 100
c:M75 70C60 52 25 58 25 88C25 118 60 124 75 106
d:M75 75C62 52 22 55 22 88C22 122 62 122 75 100;M75 15V115
e:M25 88H75C75 50 25 52 25 88C25 120 60 124 75 106
f:M70 22C55 8 42 18 42 40V115;M22 62H64
g:M75 75C62 52 25 55 25 86C25 116 62 118 75 96;M75 60V125C75 150 40 150 28 137
h:M25 15V115;M25 78C40 52 75 55 75 82V115
i:M50 60V115;M50 38V40
j:M58 60V125C58 148 35 148 28 138;M58 38V40
k:M28 15V115;M70 60L28 92;M44 81L74 115
l:M50 15V103C50 113 56 117 64 113
m:M18 60V115;M18 76C28 54 50 55 50 80V115;M50 80C52 55 82 53 82 80V115
n:M25 60V115;M25 78C40 52 75 55 75 82V115
o:M50 60C15 60 15 116 50 116C85 116 85 60 50 60
p:M25 60V148;M25 75C38 52 78 55 78 87C78 120 38 120 25 100
q:M75 75C62 52 22 55 22 87C22 120 62 120 75 100;M75 60V148
r:M30 60V115;M30 80C40 60 60 56 74 66
s:M72 68C58 52 26 58 30 74C35 90 72 84 72 101C72 120 35 122 25 106
t:M45 28V102C45 117 60 118 70 110;M25 60H68
u:M25 60V95C25 122 65 122 75 100;M75 60V115
v:M22 60L50 115L78 60
w:M15 60L32 115L50 70L68 115L85 60
x:M25 60L75 115;M75 60L25 115
y:M25 60L52 112;M76 60L40 148
z:M25 60H75L25 115H75
A:M50 15L18 115;M50 15L82 115;M30 80H70
B:M25 15V115;M25 15C75 15 75 62 25 62;M25 62C85 62 85 115 25 115
C:M80 32C60 5 18 20 18 65C18 110 60 125 80 98
D:M25 15V115;M25 15C95 15 95 115 25 115
E:M28 15V115;M28 15H76;M28 65H68;M28 115H76
F:M28 15V115;M28 15H76;M28 65H68
G:M80 32C60 5 18 20 18 65C18 115 70 125 80 90V70H55
H:M24 15V115;M76 15V115;M24 65H76
I:M50 15V115;M30 15H70;M30 115H70
J:M68 15V90C68 122 30 122 25 95
K:M26 15V115;M76 15L26 72;M43 55L78 115
L:M28 15V115H76
M:M18 115V15L50 75L82 15V115
N:M24 115V15L76 115V15
O:M50 15C8 15 8 115 50 115C92 115 92 15 50 15
P:M26 15V115;M26 15C85 15 85 70 26 70
Q:M50 15C8 15 8 115 50 115C92 115 92 15 50 15;M60 90L84 122
R:M26 15V115;M26 15C85 15 85 70 26 70;M40 68L78 115
S:M76 30C60 8 22 15 24 40C28 68 78 58 78 90C78 120 35 125 20 98
T:M18 15H82;M50 15V115
U:M22 15V80C22 128 78 128 78 80V15
V:M18 15L50 115L82 15
W:M10 15L30 115L50 45L70 115L90 15
X:M22 15L78 115;M78 15L22 115
Y:M20 15L50 65L80 15;M50 65V115
Z:M22 15H78L22 115H78`).split('\n').forEach(l=>{const [k,v]=l.split(':');STROKES[k]=v.split(';')});

const GUIDES = '<path d="M5 60H95" stroke="#cfe0ff" stroke-dasharray="4 5"/><path d="M5 115H95" stroke="#ffb3cf"/>';
function letterSVG(ch, color='#7c35d4'){
  const paths = (STROKES[ch]||[]).map(d=>`<path class="ink" d="${d}" pathLength="1" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<svg viewBox="0 0 100 150" data-ch="${ch}" role="img" aria-label="letter ${ch}">${GUIDES}${paths}</svg>`;
}

// Draws each stroke one after another; resolves when done
async function animateLetter(svg){
  const paths = [...svg.querySelectorAll('.ink')];
  paths.forEach(p=>p.style.opacity=0);
  for (const p of paths){
    p.style.opacity=1;
    if (!p.animate) continue;
    p.style.strokeDasharray='1 2';
    await p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:550,fill:'backwards'}).finished.catch(()=>{});
    p.style.strokeDasharray='';
  }
}

// Finger / mouse tracing over a faint letter
function tracingPad(box, ch){
  box.innerHTML = letterSVG(ch,'#e3d6ff') + '<canvas width="300" height="450"></canvas>';
  const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
  let points=[], last=null;
  const pos = e => { const r=canvas.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*150]; };
  const draw = (a,b) => { ctx.strokeStyle='#d6247f'; ctx.lineWidth=24; ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(a[0]*3,a[1]*3); ctx.lineTo(b[0]*3,b[1]*3); ctx.stroke(); };
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); last=pos(e); points.push(last); draw(last,last); };
  canvas.onpointermove = e => {
    if(!last) return;
    const p=pos(e), n=Math.ceil(Math.hypot(p[0]-last[0],p[1]-last[1])/3);
    for(let i=1;i<=n;i++) points.push([last[0]+(p[0]-last[0])*i/n, last[1]+(p[1]-last[1])*i/n]);
    draw(last,p); last=p;
  };
  canvas.onpointerup = canvas.onpointercancel = () => last=null;
  return {
    clear(){ points=[]; ctx.clearRect(0,0,300,450); },
    watch(){ animateLetter(box.querySelector('svg')); },
    score(){
      const target=[];
      box.querySelectorAll('.ink').forEach(p=>{
        // getPointAtLength works in real units, so drop pathLength while measuring
        p.removeAttribute('pathLength');
        const len=p.getTotalLength();
        for(let s=0;s<=len;s+=4){const q=p.getPointAtLength(s);target.push([q.x,q.y]);}
        p.setAttribute('pathLength','1');
      });
      if(!points.length||!target.length) return 0;
      const near=(p,list)=>list.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<11);
      const covered=target.filter(t=>near(t,points)).length/target.length;
      const neat=points.filter(p=>near(p,target)).length/points.length;
      const s=Math.min(covered,neat);
      return s>.85?3:s>.65?2:s>.4?1:0;
    }
  };
}
