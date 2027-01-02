import { groups,items,sources } from './assets/uses/records.js';
import { glyph,textileDefs } from './assets/uses/glyphs.js?v=threads';
import { readings } from './assets/craft/readings.js';

const pad=n=>String(n).padStart(2,'0');
const members=groups.map((_,g)=>items.filter(item=>item.group===g));
const products=sources.map(s=>items.filter(item=>item.refs.includes(s.id)));
const share=n=>Number((100*n/items.length).toFixed(2))+'%';

function paths(portrait){
  // Keep each product on its warp and fan out the references into parallel threads.
  const point=(u,v)=>portrait?v+' '+u:u+' '+v;
  const ends=sources.map(()=>0);
  const bundles=items.map((item,i)=>item.refs.map((id,r)=>{
    const s=sources.findIndex(o=>o.id===id);
    const a=(i+.5)*100+(r-(item.refs.length-1)/2)*25;
    const b=(s+.5)*400+(ends[s]++-(products[s].length-1)/2)*26;
    const lines=Array.from({length:7},(_,k)=>{
      const dx=2.6*(k-3);
      return 'M'+point(a+dx,0)+'C'+point(a+dx,245)+' '+point(b+dx,235)+' '+point(b+dx,480);
    }).join('');
    return '<path d="'+lines+'" data-from="'+i+'" data-to="'+s+'" pathLength="1400"><title>'+item.name+' · '+sources[s].name+'</title></path>';
  }).join('')).join('');
  const size=portrait?'480 1600':'1600 480';
  return '<svg class="use-flow '+(portrait?'vertical':'wide')+'" aria-hidden="true" viewBox="0 0 '+size+'" preserveAspectRatio="none"><g>'+bundles+'</g><g class="use-picked"></g></svg>';
}

function imageFor(i){
  if(i===0)return '<img src="./assets/uses/bag.webp" alt="原站调研照片中的傣锦挎包">';
  if(items[i]?.name==='被面')return '<img src="./assets/collection/museum-214.png" alt="云南民族博物馆藏耿马织锦被面">';
  return glyph(i);
}
function examples(item) {
  const samples=readings.filter(r=>r.purpose.split('、').includes(item.name));
  if(!samples.length)return '';
  const widths=samples.map(r=>r.width);
  if(samples.length===1)return '实测的'+samples[0].place+samples[0].design+'锦可做'+item.name+'，幅宽 '+widths[0]+' 厘米。';
  return '六件实测样本中，'+samples.length+' 件可做被面，幅宽 '+Math.min(...widths)+' 至 '+Math.max(...widths)+' 厘米。';
}

export function renderUses(root){
  root.innerHTML=`<article class="use-page">
    ${textileDefs}
    <header class="use-head">
      <span class="use-glyph pixel" aria-hidden="true">用</span>
      <div><p lang="en">BROCADE IN USE</p><h1 class="pixel">织锦用途</h1></div>
      <div class="use-total"><strong class="pixel">${items.length}</strong><span>种制品<br>${sources.length} 份文献 · ${products.flat().length} 条记载</span></div>
    </header>
    <section class="use-figure" aria-label="三类制品与四份文献的对应关系">
      <div class="use-groups" role="group" aria-label="用途分类">
        ${groups.map(({name},g)=>`<button type="button" data-group="${g}" aria-label="${name}，${members[g].length} 种，占 ${share(members[g].length)}">
          <span>${name}</span><b>${members[g].length}</b><small>${share(members[g].length)}</small></button>`).join('')}
      </div>
      <div class="use-items" role="group" aria-label="制品名称">
        ${items.map(({name},i)=>`<button type="button" data-item="${i}">${glyph(i)}<span>${name}</span></button>`).join('')}
      </div>
      <div class="use-threads">${paths(false)}${paths(true)}</div>
      <div class="use-sources" role="group" aria-label="记载制品的文献">
        ${sources.map(({name},s)=>`<button type="button" data-source="${s}"><span>${name}</span><small>${products[s].length} 种</small></button>`).join('')}
      </div>
    </section>
    <section class="use-read" aria-label="选中内容">
      <div class="use-info" aria-live="polite"></div>
      <div class="use-arrows">
        <button type="button" class="use-play"><span></span></button>
        <button type="button" data-step="-1" aria-label="上一种制品">←</button>
        <output></output>
        <button type="button" data-step="1" aria-label="下一种制品">→</button>
      </div>
    </section>
  </article>`;
  const host=root.querySelector('.use-page');
  const all=s=>[...host.querySelectorAll(s)];
  const info=host.querySelector('.use-info');
  const count=host.querySelector('output');
  const play=host.querySelector('.use-play');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const interval=5000;
  const drawer=document.querySelector('.chapter-drawer');
  let playing=false,timer;
  let index=0, selected='item';
  const matched=(kind,k,i,j)=>kind==='group'?items[i].group===k:kind==='item'?i===k:j===k;
  function trace(kind,k){
    const from=new Set(),to=new Set(),belong=new Set();
    for(const svg of all('.use-flow')){
      const picked=svg.querySelector('.use-picked');
      picked.replaceChildren();
      for (const path of svg.firstElementChild.children){
        const i=Number(path.dataset.from),j=Number(path.dataset.to);
        if(!matched(kind,k,i,j))continue;
        from.add(i);to.add(j);belong.add(items[i].group);
        picked.appendChild(path.cloneNode());
      }
    }
    for(const [sel,set] of [['item',from],['source',to],['group',belong]]){
      all('[data-'+sel+']').forEach((button,i)=>{
        button.classList.toggle('lit',set.has(i));
        button.setAttribute('aria-pressed',String(kind===sel&&i===k));
      });
    }
  }

  function select(kind,k){
    index=k;selected=kind;
    const rows=kind==='item'?items:kind==='group'?groups:sources;
    const record=rows[k],item=kind==='item';
    const list=item?[record]:kind==='group'?members[k]:products[k];
    const ids=kind==='source'?[record.id]:[...new Set(list.flatMap(it=>it.refs))];
    const original=ids.map(id=>{
      const s=sources.find(o=>o.id===id);
      return '<a href="'+s.url+'" target="_blank" rel="noopener noreferrer">'+s.name+' ↗</a>';
    });
    const sample=item?examples(record):'';
    const more=sample?'<a href="#craft">织物实测 ↗</a>':'';
    const object=record.name==='被面'?'<a href="#collection">馆藏被面 ↗</a>':'';
    const lead=item?groups[record.group].name:kind==='group'?list.length+' 种制品 · '+share(list.length):'文献 · 收录 '+list.length+' 种';
    const icon=item?imageFor(k):'<b class="pixel">'+list.length+'</b>';
    info.innerHTML=`<div class="use-thumb">${icon}</div>
      <div class="use-selected"><small>${lead}</small><h2 class="pixel">${record.name}</h2></div>
      <div class="use-story"><p>${record.detail}${sample}</p><div>${original.join('')}${more}${object}</div></div>`;
    count.textContent=pad(k+1)+' / '+pad(rows.length);
    const unit=item?'制品':kind==='group'?'用途':'文献';
    all('[data-step]').forEach(b=>b.setAttribute('aria-label',(b.dataset.step==='1'?'下一':'上一')+unit));
    trace(kind,k);
  }

  function step(n){
    const total=selected==='item'?items.length:selected==='group'?groups.length:sources.length;
    select(selected,(index+n+total)%total);
  }

  // Suspend behind the menu and in background tabs. Resume with a full reading interval.
  function schedule(){
    clearTimeout(timer);
    count.firstElementChild?.remove();
    if(!playing||document.hidden||drawer?.open||!host.isConnected)return;
    const progress=document.createElement('i');
    progress.style.animationDuration=interval+'ms';
    count.append(progress);
    timer=setTimeout(()=>{
      step(1);
      schedule();
    },interval);
  }
  function setPlaying(on){
    playing=on;
    play.dataset.playing=String(on);
    play.title=on?'暂停轮播':'自动轮播';
    play.firstElementChild.textContent=on?'暂停':'播放';
    play.setAttribute('aria-label',play.title);
    info.setAttribute('aria-live',on?'off':'polite');
    count.setAttribute('aria-live',on?'off':'polite');
    if(on&&selected!=='item'){
      const list=selected==='group'?members[index]:products[index];
      select('item',items.indexOf(list[0]));
    }
    schedule();
  }
  function pause(){if(playing)setPlaying(false);}
  const observer=new MutationObserver(()=>{
    if(host.isConnected)return schedule();
    clearTimeout(timer);
    observer.disconnect();
    motion.removeEventListener('change',pause);
    document.removeEventListener('visibilitychange',schedule);
  });
  observer.observe(root,{childList:true});
  if(drawer)observer.observe(drawer,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',pause);
  host.addEventListener('focusin',e=>{if(e.target!==play)pause();});
  host.onclick=e=>{
    if(e.target.closest('.use-play'))return setPlaying(!playing);
    if(e.target.closest('button,a,[data-from]'))pause();
    const link=e.target.closest('[data-from]');
    if(link)return select('item',Number(link.dataset.from));
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.step)return step(Number(b.dataset.step));
    const kind=Object.keys(b.dataset)[0];
    if(['group','item','source'].includes(kind))select(kind,Number(b.dataset[kind]));
  };
  const threads=host.querySelector('.use-threads');
  threads.onpointerover=e=>{
    if(e.pointerType!=='mouse')return;
    const link=e.target.closest('[data-from]');
    if(link)host.querySelector('[data-item="'+link.dataset.from+'"]').classList.add('use-hover');
  };
  threads.onpointerout=()=>host.querySelector('.use-hover')?.classList.remove('use-hover');
  host.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();pause();step(e.key==='ArrowRight'?1:-1);
      if(e.target.closest('.use-figure'))host.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    }
  };
  select('item',0);
  setPlaying(!motion.matches);
}
