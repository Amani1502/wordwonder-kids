// Original WordWonder friends and sky scene, drawn in SVG
const eyes = (x,y,d) => [x-d,x+d].map(cx=>`<circle cx="${cx}" cy="${y}" r="7" fill="#24164f"/><circle cx="${cx+2}" cy="${y-2}" r="2.5" fill="#fff"/>`).join('');
const smile = (x,y) => `<path d="M${x-10} ${y}q10 12 20 0" stroke="#24164f" stroke-width="3" fill="none" stroke-linecap="round"/>`;

const FRIENDS = {
  elephant: `<ellipse cx="18" cy="48" rx="28" ry="34" fill="#8fa8ee"/><ellipse cx="102" cy="48" rx="28" ry="34" fill="#8fa8ee"/><ellipse cx="60" cy="106" rx="34" ry="30" fill="#a9bdf7"/><circle cx="60" cy="52" r="40" fill="#a9bdf7"/>${eyes(60,45,16)}<path d="M60 56q-4 34 18 30" stroke="#8fa8ee" stroke-width="14" fill="none" stroke-linecap="round"/>`,
  star: `<path d="M60 5l17 36 39 5-29 27 8 40-35-20-35 20 8-40L4 46l39-5z" fill="#ffd23f" stroke="#f5a300" stroke-width="4" stroke-linejoin="round"/>${eyes(60,61,13)}${smile(60,76)}`,
  turtle: `<ellipse cx="60" cy="100" rx="52" ry="34" fill="#1f9e8a"/><path d="M25 100l20-22h30l20 22-20 20H45z" fill="#5fd3b5"/><circle cx="60" cy="48" r="34" fill="#8be0a4"/>${eyes(60,43,13)}${smile(60,60)}`
};
const friend = (name,x,y,s=1,delay=0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="float" style="animation-delay:-${delay}s">${FRIENDS[name]}</g></g>`;

function island(x,y,emoji,label,href,delay){
  return `<a href="${href}"><g transform="translate(${x} ${y})"><g class="float" style="animation-delay:-${delay}s">
  <path d="M-72 0Q-40 85 0 78Q45 80 72 0Z" fill="#b98a68"/><ellipse rx="76" ry="20" fill="#72c95a"/>
  <text y="0" font-size="52" text-anchor="middle">${emoji}</text>
  <rect x="-68" y="-86" width="136" height="30" rx="15" fill="#fff"/><text y="-65" font-size="17" font-weight="800" text-anchor="middle" fill="#1c1466">${label}</text></g></g></a>`;
}

const SCENE = `<svg class="scene" viewBox="0 0 620 480" aria-label="Floating word islands with friends">
${['#ff8fb1','#ffc46b','#fff08a','#9be58d','#8cc8ff','#c3a0ff'].map((c,i)=>`<path d="M${40+i*12} 300A${270-i*12} ${270-i*12} 0 0 1 ${580-i*12} 300" fill="none" stroke="${c}" stroke-width="12" opacity=".75"/>`).join('')}
${island(110,150,'🔤','Letter Land','#/draw',0)}${island(315,110,'📖','Word Forest','#/dictionary',2)}${island(510,160,'🎮','Game Castle','#/game',1)}
<g fill="#fff">${[[95,420,55],[185,412,62],[315,405,70],[440,412,62],[525,420,55]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
${friend('elephant',90,285,1.15,1)}${friend('star',250,250,1.35,0)}${friend('turtle',440,295,1.15,2)}
</svg>`;
