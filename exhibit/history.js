import { periods } from './assets/region/history.js';

const labels = [
  ['两汉','踞织群像',''],['唐宋','南诏丝锦','五色衣着'],['元明','滇南锦种','干崖贡锦'],['清代','方志用料','德宏筒裙'],
  ['1934–55','机器纺织','遮放藏品'],['1970–95','机具收藏','图样交流'],['2006–18','染织入录','傣锦传习'],['2024–26','跨省联展','伦敦工艺周']
];
const tracks = ['云南织造背景','傣锦与傣族服饰'];
const icon = `<svg aria-hidden="true" viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="currentColor" fill-rule="evenodd" d="M14 0h4v4h4v4h4v4h4v8h-4v4h-4v4h-4v4h-4v-4h-4v-4H6v-4H2v-8h4V8h4V4h4z M14 6v4h-4v4H6v4h4v4h4v4h4v-4h4v-4h4v-4h-4v-4h-4V6z M13 13h6v6h-6z"/></svg>`;
export function renderHistory(root) {
  let active=2, pos=[0,1];
  root.innerHTML=`<section class="hs-view"><header><div class="chapter-sign"><span class="sign-mark" aria-hidden="true">史</span><div><small>HISTORY</small><h1 class="pixel">织造沿革</h1></div></div><a href="#origin">当代传习纪事 ↗</a></header>
  <div class="hs-band"><div class="hs-key">${tracks.map(t=>`<span>${t}</span>`).join('')}</div><div class="hs-scroll"><div class="hs-axis">${labels.map(([era,upper,lower],i)=>`<button data-time="${i}" aria-label="${era} ${upper} ${lower}"><span>${upper}</span><i>${icon}</i><b>${era}</b><i class="${lower?'':'hs-empty'}">${lower?icon:''}</i><span>${lower||'—'}</span></button>`).join('')}</div></div></div>
  <div class="hs-selection"><strong aria-live="polite"></strong><div><button data-skip="-1" aria-label="上一时期">←</button><output></output><button data-skip="1" aria-label="下一时期">→</button></div></div>
  <div class="hs-stories">${tracks.map((t,j)=>`<article><div><small>${t}</small><nav aria-label="${t}事件"></nav></div><div class="hs-text" aria-live="polite"></div></article>`).join('')}</div></section>`;
  const view=root.querySelector('.hs-view'), scroller=view.querySelector('.hs-scroll');
  function story(j){
    const events=periods[active][1+j],article=view.querySelectorAll('article')[j];
    article.querySelector('nav').innerHTML=events.length>1?events.map((e,k)=>`<button data-track="${j}" data-event="${k}" aria-label="${e[0]} ${e[1]}" aria-pressed="${k===pos[j]}">${e[0]}</button>`).join(''):'';
    const event=events[pos[j]];
    const box=article.querySelector('.hs-text');
    box.innerHTML=event?`<h2><em>${event[0]}</em>${event[1]}</h2><p>${event[2]}</p>${event[3].map(([title,url])=>url?`<a target="_blank" rel="noopener noreferrer" href="${url}">${title} ↗</a>`:`<cite>${title}</cite>`).join('')}`:'<h2>从古滇织机看起</h2><p>这一时期的器物记录了云南的织造活动。沿时间轴向后，可对照傣族服饰记述与傣锦实物。</p>';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) box.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350});
  }
  function draw(){
    view.querySelectorAll('[data-time]').forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
    const current=view.querySelector(`[data-time="${active}"]`);
    scroller.scrollTo({left:current.offsetLeft+(current.offsetWidth-scroller.clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    view.querySelector('strong').textContent=periods[active][0];
    view.querySelector('output').textContent=`0${active+1} / 08`;
    story(0); story(1);
  }
  view.onclick=e=>{
    const b=e.target.closest('button'); if(!b)return;
    const {track,event,time,skip}=b.dataset;
    if(track!==undefined){pos[+track]=+event;story(+track);view.querySelector(`[data-track="${track}"][data-event="${event}"]`).focus({preventScroll:true});return;}
    active=time!==undefined?+time:(active+Number(skip)+periods.length)%periods.length;
    pos=[0,active===2?1:0];draw();
  };
  draw();
}
