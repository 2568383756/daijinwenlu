import { patterns, palette } from './assets/archive/records.js';

const categories=['几何','植物','动物','建筑','文字'];
const groups=categories.map(name=>patterns.filter(p=>p.category===name));
const all=groups.flat();
const colors={red:'红',orange_gold:'橙金',yellow_green:'黄绿',teal:'青',blue:'蓝',purple:'紫',magenta:'品红',no_stable_color:'未归类'};
const featured=['GEO-055','BOT-004','ANI-016','ARC-003','TXT-002'];
const n=all.length;
const turn=Math.PI*2;
const point=(a,r)=>[400+Math.sin(a)*r,400-Math.cos(a)*r].map(v=>v.toFixed(2)).join(' ');
const motifPath='./assets/archive/thumbs/';
const format=p=>(p*100).toFixed(1)+'%';
let remembered=all.findIndex(p=>p.id==='DJ-GEO-055');

function ring(){
  let offset=0;
  const arcs=groups.map((list,i)=>{
    const a=offset/n*turn+.009;
    offset+=list.length;
    const b=offset/n*turn-.009;
    return `<path class="ring-arc" data-sector="${i}" d="M${point(a,220)} A220 220 0 ${b-a>Math.PI?1:0} 1 ${point(b,220)}"/>`;
  });
  const threads=all.map((p,i)=>{
    const a=(i+.5)/n*turn;
    const r=239+105*p.chromaticPixelRatio;
    return `<g data-thread="${i}" aria-hidden="true" style="--delay:${i*4}ms;--thread:${palette[p.dominant]||'#83847d'}">
      <path class="thread-hit" d="M${point(a,218)}L${point(a,358)}"/>
      <path class="thread-fiber" d="M${point(a,239)}L${point(a,r)}"/>
      <path class="thread-swatch" d="M${point(a,r+5)}L${point(a,r+13)}"/>
    </g>`;
  }).join('');
  const ticks=Array.from({length:n},(_,i)=>{
    const a=i/n*turn;
    const label=i%10===0?`<text x="0" y="-380" transform="translate(400 400) rotate(${360*i/n})">${String(i||n).padStart(3,'0')}</text>`:'';
    return `<path d="M${point(a,361)}L${point(a,i%10===0?373:365)}"/>`+label;
  }).join('');
  return `<svg class="atlas-wheel" viewBox="0 0 800 800" role="group" aria-label="依题材排列的 130 个纹样。每条线代表一幅，线长表示彩色像素占比，线端显示主色。">
    <g class="wheel-grid"><circle cx="400" cy="400" r="239"/><circle cx="400" cy="400" r="291.5"/><circle cx="400" cy="400" r="344"/></g>
    <g class="wheel-ticks">${ticks}</g>${arcs.join('')}${threads}
    <g class="atlas-needle"><path d="M400 188V33"/><path d="M393 37L400 28L407 37L400 46Z"/></g>
    <g class="wheel-rim"><circle cx="400" cy="400" r="207"/><circle cx="400" cy="400" r="197"/></g>
    </svg>`;
}

export function renderHome(root){
  root.innerHTML=`<article class="atlas-home">
    <section class="atlas-intro">
      <div class="atlas-heading"><h1>傣锦织谱</h1><p class="en-title">Dai Brocade Atlas</p><p class="subtitle">从织造结构到社会生活</p></div>
      <div class="atlas-index"><div class="atlas-count"><strong>130</strong><span>幅纹样<br>五类题材</span></div>
      ${groups.map((group,i)=>`<button class="atlas-topic" data-topic="${i}" aria-pressed="false"><span>${categories[i]}</span><i><b style="width:${group.length/groups[0].length*100}%"></b></i><strong>${group.length}</strong><small>${format(group.length/n)}</small></button>`).join('')}</div>
    </section>
    <figure class="atlas-wheel-wrap"><div class="wheel-square">
      ${ring()}
      <a class="wheel-picture" href="#pattern" aria-label="打开当前纹样原图"><img alt=""><span>查看原图 ↗</span></a>
    </div><figcaption><span class="key-fiber"></span>线长 · 彩色像素占比　<span class="key-tip"></span>线端 · 主色</figcaption></figure>
    <section class="atlas-focus" aria-label="当前纹样">
      <div class="focus-meta"><small class="focus-id"></small><div class="focus-pager"><button data-move="-1" aria-label="上一幅纹样">←</button><button data-move="1" aria-label="下一幅纹样">→</button></div></div>
      <h2 class="focus-title"></h2>
      <div class="focus-shares"><p>彩色像素中的色系构成</p><div class="focus-strip"></div><div class="focus-palette"></div></div>
      <dl class="focus-stats"><div><dt>彩色像素占比</dt><dd></dd></div><div><dt>主色系</dt><dd></dd></div></dl>
      <a class="category-link"></a>
    </section>
    <nav class="atlas-links" aria-label="专题"><a href="#place">地域图谱 ↗</a><a href="#craft">织造实测 ↗</a><a href="#pattern">配色关系 ↗</a></nav>
    <p class="lettering-label" aria-live="polite" data-live></p></article>`;
  const box=root.querySelector('.atlas-home');
  const find=s=>box.querySelector(s);
  const img=find('.wheel-picture img');
  const selectedLine=find('.atlas-needle');
  let angle=0, selected=-1, preview=-1;
  function show(index,save=false){
    if(save){remembered=index;selected=index;}
    if(save)find('[data-live]').textContent=all[index].id+'，'+all[index].category+'，彩色像素占比'+format(all[index].chromaticPixelRatio);
    if(index===preview)return;
    const p=all[index], groupIndex=categories.indexOf(p.category);
    const degrees=(index+.5)*360/n;
    angle+=((degrees-angle+540)%360+360)%360-180;
    selectedLine.style.transform='rotate('+angle+'deg)';
    box.querySelector('[data-thread].is-active')?.classList.remove('is-active');
    box.querySelector('[data-thread="'+index+'"]').classList.add('is-active');
    box.querySelectorAll('[data-sector]').forEach((el,i)=>el.classList.toggle('is-active',i===groupIndex));
    box.querySelectorAll('[data-topic]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===groupIndex)));
    find('.focus-id').textContent=p.id;
    find('.focus-title').textContent=p.category+'纹样';
    img.src=motifPath+p.id+'.webp'; img.alt=p.category+'纹样 '+p.id;
    find('.wheel-picture').href='#pattern?id='+p.id;
    const shares=Object.entries(p.colorShares).filter(([,v])=>v>.0005).sort((a,b)=>b[1]-a[1]);
    find('.focus-strip').innerHTML=shares.map(([key,value])=>`<i style="flex:${value};background:${palette[key]}" title="${colors[key]} ${format(value)}"></i>`).join('');
    find('.focus-palette').textContent=shares.length?shares.slice(0,2).map(([k,v])=>colors[k]+' '+format(v)).join('　'):'以中性色为主';
    const [pct,dominant]=box.querySelectorAll('dd');
    pct.textContent=format(p.chromaticPixelRatio);
    dominant.textContent=colors[p.dominant];
    find('.category-link').textContent='查看'+groups[groupIndex].length+'幅'+p.category+'纹样 ↗';
    find('.category-link').href='#pattern?category='+encodeURIComponent(p.category);
    preview=index;
  }
  box.querySelectorAll('[data-topic]').forEach((el,i)=>el.onclick=()=>show(all.findIndex(p=>p.id==='DJ-'+featured[i]),true));
  const move=step=>show((selected+step+n)%n,true);
  box.querySelectorAll('[data-move]').forEach(el=>el.onclick=()=>move(Number(el.dataset.move)));
  const wheel=find('.atlas-wheel');
  function pick(event,commit){
    const bounds=wheel.getBoundingClientRect();
    const x=(event.clientX-bounds.left)/bounds.width-.5;
    const y=(event.clientY-bounds.top)/bounds.height-.5;
    const radius=Math.hypot(x,y);
    if(radius<.257||radius>.472)return;
    const index=Math.floor(((Math.atan2(x,-y)+turn)%turn)/turn*n);
    show(index,commit);
  }
  wheel.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')pick(e,false);});
  wheel.addEventListener('click',e=>pick(e,true));
  wheel.addEventListener('pointerleave',()=>show(selected));
  box.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();move(e.key==='ArrowRight'?1:-1);
    }
  };
  show(remembered,true);
}
