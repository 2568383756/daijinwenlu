import { nodes, links, sources } from './assets/archive/transmission.js';
import { patterns, palette } from './assets/archive/records.js';

const archiveRoot = new URL('./assets/archive/', import.meta.url);
const imagePath = (id, thumb = false) =>
  new URL(thumb ? `thumbs/${id}.webp` : `patterns/${id}.png`, archiveRoot).href;
const colorNames = {
  red: '红', orange_gold: '橙金', yellow_green: '黄绿', teal: '青', blue: '蓝',
  purple: '紫', magenta: '品红', no_stable_color: '未归类'
};
const categories = ['几何', '植物', '动物', '建筑', '文字'];
const round = value => Number(value.toFixed(1)).toString();
const countWhere = (items, test) => items.filter(test).length;
const swatch = color => `<i class="ar-swatch" style="--swatch:${palette[color] || '#999'}" aria-hidden="true"></i>`;
const pairs = [];
const bands = Object.keys(palette).map(a=>({a, key:a, count:countWhere(patterns,p=>p.present.includes(a))}));
Object.keys(palette).forEach((a, i, colors) => {
  colors.slice(i + 1).forEach(b => {
    const count = countWhere(patterns, p => p.present.includes(a) && p.present.includes(b));
    if (count) pairs.push({ a, b, count, key: `${a}/${b}` });
  });
});
pairs.sort((a, b) => b.count - a.count);

const stageTitle=(en,title)=>`<header class="ar-stage-title">
    <span class="ar-glyph pixel" aria-hidden="true">${en==='TRANSMISSION'?'承':'纹'}</span>
    <div><p class="ar-en">${en}</p><h1 class="pixel">${title}</h1></div></header>`;

function colorChord() {
  const colors=Object.keys(palette);
  const gap=.06;
  const units=(2*Math.PI-gap*colors.length)/pairs.reduce((sum,p)=>sum+2*p.count,0);
  const slots=new Map(),rings=[],defs=[];
  const point=(r,angle)=>[284+r*Math.cos(angle),284+r*Math.sin(angle)].map(n=>n.toFixed(2));
  const pos=(r,angle)=>point(r,angle).join(' ');
  const thread=(a,b)=>`M${pos(198,a)} Q284 284 ${pos(198,b)}`;
  let cursor=-Math.PI*.52;
  for (const [index,color] of colors.entries()){
    const start=cursor;
    const connected=pairs.filter(p=>[p.a,p.b].includes(color));
    const distance=p=>(colors.indexOf(p.a===color?p.b:p.a)-index+colors.length)%colors.length;
    connected.sort((p,q)=>distance(q)-distance(p));
    for(const pair of connected){
      const end=cursor+units*pair.count;
      slots.set(pair.key+color,[cursor,end]);cursor=end;
    }
    const mid=(start+cursor)/2;
    const amount=bands[index].count;
    const [x,y]=point(250,mid);
    rings.push(`<g class="ar-band" data-band="${color}" tabindex="0" role="button" aria-label="${colorNames[color]}色系，${amount} 幅" aria-pressed="false">
      <path d="M${pos(218,start)}A218 218 0 0 1 ${pos(218,cursor)}" stroke="transparent" stroke-width="35" fill="none"/>
      <path class="ar-band-arc" d="M${pos(212,start)}A212 212 0 0 1 ${pos(212,cursor)}" stroke="${palette[color]}" stroke-width="10" fill="none"/>
      <path d="M${pos(222,start)}A222 222 0 0 1 ${pos(222,cursor)}" stroke="${palette[color]}" stroke-width="2" stroke-dasharray="1 4" fill="none"/>
      <text x="${x}" y="${y}" text-anchor="middle">${colorNames[color]}<tspan x="${x}" dy="15" class="ar-amount">${amount}</tspan></text></g>`);
    cursor+=gap;
  }
  const ribbons=pairs.map((pair,i)=>{
    const [a,b]=slots.get(pair.key+pair.a),[c,d]=slots.get(pair.key+pair.b);
    const [x1,y1]=point(198,(a+b)/2),[x2,y2]=point(198,(c+d)/2);
    defs.push(`<linearGradient id="arc-pair-${i}" gradientUnits="userSpaceOnUse" x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}">
     <stop stop-color="${palette[pair.a]}"/><stop offset="1" stop-color="${palette[pair.b]}"/></linearGradient>`);
    const path=`M${pos(198,a)}A198 198 0 0 1 ${pos(198,b)}Q284 284 ${pos(198,c)}A198 198 0 0 1 ${pos(198,d)}Q284 284 ${pos(198,a)}Z`;
    const threads=Array.from({length:pair.count},(_,j)=>{
      const t=(j+.5)/pair.count;
      return thread(a+(b-a)*t,d+(c-d)*t);
    }).join('');
    return `<g class="ar-ribbon" tabindex="0" role="button" data-ribbon="${pair.key}" aria-label="${pairLabel(pair)}，${pair.count} 幅" aria-pressed="false">
      <title>${pairLabel(pair)} · ${pair.count} 幅</title>
      <path class="ar-silk" d="${path}" fill="url(#arc-pair-${i})"/>
      <path class="ar-picks" d="${threads}" stroke="url(#arc-pair-${i})" fill="none"/>
    </g>`;
  });
  return `<svg class="ar-chord" viewBox="8 8 552 552" role="group" aria-label="七个色系的共现弦图。每根细线代表一幅共色样本。">
    <defs>${defs.join('')}</defs><circle cx="284" cy="284" r="202" fill="none" stroke="#45453f" stroke-width=".7"/>
    ${ribbons.join('')}${rings.join('')}</svg>`;
}

const pairLabel=p=>colorNames[p.a]+(p.b?' × '+colorNames[p.b]:'色系');
const matching=(p,record)=>record.present.includes(p.a)&&(!p.b||record.present.includes(p.b));

function paintPair(stage,pair){
  const candidates=patterns.filter(p=>matching(pair,p)).sort((a,b)=>{
    const coverage=p=>Math.min(p.colorShares[pair.a],p.colorShares[pair.b]??1)*p.chromaticPixelRatio;
    return coverage(b)-coverage(a);
  });
  const selected=candidates.slice(0,3);
  stage.querySelector('[data-chord-read]').innerHTML=`
    <p class="ar-en">${pair.b?'配色共现':'色系分布'}</p>
    <h2>${swatch(pair.a)}${colorNames[pair.a]}${pair.b?` <small>×</small> ${swatch(pair.b)}${colorNames[pair.b]}`:'色系'}</h2>
    <div class="ar-pair-metric"><strong>${pair.count}</strong><span>幅<small>占全部档案 ${round(100*pair.count/patterns.length)}%</small></span></div>`;
  stage.querySelector('.ar-stage-images').innerHTML=selected.map((p,i)=>`
    <button class="ar-matched" type="button" data-pattern="${p.id}" aria-label="打开${p.id}，${p.category}纹样">
      <img src="${imagePath(p.id,i>0)}" alt="${p.category}纹样 ${p.id}">
      <span class="ar-sample-label">${p.id} ↗</span></button>`).join('');
}

function openPattern(section, record, opener) {
  const dialog = section.querySelector('dialog');
  const measurements = Object.entries(record.colorShares).filter(([, share]) => share > 0.0005)
    .sort((a, b) => b[1] - a[1]);
  dialog.innerHTML = `<div class="ar-dialog-box"><header><span class="ar-en">${record.id}</span>
    <button type="button" data-close aria-label="关闭纹样档案">关闭 ×</button></header>
    <div class="ar-detail"><figure><img src="${imagePath(record.id)}" alt="${record.category}类纹样 ${record.id} 原始档案图"></figure>
    <div class="ar-detail-text"><p class="ar-en">PATTERN RECORD</p><h2 class="pixel">${record.category}纹样</h2>
    <dl class="ar-metrics"><div><dt>主色系</dt><dd>${swatch(record.dominant)}${colorNames[record.dominant]}</dd></div>
    <div><dt>彩色像素占比</dt><dd>${round(record.chromaticPixelRatio * 100)}%</dd></div>
    <div><dt>平均明度 L*</dt><dd>${round(record.meanLightness)}</dd></div></dl>
    <h3>各色系占有效彩色像素的比例</h3>
    <div class="ar-shares">${measurements.map(([color, share]) => `<div><span>${colorNames[color]}</span>
      <i><b style="width:${share * 100}%;background:${palette[color]}"></b></i><strong>${round(share * 100)}%</strong></div>`).join('') || '<p>有效彩色像素为 0%</p>'}</div>
    <p class="ar-note">图像测量 · HSV-v1</p><a class="ar-inline-link" target="_blank" rel="noopener" href="${imagePath(record.id)}">打开原图 ↗</a>
    </div></div></div>`;
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  dialog.onclose = () => { if (opener?.isConnected) opener.focus({ preventScroll: true }); };
  dialog.showModal();
}

export function renderPattern(root, filter = {}) {
  const batchSize = 15;
  const target=patterns.find(p=>p.id===filter.id);
  let category=target?.category || (categories.includes(filter.category)?filter.category:'');
  let selectedPair=[...pairs,...bands].find(p=>p.key===filter.pair)?.key || '', page=0;
  if(target)page=Math.floor(patterns.filter(p=>p.category===category).indexOf(target)/batchSize);
  root.innerHTML = `<article class="ar-page ar-pattern">
    <section class="ar-stage ar-pattern-stage" aria-label="配色共现展台">
    ${stageTitle('PATTERN ARCHIVE', '纹样档案与配色')}
    <div class="ar-chord-wrap">${colorChord()}</div>
    <div class="ar-stage-stat">
      <div class="ar-stat-totals"><span>纹样 <b>${patterns.length}</b></span><span>色系 <b>${bands.length}</b></span></div>
      <p class="ar-short-note">同一幅纹样中，两色各占彩色像素的 5% 及以上，计一次共现。弦带越宽，共现的纹样越多。</p>
      <div class="ar-pair-rank"><div class="ar-ranking-heading"><span>常见色对</span><span>幅</span></div>
        ${pairs.slice(0,5).map(p=>`<button type="button" data-fast-pair="${p.key}">${swatch(p.a)}${swatch(p.b)}<span>${pairLabel(p)}</span><b>${p.count}</b></button>`).join('')}
      </div>
    </div>
    <p class="ar-ring-guide">环外数字为各色系的纹样数　点选色环或弦带查看纹样</p>
    <div class="ar-chord-read">
      <div aria-live="polite" data-chord-read></div>
      <div class="ar-stage-images"></div>
      <div class="ar-chord-actions">
        <button type="button" data-visit-index>查阅档案 ↓</button>
        <button type="button" data-chord-clear hidden>重置</button>
      </div>
    </div>
    </section>
    <div class="ar-catalogue">
    <section class="ar-samples" aria-label="代表纹样">
    ${['DJ-GEO-024', 'DJ-BOT-007', 'DJ-ANI-025'].map(id => {
      const item = patterns.find(p => p.id === id);
      return `<button class="ar-specimen" type="button" data-pattern="${id}">
        <div class="ar-specimen-image"><img src="${imagePath(id)}" alt="${item.category}类纹样"></div>
        <span class="ar-caption"><b>${item.category}</b><span>${id} ↗</span></span></button>`;
    }).join('')}</section>
    <div class="ar-explore"><section class="ar-color-panel"><h2 class="pixel">配色共现</h2>
    <p class="ar-note">在同一幅织锦里，两种色系各占有效彩色像素的 5% 及以上。</p>
    <div class="ar-pairs">${pairs.slice(0, 3).map(p => `<button type="button" data-pair="${p.key}" aria-pressed="false">${swatch(p.a)}${swatch(p.b)}
      <span>${colorNames[p.a]} × ${colorNames[p.b]}</span><strong>${p.count}<small> 幅</small></strong></button>`).join('')}</div>
    <label class="ar-all-pairs">配色筛选 <select data-pair-select><option value="">所有配色</option>${[...bands,...pairs].map(p => `<option value="${p.key}">${pairLabel(p)} · ${p.count} 幅</option>`).join('')}</select></label>
    <p class="ar-note ar-main-color">按主色统计，红色 57 幅，蓝色 32 幅。<br>测量方法　HSV-v1</p>
    </section>
    <section class="ar-index" aria-label="按题材和配色浏览"><div class="ar-title-row"><h2 class="pixel">图像索引</h2><span class="ar-en">INDEX</span></div>
    <div class="ar-filters" role="group" aria-label="选择题材">
    ${['', ...categories].map(c => `<button type="button" data-category="${c}" aria-pressed="${c === ''}">${c || '全部'} <small>${c ? countWhere(patterns, p => p.category === c) : patterns.length}</small></button>`).join('')}</div>
    <div class="ar-result-meta"><span aria-live="polite" data-results></span><button type="button" data-reset>清空筛选</button></div>
    <div class="ar-grid" data-grid></div><nav class="ar-pages" aria-label="纹样翻页" data-pages></nav></section></div>
    </div><dialog class="ar-dialog" aria-label="纹样档案详情"></dialog></article>`;
  const section = root.querySelector('.ar-pattern');
  const browsing=!!(filter.index||category||target);
  section.querySelector('.ar-pattern-stage').hidden=browsing;
  section.querySelector('.ar-catalogue').hidden=!browsing;
  function refresh() {
    const pair = [...pairs,...bands].find(p => p.key === selectedPair);
    const subset = patterns.filter(p => (!category || p.category === category) && (!pair || matching(pair,p)));
    const leader = pair || pairs[0];
    paintPair(section,leader);
    section.querySelector('[data-chord-clear]').hidden = !pair&&!category;
    section.querySelector('[data-visit-index]').textContent = pair||category ? `匹配档案 · ${subset.length} ↗` : '浏览全部纹样 ↗';
    section.querySelectorAll('[data-band]').forEach(el=>{
      el.setAttribute('aria-pressed',String(selectedPair===el.dataset.band));
      el.classList.toggle('ar-off-band',!!pair&&![pair.a,pair.b].includes(el.dataset.band));
    });
    section.querySelectorAll('[data-fast-pair]').forEach(b=>b.setAttribute('aria-pressed',String(selectedPair===b.dataset.fastPair)));
    section.querySelector('.ar-ribbon-overlay')?.remove();
    section.querySelectorAll('[data-ribbon]').forEach(el=>{
      const on=el.dataset.ribbon===selectedPair;
      const relevant=pair&&!pair.b&&el.dataset.ribbon.split('/').includes(pair.a);
      el.classList.toggle('ar-quiet-ribbon',!!pair&&!on&&!relevant);
      el.setAttribute('aria-pressed',String(on));
      if(on){
        const copy=el.cloneNode(true);
        copy.removeAttribute('data-ribbon');
        copy.removeAttribute('role');
        copy.removeAttribute('tabindex');
        copy.removeAttribute('aria-pressed');
        copy.setAttribute('aria-hidden','true');
        copy.setAttribute('class','ar-ribbon-overlay');
        el.ownerSVGElement.append(copy);
      }
    });
    const totalPages = Math.ceil(subset.length / batchSize);
    const first = page * batchSize;
    section.querySelectorAll('[data-category]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
    section.querySelectorAll('[data-pair]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pair === selectedPair)));
    section.querySelector('[data-pair-select]').value = selectedPair;
    section.querySelector('[data-reset]').hidden = !category && !pair;
    section.querySelector('[data-results]').textContent = [category || '全部题材', pair && pairLabel(pair), `${subset.length} 幅`].filter(Boolean).join(' / ');
    section.querySelector('[data-grid]').innerHTML = subset.length ? subset.slice(first, first + batchSize).map(p =>
      `<button type="button" class="ar-record" data-pattern="${p.id}"><span class="ar-record-img"><img loading="lazy" decoding="async" src="${imagePath(p.id, true)}" alt="${p.category}类纹样"></span>
       <span class="ar-record-id">${p.id}<i aria-hidden="true">↗</i></span></button>`).join('') : '<p class="ar-empty">这组题材与配色共收录 0 幅。</p>';
    section.querySelector('[data-pages]').innerHTML = totalPages > 1 ? `<button type="button" data-page="-1" ${page === 0 ? 'disabled' : ''}>← 上一页</button>
      <span>${page + 1} / ${totalPages}</span><button type="button" data-page="1" ${page + 1 >= totalPages ? 'disabled' : ''}>下一页 →</button>` : '';
  }
  section.querySelector('[data-pair-select]').onchange = e => { selectedPair = e.target.value; page = 0; refresh(); };
  function selectRibbon(el) {
    const key=el.dataset.ribbon||el.dataset.fastPair||el.dataset.band;
    category='';selectedPair=selectedPair===key?'':key;
    page = 0; refresh();
  }
  section.addEventListener('keydown', e => {
    const ribbon = e.target.closest('[data-ribbon],[data-band]');
    if (ribbon && ['Enter',' '].includes(e.key)) { e.preventDefault(); selectRibbon(ribbon); }
  });
  section.addEventListener('click', e => {
    const ribbon = e.target.closest('[data-ribbon],[data-fast-pair],[data-band]');
    if (ribbon) { selectRibbon(ribbon); return; }
    const b = e.target.closest('button');
    if (!b || b.closest('dialog')) return;
    if ('visitIndex' in b.dataset) {
      const params=new URLSearchParams({index:1});
      if(selectedPair)params.set('pair',selectedPair);
      if(category)params.set('category',category);
      location.hash='pattern?'+params; return;
    }
    if ('chordClear' in b.dataset) { selectedPair='';category=''; page=0; refresh(); return; }
    if ('pattern' in b.dataset) return openPattern(section, patterns.find(r => r.id === b.dataset.pattern), b);
    if ('page' in b.dataset) {
      const direction = b.dataset.page;
      page += Number(direction); refresh();
      const next = section.querySelector(`[data-page="${direction}"]:enabled`) || section.querySelector('[data-page]:enabled');
      next?.focus({ preventScroll: true });
      section.querySelector('.ar-index').scrollIntoView({ block: 'start' });
      return;
    }
    if ('category' in b.dataset) category = b.dataset.category;
    else if ('pair' in b.dataset) selectedPair = selectedPair === b.dataset.pair ? '' : b.dataset.pair;
    else if ('reset' in b.dataset) { category = ''; selectedPair = ''; }
    else return;
    page = 0; refresh();
  });
  refresh();
  if(category)requestAnimationFrame(()=>{
    if(!section.isConnected)return;
    section.querySelector('.ar-index').scrollIntoView({block:'start'});
    if(target){
      const opener=section.querySelector(`[data-grid] button[data-pattern="${target.id}"]`);
      openPattern(section,target,opener);
    }
  });
}

const relationStyles = {
  kinship:['亲属',''], learning:['家庭学艺','6 3'], apprenticeship:['师徒','1 3'],
  co_organizing:['组织教学','8 3 2 3'], workshop_teaching:['授课','']
};
const typeNames = {person:'传习人物', organization:'组织方', training_event:'培训记录'};
const orbit = [
  'person-yuwan','person-yudun','person-yula','person-yejuan','person-baixingxiu',
  'person-mime-mother','person-mime','person-mixiangzai','person-yuzhuang',
  'person-yuershuai','person-yuanjian','person-esui','person-yuwen'
];
const workshops = ['event-menghan','event-dadugang','event-manhong-training-2013','event-palian'];
const interior = {
  'event-menghan':[412,197,'勐罕 · 勐养'],
  'event-dadugang':[207,197,'大渡岗'],
  'event-manhong-training-2013':[159,362,'曼洪村'],
  'event-palian':[461,362,'帕连'],
  'org-xishuangbanna-cultural-center':[310,299,'州文化馆'],
  'org-mengzhe-government':[231,452,'勐遮镇政府'],
  'org-dadugang':[310,134,'大渡岗乡文广中心'],
  'org-wuhe':[399,452,'五合乡']
};
function polar(r,theta){return [310+r*Math.cos(theta),310+r*Math.sin(theta)];}
const graphNodes=nodes.map(n=>{
  if(n.type!=='person'){
    const [x,y,label]=interior[n.id];
    return {...n,x,y,short:label,tx:x,ty:y+26,align:'middle'};
  }
  const theta=-Math.PI/2+2*Math.PI*orbit.indexOf(n.id)/orbit.length;
  const [x,y]=polar(231,theta),[tx,ty]=polar(252,theta);
  return {...n,x,y,tx,ty,short:n.label.split('（')[0],align:Math.abs(Math.cos(theta))<.25?'middle':Math.cos(theta)>0?'start':'end'};
});
const graphById=new Map(graphNodes.map(n=>[n.id,n]));
function curve(link) {
  const s=graphById.get(link.s),t=graphById.get(link.t);
  const scale={kinship:1.08,learning:.82,apprenticeship:.89,co_organizing:.84,workshop_teaching:.79}[link.type];
  const mid=[(s.x+t.x)/2,(s.y+t.y)/2].map(v=>310+(v-310)*scale);
  return `M${s.x} ${s.y} Q${mid.join(' ')} ${t.x} ${t.y}`;
}
function nodeMark(node) {
  if(node.type==='training_event')return '<path d="M0 -12L12 0 0 12 -12 0Z" fill="none" stroke="currentColor"/><path d="M0 -7L7 0 0 7 -7 0Z"/>';
  if(node.type==='organization')return '<rect x="-5" y="-5" width="10" height="10"/>';
  return '<circle r="4.7"/><circle r="9.5" fill="none" stroke="currentColor" opacity=".4"/>';
}
function svgNode(n) {
  const subtitle=n.date?`<tspan class="ar-network-date" x="${n.tx}" dy="16">${n.date.slice(0,7)}</tspan>`:'';
  return `<g class="ar-network-node" tabindex="0" role="button" data-node="${n.id}" aria-label="${typeNames[n.type]}，${n.label}" aria-pressed="false">
    <title>${n.label}</title>
    <g transform="translate(${n.x},${n.y})"><circle class="ar-hit" r="19"/><g class="ar-node-ink">${nodeMark(n)}</g></g>
    <text x="${n.tx}" y="${n.ty}" text-anchor="${n.align}" dominant-baseline="middle">${n.short}${subtitle}</text></g>`;
}
function renderGraph() {
  const ticks=Array.from({length:orbit.length*12},(_,i)=>{
    const angle=i*2*Math.PI/(orbit.length*12)-Math.PI/2;
    return `M${polar(218,angle).join(' ')} L${polar(i%12?222:228,angle).join(' ')}`;
  }).join('');
  return `<svg class="ar-network" viewBox="8 20 604 578" role="group" aria-label="织锦传习关系，外圈是人物，菱形为培训记录，方形为组织方。">
    <circle class="ar-orbit" cx="310" cy="310" r="231"/><path d="${ticks}" stroke="#797771" stroke-width="1.1"/>
    ${links.map(l=>`<g class="ar-edge ar-${l.type}" data-from="${l.s}" data-to="${l.t}">
      <path d="${curve(l)}" stroke-dasharray="${relationStyles[l.type][1]||'none'}"/>
      <path class="ar-course-thread" d="${curve(l)}" pathLength="100"/>
      <title>${graphById.get(l.s).label} → ${graphById.get(l.t).label} · ${l.label}</title>
    </g>`).join('')}${graphNodes.map(svgNode).join('')}</svg>`;
}
function nodeButton(n,content=n.label) {
  return `<button type="button" data-node="${n.id}" aria-pressed="false">${content}</button>`;
}
function overviewRecord() {
  return `<h2>从祖母的织机到村寨课堂</h2>
    <p>玉儿甩十五岁随祖母玉庄学艺。2013 年，她带着织锦制品来到曼洪村，七十名学员在七十台织机前学了五天。</p>
    <ol class="ar-story">${['person-yuzhuang','person-yuershuai','event-manhong-training-2013'].map((key,i)=>
      `<li>${nodeButton(graphById.get(key),`<small>${['祖母','传习人','村寨授课'][i]}</small><span>${graphById.get(key).label} ↗</span>`)}</li>`).join('')}</ol>
    <p class="ar-note">点选姓名、机构或培训，沿连线阅读对应档案。</p>`;
}
function dossier(current,incident) {
  const refs = [...new Set([...(current.sourceIds||[]),...incident.flatMap(l=>l.sourceIds)])].map(k=>sources.find(s=>s.id===k));
  return `${current.date?`<p class="ar-type">${current.date}</p>`:''}
    <h2>${current.label}</h2><p>${current.summary}</p>${current.region?`<p class="ar-note">${current.region}</p>`:''}
    <details class="ar-sources"><summary>资料出处 · ${refs.length}</summary>${refs.map(s=>
      `<a target="_blank" rel="noopener" href="${s.url}">${s.title==='补充核验档案'?'传承人资料':s.title} ↗</a>`).join('')}</details>
    <h3>直接关系 <small>${incident.length}</small></h3>
    <ul class="ar-linked">${incident.map(l=>{
      const other=graphById.get(l.s===current.id?l.t:l.s);
      return `<li>${nodeButton(other,`<small>${l.label}</small><span>${other.label} ↗</span>`)}<p>${l.summary}</p></li>`;
    }).join('')}</ul>`;
}
export function renderPeople(root) {
  root.innerHTML=`<article class="ar-page ar-people"><section class="ar-stage ar-people-stage" aria-label="传习关系图">
    ${stageTitle('TRANSMISSION','人物与传习')}
    <div class="ar-network-wrap">${renderGraph()}</div>
    <aside class="ar-stage-stat">
      <p class="ar-stat-heading"><strong>${orbit.length}</strong> 位传习人物</p>
      <p>外圈是传习人物，内圈记录培训与组织方。点选节点可追溯学艺与授课经过。</p>
      <div class="ar-legend" aria-label="关系图例"><span>●　人物</span><span>◆　培训</span><span>■　组织方</span></div>
      <div class="ar-event-index">
        <div class="ar-ranking-heading"><span>培训记录</span><span>学员人数</span></div>
        ${workshops.map(id=>{const n=graphById.get(id);return nodeButton(n,`<small>${n.date.slice(0,7)}</small><span>${n.short}</span><strong>${n.attendance}</strong>`)}).join('')}
        <p class="ar-note">勐罕、勐养按两期合计。</p>
      </div>
    </aside>
    <div class="ar-node-controls"><button type="button" data-all>全部关系</button>
    <details class="ar-node-pick"><summary>节点索引 <span>${nodes.length}</span></summary><div class="ar-node-list" role="group" aria-label="选择人物、机构或培训记录">${graphNodes.map(n=>nodeButton(n)).join('')}</div></details></div>
    <details class="ar-dossier"><summary><span class="ar-en">FIELD RECORD</span><strong data-dossier-label>传习档案</strong><span class="ar-toggle">＋</span></summary>
    <div data-dossier aria-live="polite"></div></details>
    <div class="ar-graph-guide">${Object.entries(relationStyles).map(([key,[label,dash]])=>`<span><svg viewBox="0 0 24 6" aria-hidden="true"><path d="M0 3H24" stroke="${key==='workshop_teaching'?'#dc6258':'#aaa'}" stroke-width="1.5" stroke-dasharray="${dash||'none'}"/></svg>${label}</span>`).join('')}</div></section></article>`;
  const section=root.querySelector('.ar-people');
  const sheet=section.querySelector('.ar-dossier');
  const pick=section.querySelector('.ar-node-pick');
  const desktop=()=>matchMedia('(min-width:1051px) and (min-height:550px)').matches;
  function choose(id) {
    const current=graphById.get(id);
    const incident=links.filter(l=>l.s===id||l.t===id);
    const connected=new Set([id,...incident.flatMap(l=>[l.s,l.t])]);
    const panel=section.querySelector('[data-dossier]');
    section.querySelector('[data-dossier-label]').textContent=current?typeNames[current.type]:'传习档案';
    panel.innerHTML=current?dossier(current,incident):overviewRecord();
    panel.scrollTop=0;
    section.querySelectorAll('[data-node]').forEach(el=>{
      el.setAttribute('aria-pressed',String(el.dataset.node===id));
      if(el.classList.contains('ar-network-node'))el.classList.toggle('ar-dimmed',!!current&&!connected.has(el.dataset.node));
    });
    section.querySelectorAll('.ar-edge').forEach(el=>{
      const active=!!current&&(id===el.dataset.from||id===el.dataset.to);
      el.classList.toggle('ar-highlight',active);
      el.classList.toggle('ar-dimmed',!!current&&!active);
    });
    section.querySelector('[data-all]').setAttribute('aria-pressed',String(!current));
    sheet.open=!!current||desktop();
  }
  function activate(b) {
    const fromPanel=!!b.closest('[data-dossier]');
    const fromIndex=!!b.closest('.ar-node-list');
    choose(b.dataset.node||'');
    pick.open=false;
    if(fromPanel||fromIndex)sheet.querySelector('summary').focus({preventScroll:true});
  }
  section.addEventListener('click',e=>{
    const b=e.target.closest('[data-node],[data-all]');
    if(b)activate(b);
    else {
      if(!pick.contains(e.target))pick.open=false;
      if(!desktop()&&!sheet.contains(e.target))sheet.open=false;
    }
  });
  section.addEventListener('keydown',e=>{
    const b=e.target.closest('g[data-node]');
    if(b&&['Enter',' '].includes(e.key)){e.preventDefault();activate(b);}
    if(e.key==='Escape'){
      const target=pick.open?pick:sheet;
      target.open=false;
      target.querySelector('summary').focus({preventScroll:true});
    }
  });
  choose('');
}
