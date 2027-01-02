// The village's places (2027-01-02). AM asked that every building show what it
// is for. A child who can't read knows a place by its shape, so each building IS
// the thing played with inside: a birdhouse to listen, a paint pot to draw, a
// house of jigsaw pieces, a house of books, letter blocks to build words. Young
// children understand a symbol earlier when it looks like the real thing and has
// nothing extra on it, so every place has one idea and no sign.
//
// Each drawing stands with its foot at y = 92 and is about 190 wide.
(function (ns) {
  const K = ns.VillageKit, V = ns.VillageArt, A = ns.LettersArt;
  if (!K || !V || !A) return;
  const I = "#4a3620", { ink, line, shade, light, tuft, shrub, bloom, leaf, door, PINK, LILAC, CREAM, SUN } = K;
  const T = (x, y, k, b, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${b}</g>`;
  // Set by its ink, not its line, so a letter sits in the middle of its block.
  const ltr=(c,x,y,s,f=I)=>{const b=A.inkBox(c),w=(b.left-b.right)/2*s,h=(b.up-b.down)/2*s;return `<text x="${x+w}" y="${y+h}" text-anchor="middle" direction="rtl" font-family="'Amiri Quran',serif" font-size="${s}" fill="${f}" data-fit-box="${x},${y},${s*1.15},${s*1.15},${s*1.1}">${c}</text>`};
  const C={coral:['#ffa798','#ee806f'],red:['#ee806f','#c25a49'],sky:['#96ecff','#62cdf4'],blue:['#62cdf4','#3a8fc4'],gold:['#ffe49a','#f3c955'],sun:['#f3c955','#c69434'],lilac:['#e6d6f0','#b49fcf'],green:['#b7e779','#7fce54'],leaf:['#7fce54','#4e9677'],wood:['#c69434','#70501b'],cream:['#fffaf0','#e5dcc8']};
  const waves=(x,y,k,d=1)=>T(x,y,k,`<g transform="scale(${d} 1)"><path d="M0-10Q9 0 0 10M11-19Q27 0 11 19M22-28Q45 0 22 28" ${line(I,9)}/><path d="M0-10Q9 0 0 10M11-19Q27 0 11 19M22-28Q45 0 22 28" ${line('#fffdf7',4.5)}/></g>`);
  // a singing bird, beak open
  const bird=(x,y,k,d=1)=>T(x,y,k,`<g transform="scale(${d} 1)"><path d="M-28 10L-54 2L-50 18L-30 24Z" fill="#3a8fc4" ${ink(3)}/><path d="M-8 34V46M8 34V46M-14 46H-2M2 46H14" ${line(I,4)}/><path d="M-32 12Q-32-18-6-24Q2-44 24-38Q42-32 38-12Q40 34 2 36Q-28 36-32 12Z" fill="#62cdf4" ${ink(4)}/><path d="M36-8Q36 30 4 33Q20 20 20 2Q28 0 36-8Z" fill="#ffe49a"/><path d="M36-26L58-38L48-22L60-10L38-14Z" fill="#ffa06e" ${ink(3)}/><path d="M40-21L50-22L40-17Z" fill="#8a3a2d"/><circle cx="24" cy="-24" r="6.500" fill="#fffdf7" ${ink(2.4)}/><circle cx="26" cy="-24" r="3" fill="${I}"/><path d="M-22 6Q-6-8 12 4Q4 22-12 20Q-20 16-22 6Z" fill="#3a8fc4" ${ink(3)}/>${light('M-2-26Q4-34 12-35',3)}</g>`);
  const P='M-16-16H-6Q-10-27 0-27Q10-27 6-16H16V-6Q27-10 27 0Q27 10 16 6V16H-16V6Q-7 9-7 0Q-7-9-16-6Z';
const piece=(x,y,k,[c,d],r=0)=>T(x,y,k,`<path d="${P}" fill="${c}" ${ink(3)}/>${shade('M8-14H14.500V14.500H-2Q10 6 8-14Z',.45,d)}${light('M-10-10H-5',3)}`,r);
  const block=(x,y,s,c,[a,d],r=0)=>T(x,y,s/40,`<rect x="-20" y="-20" width="40" height="40" rx="7" fill="${a}" ${ink(3*40/s>3?3:3)}/>${shade('M12-18H17Q18.500-18 18.500-14V14Q18.500 18.500 14 18.500H-10Q14 14 12-18Z',.5,d)}<rect x="-13.500" y="-13.500" width="27" height="27" rx="5" fill="#fffdf7" ${ink(2)}/>${ltr(c,0,0,20)}`,r);
  const step=`<rect x="-36" y="85" width="72" height="9" rx="4.5" fill="#c9bda4" ${ink(3)}/><path d="M-29 88.5H-4" ${line('#fffdf7')}/>`;

  const listen=()=>`${V.shadow(4,90,70,11)}<path d="M-14 92V58H14V92Z" fill="#c69434" ${ink()}/><path d="M-66 62V-22L0-86L66-22V62Q66 70 58 70H-58Q-66 70-66 62Z" fill="#ffe49a" ${ink()}/>${shade('M44-38L64-20V62Q64 68 58 68H40Q56 20 44-38Z',.6,'#f3c955')}<path d="M-54 44H-30M30 52H54M-50-6H-40" ${line('#c69434',3)}/>
  <path d="M-86-16L0-100L86-16Q90-8 82-4Q76-2 72-6L0-76L-72-6Q-76-2-82-4Q-90-8-86-16Z" fill="#ee806f" ${ink()}/>${light('M-70-22L-8-82',5)}<circle cy="14" r="38" fill="#70501b" ${ink()}/><path d="M-36 4A38 38 0 0 1 36 4Q0-22-36 4Z" fill="#4a3620" opacity=".5"/>${bird(4,22,1.02)}<path d="M-46 56H46" ${line(I,11)}/><path d="M-46 56H46" ${line('#c69434',5)}/>${waves(78,-2,1.05)}${T(-44,92,1,tuft(0,0,1))}${shrub(48,92,.8,PINK)}`;
  const puzzle=()=>{const c=[[C.coral,C.blue,C.gold],[C.green,C.lilac,C.coral],[C.blue,null,C.green]];let h='';for(let y=0;y<3;y++)for(let x=0;x<3;x++){const q=c[y][x],X=(x-1)*52,Y=-38+y*52;if(q)h+=`<path d="M${X-26} ${Y-26}H${X+26}V${Y+26}H${X-26}Z" fill="${q[0]}" ${ink()}/>`;}
  const knob=(x,y,r,q)=>T(x,y,1,`<path d="M-7 2Q-14-16 0-16Q14-16 7 2Z" fill="${q[0]}" ${ink()}/><path d="M-7.500 1H7.500V5H-7.500Z" fill="${q[0]}"/>`,r);
  return `${V.shadow(4,94,92,11)}${h}${knob(-26,-38,90,C.coral)}${knob(26,-38,-90,C.gold)}${knob(-26,14,-90,C.lilac)}${knob(26,14,90,C.lilac)}${knob(-52,-12,0,C.green)}${knob(0,-12,180,C.blue)}${knob(52,-12,0,C.coral)}${knob(-52,40,180,C.green)}${knob(52,40,0,C.green)}${knob(0,-64,0,C.blue)}${knob(-78,14,-90,C.green)}${knob(78,-38,90,C.gold)}
  <path d="M-26 92V52Q-26 40-7 40Q-14 24 0 24Q14 24 7 40Q26 40 26 52V92Z" fill="#70501b" ${ink()}/><path d="M-15 91V62Q-15 50 0 50Q15 50 15 62V91Z" fill="#ffe49a"/>${light('M-70-54Q-68-58-62-58',4)}${light('M-20-54H-12',4)}${light('M34-54H42',4)}${piece(104,68,1.15,C.lilac,18)}${shrub(-92,94,.75,SUN)}`};
  const words=()=>`${V.shadow(4,92,88,11)}${block(-58,50,82,'ت',C.coral)}${block(58,50,82,'بَ',C.sky)}${block(0,-32,82,'يْ',C.gold,-3)}${T(0,8,.98,door({c:'#7fce54',d:'#4e9677'}))}${T(0,2,1,step)}${shrub(-102,93,.7,SUN)}${shrub(104,93,.7,PINK)}`;

  // A paint pot with a door, and the pencils and brush still standing in it.
  const pencil=(x,y,r,[c,d],h)=>T(x,y,1,`<path d="M-12 0V${-h}H12V0Z" fill="${c}" ${ink()}/>${shade(`M4-${h-2}H10.500V0H4Z`,.55,d)}<path d="M-12 ${-h}L0 ${-h-30}L12 ${-h}Q6 ${-h+6} 0 ${-h}Q-6 ${-h+6}-12 ${-h}Z" fill="#ffe49a" ${ink()}/><path d="M-5 ${-h-17}L0 ${-h-30}L5 ${-h-17}Z" fill="${d}" ${ink(2.4)}/>${light(`M-6-20V${-h+14}`,3)}`,r);
  const brush=(x,y,r)=>T(x,y,1,`<path d="M-6 0V-58H6V0Z" fill="#c69434" ${ink()}/><path d="M-10-54H10V-72H-10Z" fill="#e5dcc8" ${ink()}/><path d="M-11-72Q-20-92 2-112Q18-92 11-72Z" fill="#62cdf4" ${ink()}/><path d="M4-76Q12-88 3-106Q14-90 9-76Z" fill="#3a8fc4"/>${light('M-8-82Q-8-90-3-97',3)}<path d="M-7-63H4" ${line('#a89478')}/>`,r);
  const draw=()=>`${V.shadow(5,90,84,11)}${pencil(-34,0,-15,C.leaf,54)}${brush(36,2,16)}${pencil(0,0,1,C.red,76)}
  <path d="M-74-8L-62 82Q-61 90 0 90Q61 90 62 82L74-8Z" fill="#fffaf0" ${ink()}/>${shade('M48-4H72L60 82Q58 87 38 88Q54 40 48-4Z',1,'#e5dcc8')}
  <path d="M-76-8Q-76-22 0-22Q76-22 76-8V12Q74 24 66 22Q58 20 58 10Q56 0 48 2Q42 4 43 16V34Q42 44 34 44Q26 44 26 34V16Q25 6 16 8Q8 10 8 16Q4 24-4 20Q-10 16-10 10Q-14 2-22 6Q-28 10-28 22V26Q-29 36-37 36Q-45 36-45 26V14Q-47 6-54 8Q-58 10-59 18Q-62 26-69 22Q-76 18-76 8Z" fill="#f3c955" ${ink()}/>${shade('M34-19Q74-17 74-7V11Q73 21 67 20Q60 18 60 9Q57-3 47 0L38 2Q44-10 34-19Z',.6,'#c69434')}
  <path d="M-62-9Q-40-15 0-15Q40-15 62-9" ${line('#c69434',3)}/>${light('M-67 0V10',4)}${light('M-40 12V26',3)}${T(0,7,.95,door({c:'#62cdf4',d:'#3a8fc4'}))}${T(0,2,1,step)}
  <circle cx="-44" cy="56" r="8" fill="#ee806f"/><circle cx="-33" cy="66" r="4" fill="#ee806f"/><circle cx="46" cy="60" r="7" fill="#7fce54"/><circle cx="42" cy="72" r="3.500" fill="#7fce54"/>${shrub(-78,92,.75,PINK)}${shrub(78,92,.7,SUN)}`;

  // Big books in a pile make the walls; an open book is the roof.
  const tome=(x,y,w,h,[c,d])=>`<path d="M${x} ${y}H${x+w}Q${x+w-10} ${y+h/2} ${x+w} ${y+h}H${x}Q${x-12} ${y+h/2} ${x} ${y}Z" fill="${c}" ${ink()}/><path d="M${x+22} ${y+8}H${x+w-5}Q${x+w-13} ${y+h/2} ${x+w-5} ${y+h-8}H${x+22}Q${x+12} ${y+h/2} ${x+22} ${y+8}Z" fill="#fffdf7" ${ink(3)}/><path d="M${x+26} ${y+h*.4}H${x+w-12}M${x+26} ${y+h*.62}H${x+w-12}" ${line('#c9bda4')}/><path d="M${x+3} ${y+h-4}H${x+w-6}" ${line(d,3)}/>${light(`M${x+4} ${y+5}H${x+28}`,3)}`;
  const books=()=>`${V.shadow(5,90,88,11)}${tome(-72,46,146,44,C.blue)}${tome(-62,4,128,42,C.leaf)}
  <path d="M-98 4L-82-70Q-38-90 0-66Q38-90 82-70L98 4Q46-14 0 8Q-46-14-98 4Z" fill="#ee806f" ${ink()}/><path d="M-85-8L-72-68Q-34-80 0-58V-4Q-42-24-85-8ZM85-8L72-68Q34-80 0-58V-4Q42-24 85-8Z" fill="#fffdf7" ${ink(3)}/>${shade('M1.500-57Q16-67 32-70L36-19Q16-15 1.500-6Z',.9,'#e5dcc8')}<path d="M0-58V-4" ${line(I,3)}/>
  <path d="M-62-52Q-36-60-14-46M-66-37Q-38-46-14-32M-69-22Q-40-32-14-18" ${line('#c9bda4',4)}/>${T(45,-43,.8,`<circle r="17" fill="#f3c955" ${ink(3)}/><path d="M0-34V-24M0 24V34M-34 0H-24M24 0H34M-24-24L-17-17M17-17L24-24M-24 24L-17 17M17 17L24 24" ${line('#f3c955',6)}/>${light('M-9-5Q-7-10-2-11',3)}`)}
  ${T(0,8,.98,door({c:'#f3c955',d:'#c69434'}))}${T(0,2,1,step)}${shrub(-86,93,.75,LILAC)}${shrub(88,93,.75,PINK)}`;

  // The friends' bench with balloons tied to it: somebody to play with.
  const balloon=(x,y,[c,d],to)=>`<path d="M${x} ${y+24}Q${x+(to-x)*.2} ${(y+24)/2+4} ${to} 34" ${line(I,2.4)}/><path d="M${x-6} ${y+28}H${x+6}L${x} ${y+19}Z" fill="${d}" ${ink(2.4)}/><ellipse cx="${x}" cy="${y}" rx="20" ry="24" fill="${c}" ${ink()}/>${shade(`M${x+6} ${y-21}Q${x+26} ${y} ${x+4} ${y+21}Q${x+12} ${y} ${x+6} ${y-21}Z`,.6,d)}${light(`M${x-12} ${y-4}Q${x-11} ${y-13} ${x-4} ${y-16}`,4)}`;
  const bench=(chars,art)=>{const F=ns.LetterFriends?.FRIENDS||{},live=chars.filter((c)=>ns.GardenAnimals?.has?.(F[c]?.id)),two=(live.length?live:['ا']).slice(-2);
  // The friends sit here as themselves, whole, so they read from across the street.
  const seat=(x,c)=>{const real=ns.ThingToLetter?.art(c,100),svg=real||art(c);return svg.replace(/<svg [^>]*?viewBox="([^"]*)"[^>]*>/,(_,box)=>`<svg x="${x}" y="-58" width="104" height="104" viewBox="${box}" overflow="visible">`)};
  return `${V.shadow(4,90,98,11)}${balloon(-100,-58,C.coral,-84)}${balloon(-62,-84,C.gold,-84)}${balloon(-80,-44,C.sky,-84)}<path d="M-84 88V30" ${line(I,12)}/><path d="M-84 88V30" ${line('#a89478',5)}/><rect x="-66" y="52" width="18" height="40" rx="5" fill="#a89478" ${ink()}/><rect x="52" y="52" width="18" height="40" rx="5" fill="#a89478" ${ink()}/>
  ${two.map((c,k)=>seat(two.length>1?-64+k*78:-24,c)).join('')}<rect x="-92" y="38" width="188" height="20" rx="9" fill="#c69434" ${ink()}/>${shade('M50 40H92Q95 48 90 56H40Q50 50 50 40Z',.4,'#70501b')}<path d="M-82 44H20" ${line('#ffe49a',3)}/>${shrub(-96,94,.8,PINK)}${shrub(98,94,.8,LILAC)}`};

  // Today's practice: the morning sun, up on its stone.
  const daily=(done=false)=>{const ray=Array.from({length:12},(_,i)=>`<path d="M-11-48Q0-${i%2?74:84} 11-48Z" fill="${i%2?'#f3c955':'#ffa06e'}" ${ink(3)} transform="rotate(${i*30})"/>`).join('');
  return `${V.shadow(4,92,62,9)}<rect x="-54" y="78" width="108" height="15" rx="7" fill="#c9bda4" ${ink()}/><rect x="-42" y="64" width="84" height="16" rx="6" fill="#e5dcc8" ${ink()}/><path d="M-46 83H-14M-34 69H-6" ${line('#fffdf7',3)}/><path d="M-20 36Q-26 52-22 65H22Q26 52 20 36Z" fill="#fffaf0" ${ink()}/>${shade('M8 38H19Q24 52 20 63H8Z',1,'#e5dcc8')}
  <g transform="translate(0 -10)"><g class="vg-sway"><g>${ray}</g><circle r="50" fill="#f3c955" ${ink()}/>${shade('M24-42Q66-6 26 41Q8 50-10 47Q46 24 24-42Z',.45,'#c69434')}${light('M-36-14Q-31-32-15-37',6)}
  <g class="vg-awake"><ellipse cx="-17" cy="-5" rx="6" ry="8" fill="${I}"/><ellipse cx="17" cy="-5" rx="6" ry="8" fill="${I}"/><circle cx="-15" cy="-8" r="2.400" fill="#fffdf7"/><circle cx="19" cy="-8" r="2.400" fill="#fffdf7"/></g><g class="vg-asleep"><path d="M-24-5Q-17 4-10-5M10-5Q17 4 24-5" ${line(I,4)}/></g><circle cx="-31" cy="11" r="7.500" fill="#ffa798"/><circle cx="31" cy="11" r="7.500" fill="#ffa798"/><path d="M-14 11Q0 30 14 11Z" fill="#8a3a2d" ${ink(3)}/></g></g>
  ${done?`<circle cx="44" cy="62" r="17" fill="#7fce54" ${ink()}/><path d="M36 62L42 68L53 56" ${line('#fffaf0',5)}/>`:''}${tuft(-58,94)}${bloom(60,88,...PINK,4)}`};

  // The garden: three flowers as tall as a house, and a can watering them.
  const big=(x,y,[c,d],n,r,s=1,hub='#f3c955')=>`<path d="M${x} 62Q${x-5} ${(y+62)/2} ${x} ${y}" fill="none" ${ink(12)}/><path d="M${x} 62Q${x-5} ${(y+62)/2} ${x} ${y}" ${line('#4e9677',6)}/>${leaf(x-2,(y+62)/2+14,-52,2.6)}${leaf(x-2,(y+62)/2+4,50,2.6,'#b7e779')}${T(x,y,s,`${Array.from({length:n},(_,i)=>`<ellipse cy="-${r}" rx="${(r*2.1/n*1.45).toFixed(1)}" ry="${(r*.62).toFixed(1)}" fill="${i%2?c:d}" ${ink(3)} transform="rotate(${i*360/n})"/>`).join('')}<circle r="${r*.62}" fill="${hub}" ${ink(3)}/>${light(`M${-r*.35} ${-r*.1}Q${-r*.3} ${-r*.35} ${-r*.05} ${-r*.38}`,3)}`)}`;
  const garden=()=>`${V.shadow(4,92,92,11)}<path d="M-84 70Q-80 54 0 53Q80 54 84 70Z" fill="#70501b" ${ink()}/>${big(-50,-16,C.coral,8,24)}${big(4,-50,C.gold,10,28,1,'#a06a34')}<g transform="translate(-16 0)"><path d="M70 62Q66 40 70 14" fill="none" ${ink(11)}/><path d="M70 62Q66 40 70 14" ${line('#4e9677',5)}/>${leaf(68,46,-50,2.2)}${leaf(69,42,52,2.2,'#b7e779')}<path d="M48-22L59-8L70-28L81-8L92-22Q96 18 70 20Q44 18 48-22Z" fill="#e6d6f0" ${ink()}/>${shade('M82-10L90-18Q94 16 70 18Q86 8 82-10Z',.6,'#b49fcf')}${light('M54-8Q54 4 60 10',4)}</g>
  <rect x="-90" y="66" width="180" height="26" rx="6" fill="#c69434" ${ink()}/>${shade('M60 68H88V90H60Z',.4,'#70501b')}<path d="M-82 73H10" ${line('#ffe49a',3)}/><path d="M-30 68V90M30 68V90" ${line('#70501b',3)}/>
  ${T(114,62,1,`<path d="M-16-2Q-36-8-40-30" fill="none" ${ink(13)}/><path d="M-16-2Q-36-8-40-30" ${line('#62cdf4',6)}/><path d="M-54-29L-32-38L-29-31L-51-22Z" fill="#ffe49a" ${ink(3)}/><path d="M10-14Q34-20 32 6Q30 18 14 18" fill="none" ${ink(10)}/><path d="M10-14Q34-20 32 6Q30 18 14 18" ${line('#3a8fc4',4)}/><path d="M-18-16H16L20 29H-22Z" fill="#62cdf4" ${ink()}/>${shade('M6-14H14L18 27H8Z',.5,'#3a8fc4')}<ellipse cx="-1" cy="-16" rx="17" ry="5" fill="#3a8fc4" ${ink(3)}/>${light('M-12-4L-15 16',4)}`)}
  ${ns.GardenAdventureArt?.visitor?T(-88,-66,.6,ns.GardenAdventureArt.visitor('butterfly'),-10):''}${tuft(-96,94)}`;

  // `pet` is the cottage, as it was. Every name here is a place in GamePlaces.js.
  ns.VillagePlaces = { bench, listen, draw, pet: () => V.cottage(), daily, puzzle, books, words, garden };
  Object.assign(V, ns.VillagePlaces);
})(window.MiftahGame || (window.MiftahGame = {}));
