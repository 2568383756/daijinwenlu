import { patterns } from './assets/archive/records.js';

const categories = ['几何','植物','动物','建筑','文字'];
const grouped = categories.map(name=>patterns.filter(p=>p.category===name));
const specimens = ['055','035','051'];
const ink = ['#d4d4ce','#b6b6b1','#969690','#767670','#62625e'];
const point = (angle,r) => [360+Math.sin(angle)*r,360-Math.cos(angle)*r];
const pos = (angle,r) => point(angle,r).map(n=>n.toFixed(2)).join(' ');
const tau = Math.PI*2;

function spectrum() {
  let first=0;
  return grouped.map((rows,index)=>{
    const begin=first; first+=rows.length;
    const a=begin/patterns.length*tau+.007, b=first/patterns.length*tau-.007;
    const arc='M'+pos(a,174)+' A174 174 0 '+(b-a>Math.PI?1:0)+' 1 '+pos(b,174);
    const bars=rows.map((row,i)=>{
      const angle=(begin+i+.5)/patterns.length*tau;
      return '<path d="M'+pos(angle,185)+' L'+pos(angle,190+103*row.chromaticPixelRatio)+'"/>';
    }).join('');
    return `<g class="field-group" data-sector="${index}" tabindex="0" role="button" aria-label="${categories[index]}，${rows.length}幅" style="--group-ink:${ink[index]}">
      <title>${categories[index]} · ${rows.length} 幅</title>
      <path class="field-hit" d="M${pos(a,235)} A235 235 0 ${b-a>Math.PI?1:0} 1 ${pos(b,235)}"/>
      <path class="field-segment" d="${arc}"/><g class="field-bars">${bars}</g></g>`;
  }).join('');
}

export function renderHome(root) {
  root.innerHTML=`<article class="overview-stage">
    <header class="overview-title"><h1>傣锦织谱</h1><p lang="en" class="pixel">Dai Brocade Atlas</p><p>从织造结构到社会生活</p></header>
    <figure class="overview-field" aria-labelledby="field-caption"><svg viewBox="42 42 636 636" class="field-ring" role="group" aria-label="130 幅纹样的题材与彩色像素占比">
      <circle class="field-guide" cx="360" cy="360" r="295"/><circle class="field-guide dashed" cx="360" cy="360" r="242"/>
      ${spectrum()}<circle class="field-inner" cx="360" cy="360" r="145"/>
      <text x="360" y="323" class="ring-heading">纹样档案</text><text x="360" y="402" class="ring-value">130</text>
      <text x="360" y="437" class="ring-unit">幅　/　五类题材</text></svg><figcaption id="field-caption">一线一幅纹样　<span></span>　线长表示彩色像素占比</figcaption></figure>
    <section class="overview-index" aria-label="题材构成"><header><h2 class="pixel">题材构成</h2><small>幅</small></header>
      ${grouped.map((rows,i)=>`<button type="button" class="field-row" data-topic="${i}" aria-pressed="false"><span>${categories[i]}</span><i><b style="width:${rows.length/67*100}%"></b></i><strong>${rows.length}</strong></button>`).join('')}
      <button class="field-reset" type="button" hidden>查看全部题材 ↺</button></section>
    <figure class="overview-sample"><img src="./assets/specimen/55.svg" alt="几何类菱纹转绘"><figcaption><span>几何纹样 <b>DJ-GEO-055</b></span><span><button type="button" aria-label="上一幅几何纹样">←</button><button type="button" aria-label="下一幅几何纹样">→</button></span></figcaption></figure>
    <nav class="overview-jumps" aria-label="继续探索"><a href="#place">五地案例 ↗</a><a href="#pattern">纹样配色 ↗</a><a href="#fig-01">13 幅图集 →</a></nav>
    <p class="field-status" aria-live="polite"></p></article>`;
  let active=-1, sample=0;
  const select = index=>{
    active=active===index?-1:index;
    const selected=active>=0;
    root.querySelectorAll('[data-sector],[data-topic]').forEach(el=>{
      const val=Number(el.dataset.sector??el.dataset.topic), on=val===active;
      el.classList.toggle('current',on);el.classList.toggle('dim',selected&&!on);el.setAttribute('aria-pressed',String(on));
    });
    const amount=selected?grouped[active].length:patterns.length;
    root.querySelector('.ring-heading').textContent=selected?categories[active]+'纹样':'纹样档案';
    root.querySelector('.ring-value').textContent=amount;
    root.querySelector('.ring-unit').textContent=selected?'幅　/　占 '+(amount/patterns.length*100).toFixed(2)+'%':'幅　/　五类题材';
    root.querySelector('.field-reset').hidden=!selected;
    root.querySelector('.field-status').textContent=selected?categories[active]+'，'+amount+'幅':'全部五种题材，共'+amount+'幅';
  };
  root.querySelectorAll('[data-sector],[data-topic]').forEach(el=>{
    const go=()=>select(Number(el.dataset.sector??el.dataset.topic));
    el.onclick=go;
    if(el.hasAttribute('data-sector'))el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}};
  });
  root.querySelector('.field-reset').onclick=()=>select(-1);
  root.querySelectorAll('.overview-sample button').forEach((btn,i)=>btn.onclick=()=>{
    sample=(sample+(i?1:-1)+specimens.length)%specimens.length;const id=specimens[sample];
    const img=root.querySelector('.overview-sample img');img.src='./assets/specimen/'+Number(id)+'.svg';img.alt='档案 DJ-GEO-'+id+' 的几何纹样转绘';
    root.querySelector('.overview-sample b').textContent='DJ-GEO-'+id;
  });
}
