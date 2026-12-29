import { views } from './chapters.js';
import { events } from './assets/region/records.js';
import { nodes, links, sources } from './assets/archive/transmission.js';
import { patterns, palette } from './assets/archive/records.js';
import { board } from './assets/archive/boards/index.js';
const boardPatterns = [...patterns].sort((a,b)=>board[a.id].order-board[b.id].order);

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
  const gap=.054, seam=.014;
  const dye={red:'#e35c51',orange_gold:'#dfa052',yellow_green:'#afb353',teal:'#39ae9d',blue:'#579bd2',purple:'#a080ce',magenta:'#d25e91'};
  const shade=(color,mix)=>'#'+dye[color].slice(1).match(/../g).map(h=>{
    const v=parseInt(h,16);
    return Math.round(v+(mix>0?255-v:v)*mix).toString(16).padStart(2,'0');
  }).join('');
  const units=(2*Math.PI-gap*colors.length-seam*(pairs.length*2-colors.length))/pairs.reduce((sum,p)=>sum+2*p.count,0);
  const slots=new Map(),rings=[],defs=[];
  const point=(r,angle)=>[284+r*Math.cos(angle),284+r*Math.sin(angle)].map(n=>n.toFixed(2));
  const pos=(r,angle)=>point(r,angle).join(' ');
  const bend=(a,b)=>`C${pos(91,a)} ${pos(91,b)} ${pos(198,b)}`;
  const thread=(a,b)=>`M${pos(198,a)} ${bend(a,b)}`;
  let cursor=-Math.PI*.52;
  for (const [index,color] of colors.entries()){
    const start=cursor;
    const connected=pairs.filter(p=>[p.a,p.b].includes(color));
    const distance=p=>(colors.indexOf(p.a===color?p.b:p.a)-index+colors.length)%colors.length;
    connected.sort((p,q)=>distance(q)-distance(p));
    for(const pair of connected){
      if(pair!==connected[0])cursor+=seam;
      const end=cursor+units*pair.count;
      slots.set(pair.key+color,[cursor,end]);cursor=end;
    }
    const mid=(start+cursor)/2;
    const amount=bands[index].count;
    const [x,y]=point(250,mid);
    rings.push(`<g class="ar-band" data-band="${color}" tabindex="0" role="button" aria-label="${colorNames[color]}色系，${amount} 幅" aria-pressed="false">
      <path d="M${pos(218,start)}A218 218 0 0 1 ${pos(218,cursor)}" stroke="transparent" stroke-width="35" fill="none"/>
      <path class="ar-band-arc" d="M${pos(212,start)}A212 212 0 0 1 ${pos(212,cursor)}" stroke="${dye[color]}" stroke-width="9" fill="none"/>
      <path d="M${pos(222,start)}A222 222 0 0 1 ${pos(222,cursor)}" stroke="${dye[color]}" stroke-width="4" stroke-dasharray="0.7 2.7" fill="none"/>
      <text x="${x}" y="${y}" text-anchor="middle">${colorNames[color]}<tspan x="${x}" dy="15" class="ar-amount">${amount}</tspan></text></g>`);
    cursor+=gap;
  }
  const ribbons=pairs.map((pair,i)=>{
    const [a,b]=slots.get(pair.key+pair.a),[c,d]=slots.get(pair.key+pair.b);
    const [x1,y1]=point(198,(a+b)/2),[x2,y2]=point(198,(c+d)/2);
    defs.push(`<linearGradient id="arc-pair-${i}" gradientUnits="userSpaceOnUse" x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}">
     <stop stop-color="${shade(pair.a,-.1)}"/>
     <stop offset=".17" stop-color="${shade(pair.a,.23)}"/>
     <stop offset=".36" stop-color="${dye[pair.a]}"/>
     <stop offset=".64" stop-color="${dye[pair.b]}"/>
     <stop offset=".83" stop-color="${shade(pair.b,.23)}"/>
     <stop offset="1" stop-color="${shade(pair.b,-.1)}"/></linearGradient>`);
    const path=`M${pos(198,a)}A198 198 0 0 1 ${pos(198,b)}${bend(b,c)}A198 198 0 0 1 ${pos(198,d)}${bend(d,a)}Z`;
    const threads=Array.from({length:pair.count},(_,j)=>{
      const t=(j+.5)/pair.count;
      return thread(a+(b-a)*t,d+(c-d)*t);
    }).join('');
    return `<g class="ar-ribbon" tabindex="0" role="button" data-ribbon="${pair.key}" aria-label="${pairLabel(pair)}，${pair.count} 幅" aria-pressed="false">
      <title>${pairLabel(pair)} · ${pair.count} 幅</title>
      <path class="ar-silk" d="${path}" fill="url(#arc-pair-${i})"/>
      <path class="ar-selvedge" d="M${pos(198,b)}${bend(b,c)}M${pos(198,d)}${bend(d,a)}" stroke="url(#arc-pair-${i})" fill="none"/>
      <path class="ar-picks" d="${threads}" stroke="url(#arc-pair-${i})" fill="none"/>
    </g>`;
  });
  return `<svg class="ar-chord" viewBox="8 8 552 552" role="group" aria-label="七个色系的共现弦图。每根细线代表一幅共色样本。">
    <defs>${defs.join('')}</defs><circle cx="284" cy="284" r="202" fill="none" stroke="#45453f" stroke-width=".7"/>
    ${ribbons.join('')}${rings.join('')}</svg>`;
}

const pairLabel=p=>colorNames[p.a]+(p.b?' × '+colorNames[p.b]:'色系');
const matching=(p,record)=>record.present.includes(p.a)&&(!p.b||record.present.includes(p.b));

function paintPair(stage,pair,category){
  const candidates=patterns.filter(p=>(!category||category===p.category)&&matching(pair,p)).sort((a,b)=>{
    const coverage=p=>Math.min(p.colorShares[pair.a],p.colorShares[pair.b]??1)*p.chromaticPixelRatio;
    return coverage(b)-coverage(a);
  });
  const selected=candidates.slice(0,3);
  stage.querySelector('[data-chord-read]').innerHTML=`
    <p class="ar-en">${pair.b?'配色共现':'色系分布'}</p>
    <h2>${swatch(pair.a)}${colorNames[pair.a]}${pair.b?` <small>×</small> ${swatch(pair.b)}${colorNames[pair.b]}`:'色系'}</h2>
    <div class="ar-pair-metric"><strong>${candidates.length}</strong><span>幅<small>${category ? category+"类 · " : ""}占全部档案 ${round(100*candidates.length/patterns.length)}%</small></span></div>`;
  stage.querySelector('.ar-stage-images').innerHTML=selected.map((p,i)=>`
    <button class="ar-matched" type="button" data-pattern="${p.id}" aria-label="打开${p.id}，${p.category}纹样">
      <img src="${imagePath(p.id,i>0)}" alt="${p.category}纹样 ${p.id}">
      <span class="ar-sample-label">${p.id} ↗</span></button>`).join('');
}

function openPattern(section, record, opener) {
  const item = board[record.id];
  const vector = new URL('boards/'+record.id+'.svg', archiveRoot).href;
  const dialog = section.querySelector('dialog');
  const measurements = Object.entries(record.colorShares).filter(([, share]) => share > 0.0005)
    .sort((a, b) => b[1] - a[1]);
  dialog.innerHTML = `<div class="ar-dialog-box"><header><span class="ar-en">${record.id}</span>
    <button type="button" data-close aria-label="关闭纹样档案">关闭 ×</button></header>
    <div class="ar-detail"><figure><img src="${imagePath(record.id)}" alt="${record.category}类纹样 ${record.id} 原始档案图"></figure>
    <div class="ar-detail-text"><p class="ar-note">A1 展板 · 第 ${item.order} 幅 · 第 ${item.row} 行，第 ${item.col} 列</p><h2 class="pixel">${item.name || record.category+'纹样'}</h2>
    ${item.name ? `<div class="ar-vector"><img src="${vector}" alt="${item.name}提炼图"><div>${item.shape}<br><a class="ar-inline-link" href="${vector}" download>下载提炼图 SVG ↓</a></div></div>` : ''}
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
  if(target)selectedPair='';
  if(target)page=Math.floor(boardPatterns.filter(p=>p.category===category).indexOf(target)/batchSize);
  root.innerHTML = `<article class="ar-page ar-pattern">
    <section class="ar-stage ar-pattern-stage" aria-label="配色共现展台">
    ${stageTitle('PATTERN ARCHIVE', '纹样档案与配色')}
    <div class="ar-chord-wrap">${colorChord()}</div>
    <div class="ar-stage-stat">
      <div class="ar-stat-totals"><span>纹样 <b>${patterns.length}</b></span><span>色系 <b>${bands.length}</b></span></div>
      <p class="ar-short-note">两色各占一幅纹样彩色像素的 5% 及以上，记为一次共现。弦带越宽，共现的纹样越多。</p>
      <div class="ar-pair-rank"><div class="ar-ranking-heading"><span>常见色对</span><span>幅</span></div>
        ${pairs.slice(0,5).map(p=>`<button type="button" data-fast-pair="${p.key}">${swatch(p.a)}${swatch(p.b)}<span>${pairLabel(p)}</span><b>${p.count}</b></button>`).join('')}
      </div>
    </div>
    <p class="ar-ring-guide">环外数字为纹样数　·　点选色环或弦带查看样本</p>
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
    <div class="ar-explore">
    <section class="ar-color-panel">
      <h2>题材分布</h2>
      <div class="ar-filters" role="group" aria-label="选择题材">
        ${['', ...categories].map(c => `<button type="button" data-category="${c}"><span>${c || '全部'}</span><i></i><small></small></button>`).join('')}
      </div>
      <label class="ar-all-pairs">配色筛选 <select data-pair-select><option value="">所有配色</option>${[...bands,...pairs].map(p => `<option value="${p.key}">${pairLabel(p)} · ${p.count} 幅</option>`).join('')}</select></label>
      <p class="ar-note ar-main-color">色系占有效彩色像素至少 5% 时计入。</p>
    </section>
    <section class="ar-index" aria-label="按题材和配色浏览">
    <div class="ar-title-row"><h2>纹样档案</h2><small>按 A1 展板顺序排列</small></div>
    <div class="ar-result-meta"><span aria-live="polite" data-results></span><button type="button" data-reset>清空筛选</button></div>
    <div class="ar-grid" data-grid></div><nav class="ar-pages" aria-label="纹样翻页" data-pages></nav></section></div>
    </div><dialog class="ar-dialog" aria-label="纹样档案详情"></dialog></article>`;
  const section = root.querySelector('.ar-pattern');
  const browsing=!!(filter.index||(category&&!filter.chord)||target);
  section.querySelector('.ar-pattern-stage').hidden=browsing;
  section.querySelector('.ar-catalogue').hidden=!browsing;
  function refresh() {
    const pair = [...pairs,...bands].find(p => p.key === selectedPair);
    const matches = pair ? boardPatterns.filter(p=>matching(pair,p)) : boardPatterns;
    const subset = category ? matches.filter(p=>p.category===category) : matches;
    const leader = pair || pairs[0];
    paintPair(section,leader,category);
    const links=views('pattern',{category,pair:selectedPair});
    document.querySelectorAll('.chapter-views a').forEach((link,i)=>{
      if(links[i])link.href=links[i].href;
    });
    const activeLink=links[browsing?1:0];
    if(!target||section.querySelector('[data-results]').textContent){
      history.replaceState(history.state,'',activeLink.href);
    }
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
    section.querySelectorAll('[data-category]').forEach(button=>{
      const name=button.dataset.category;
      const count=name ? countWhere(matches,p=>p.category===name) : matches.length;
      button.setAttribute('aria-pressed', String(name===category));
      button.querySelector('small').textContent=count;
      button.style.setProperty('--share', (100*count/(matches.length||1))+'%');
    });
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
    selectedPair=selectedPair===key?'':key;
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
  if(target)requestAnimationFrame(()=>{
    if(!section.isConnected)return;
    section.querySelector('.ar-index').scrollIntoView({block:'start'});
    if(target){
      const opener=section.querySelector(`[data-grid] button[data-pattern="${target.id}"]`);
      openPattern(section,target,opener);
    }
  });
}

const eventDates={
  'event-menghan':'2012-02-15',
  'event-dadugang':'2012-03-06',
  'event-manhong-training-2013':'2013-03-11',
  'event-palian':'2019-11',
  'person-yuershuai':'2018-05-08',
  'person-yejuan':'2009-05-26'
};
const typeNames = {person:'传习人物', organization:'组织方', training_event:'培训记录'};
const workshops = ['event-menghan','event-dadugang','event-manhong-training-2013','event-palian'];
const shortNames=['勐罕、勐养','大渡岗','曼洪村','帕连村'];
const graphNodes=nodes.map(n=>({...n,short:shortNames[workshops.indexOf(n.id)]||n.label.split('（')[0]}));
const graphById=new Map(graphNodes.map(n=>[n.id,n]));
const tones=['#ef7561','#ef7561','#bb9cde','#e7a554'];
function renderGraph(){
  const person=(key,caption,portrait=false)=>{
    const n=graphById.get('person-'+key);
    return nodeButton(n,`${portrait?`<img src="./assets/archive/boards/${key}.svg" alt="">`:''}<span>${n.short}<small>${caption}</small></span>`);
  };
  const arrow='<svg viewBox="0 0 54 16" aria-hidden="true"><path d="M0 6h48M0 10h48M43 2l9 6-9 6M14 8l6-6 6 6-6 6Z" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  const families=[
    person('yula','母亲',true)+arrow+person('yejuan','11 岁学艺',true),
    person('yuzhuang','祖母',true)+arrow+person('yuershuai','15 岁学艺',true),
    person('mime-mother','母亲')+arrow+person('mime','13 岁学艺')+arrow+person('mixiangzai','徒弟')
  ];
  const sessions=workshops.map((id,i)=>{
    const n=graphById.get(id);
    const teach=links.filter(l=>l.t===id&&l.type==='workshop_teaching');
    const count=Math.floor(parseInt(n.attendance)/5);
    const cols=count>10?count/2:count;
    const strands=teach.map((l,j)=>{
      const x=120+(j-(teach.length-1)/2)*58;
      return `<path d="M${x} 2C${x} 32 120 12 120 48" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M${x} 0l4 4-4 4-4-4Z" fill="currentColor"/>`;
    }).join('');
    return `<div class="lineage-session" style="--dye:${tones[i]}">
      <div class="lineage-tutors">${teach.map(l=>nodeButton(graphById.get(l.s))).join('')}</div>
      <svg class="lineage-strands" viewBox="0 0 240 48" preserveAspectRatio="none" aria-hidden="true">${strands}</svg>
      ${nodeButton(n,`<span class="lineage-axis"><i></i></span>
        <strong>${shortNames[i]}</strong><small>${['景洪市','景洪市','勐海县','腾冲市'][i]}　${i===0?'2012.02–03':n.date.slice(0,7)}</small>
        <span class="lineage-count">${n.attendance}<small>人</small></span>
        <span class="lineage-crowd" style="--cols:${cols}" aria-hidden="true">${'<i></i>'.repeat(count)}</span>`)}
      <div class="lineage-hosts" title="组织方" aria-label="组织方">${links.filter(l=>l.type==='co_organizing'&&l.t===id).map(l=>nodeButton(graphById.get(l.s),({'org-dadugang':'大渡岗乡文广中心','org-xishuangbanna-cultural-center':'州文化馆'})[l.s])).join('')}</div>
    </div>`;
  });
  return `<div class="lineage">
    <h2>家中学艺与师徒传习<span></span></h2>
    <div class="lineage-family">${families.map((f,i)=>`<div style="--dye:${tones[[0,2,3][i]]}">${f}</div>`).join('')}</div>
    <h2>村寨授课<span></span><small><i></i> 约 5 名学员</small></h2>
    <div class="lineage-sessions">${sessions.join('')}</div>
    <div class="lineage-note">勐罕、勐养为两期合计</div>
  </div>`;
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
export function renderPeople(root,options={}) {
  root.innerHTML=`<article class="ar-page ar-people"><section class="ar-stage ar-people-stage" aria-label="传习关系图">
    ${stageTitle('TRANSMISSION','人物与传习')}
    ${renderGraph()}
    <div class="ar-node-controls"><button type="button" data-all>全部关系</button>
    <details class="ar-node-pick"><summary>档案索引 <span>${nodes.length}</span></summary><div class="ar-node-list" role="group" aria-label="选择人物、机构或培训记录">${graphNodes.map(n=>nodeButton(n)).join('')}</div></details></div>
    <details class="ar-dossier"><summary><span class="ar-en">FIELD RECORD</span><strong data-dossier-label>传习档案</strong><span class="ar-toggle">＋</span></summary>
    <div data-dossier aria-live="polite"></div></details>
</section></article>`;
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
    const relatedIds=[...connected].filter(key=>key===id||workshops.includes(key));
    const dates=new Set(relatedIds.map(key=>eventDates[key]).filter(Boolean));
    const related=events.filter(event=>dates.has(event.date));
    if(related.length){
      const timeline=document.createElement('div');
      timeline.className='ar-related-events';
      for(const event of related){
        const anchor=document.createElement('a');
        anchor.href='#origin?date='+event.date+'&node='+id;
        anchor.textContent=event.date.slice(0,4)+' · '+event.short+' ↗';
        timeline.append(anchor);
      }
      panel.querySelector('h2').after(timeline);
    }
    const next=document.querySelector('.chapter-views a[href^="#origin"]');
    if(next)next.href=related.length?'#origin?date='+related[0].date+'&node='+id:'#origin';
    panel.scrollTop=0;
    section.querySelectorAll('[data-node]').forEach(el=>{
      el.setAttribute('aria-pressed',String(el.dataset.node===id));
      if(el.closest('.lineage'))el.classList.toggle('ar-dimmed',!!current&&!connected.has(el.dataset.node));
    });
    section.querySelector('[data-all]').setAttribute('aria-pressed',String(!current));
    sheet.open=!!current;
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
  sheet.ontoggle=()=>{if(!sheet.open&&section.querySelector('[data-node][aria-pressed=true]'))choose('');};
  choose(graphById.has(options.node)?options.node:'');
}
