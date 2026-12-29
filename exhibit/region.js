import { map, places, events } from './assets/region/records.js';

const regions = [
  ['西双版纳', '西双版纳傣族自治州'], ['普洱', '普洱市'], ['德宏', '德宏傣族景颇族自治州'],
  ['保山', '保山市'], ['临沧', '临沧市']
];
const headings = {
  place: ['域', '地域案例', 'GEOGRAPHIC DISTRIBUTION'],
  origin: ['源', '保护与传习', 'PROTECTION & TRANSMISSION']
};
const indexOfPlace = id => places.findIndex(p => p.id === id);
const pad = n => String(n).padStart(2, '0');


function heading(key) {
  const [glyph, title, en] = headings[key];
  return `<header class="rg-heading"><span class="rg-glyph pixel" aria-hidden="true">${glyph}</span>
    <div><p class="rg-en" lang="en">${en}</p><h1 class="pixel">${title}</h1></div></header>`;
}

function link(url, title) {
  return `<a class="rg-source" href="${url}" target="_blank" rel="noopener noreferrer">${title} <span aria-hidden="true">↗</span></a>`;
}

function shell(kind, content, more) {
  return `<section class="rg-stage rg-${kind}">${heading(kind)}${content}
    <div class="rg-bottom"><div class="rg-reading" aria-live="polite"></div>
      <div class="rg-actions"><button class="rg-back" type="button" aria-label="上一条记录">←</button>
      <button class="rg-forth" type="button" aria-label="下一条记录">→</button>
      <button type="button" class="rg-open" aria-controls="rg-document" aria-expanded="false">文献记录 <span aria-hidden="true">↗</span></button></div></div>
    ${more}
    <dialog id="rg-document" class="rg-sheet" aria-label="文献记录">
      <div class="rg-sheet-head"><span>文献记录</span><button type="button" class="rg-close" aria-label="收起文献记录">收起 ×</button></div>
      <div class="rg-detail"></div></dialog></section>`;
}

const groups = regions.map(([label, name]) => {
  const records = places.filter(p => p.prefecture === name);
  const center = [0, 1].map(axis => records.reduce((sum, p) => sum + map.points[p.id][axis], 0) / records.length);
  return {label, name, records, center};
});

function mapChart(compact) {
  const key = compact ? 'm' : 'd';
  const {sx, sy, tx, ty} = compact ? {sx:.83, sy:.82, tx:-67, ty:-30} : {sx:1.79, sy:.37, tx:-134, ty:310};
  const offsets = compact
    ? [[-21,-51],[-22,17],[23,10],[25,-12],[-2,31],[6,-30],[13,-6],[25,-8]]
    : [[8,-35],[-30,18],[29,15],[48,-18],[-37,29],[-35,-28],[-12,-46],[-20,28]];
  const markers = places.map((p,i) => {
    const [ox,oy] = map.points[p.id], x = ox*sx+tx, y = oy*sy+ty;
    const [dx,dy] = offsets[i], sign = dx < 0 ? -1 : 1;
    return `<g class="rg-pin" data-place="${p.id}" tabindex="0" role="button" aria-label="查看${p.label}案例" aria-pressed="false" transform="translate(${x} ${y})">
      <title>${p.label} · ${p.site}</title><path class="rg-leader" d="M0 0l${dx} ${dy}h${sign*8}"/>
      <text x="${dx+sign*12}" y="${dy+5}" text-anchor="${sign>0?'start':'end'}">${p.label}</text>
      <rect class="rg-marker-halo" x="-10" y="-10" width="20" height="20" transform="rotate(45)"/>
      <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" class="rg-ring"/>
      <rect class="rg-core" x="-2.5" y="-2.5" width="5" height="5"/><circle class="rg-hit" r="${compact?9:12}"/></g>`;
  }).join('');

  function plate(x,y,upper) {
    return `<g class="rg-projection" transform="translate(${x},${y}) scale(${sx},${sy})">
      <use href="#rg-outline-${key}" transform="translate(0,${compact?6:14})" fill="#161616" stroke="#71716d" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
      <use href="#rg-outline-${key}" fill="${upper?'url(#rg-light-d)':'#282927'}" stroke="${upper?'#bdbab3':'#777670'}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
      <use href="#rg-outline-${key}" fill="url(#rg-weave-${key})" opacity="${upper ? .23 : .6}"/>
    </g>`;
  }
  const upperTx = tx+24, upperTy = 80;
  const streams = compact ? '' : groups.map(region => {
    const x=upperTx+region.center[0]*sx, y=upperTy+region.center[1]*sy;
    return region.records.map(p=>{
      const [px,py]=map.points[p.id], endX=px*sx+tx, endY=py*sy+ty;
      return `<path class="rg-stream" data-thread="${p.id}" d="M${x},${y+5} C${x},${y+125} ${endX},${endY-115} ${endX},${endY-9}"/>`;
    }).join('');
  }).join('');
  const bars = compact ? '' : groups.map((region,i) => {
    const x = upperTx + region.center[0]*sx, y = upperTy + region.center[1]*sy;
    const n = region.records.length, height = n*59;
    const labelX = i===2 || i===3 ? -14 : 14;
    return `<g class="rg-pillar-group" data-zone="${i}" role="button" tabindex="0" aria-pressed="false" aria-label="${region.label}，${n}处区县案例" transform="translate(${x} ${y})">
      <title>${region.label} · ${n} 处案例</title><ellipse cx="0" cy="0" rx="14" ry="4.5" fill="#1d1d1c" stroke="#c4c4bf"/>
      <g class="rg-pillar-stack" style="--delay:${i*65}ms">${region.records.map((_,j)=>`<rect class="rg-pillar-segment" x="-5" y="${-(j+1)*59}" width="10" height="58"/>
        <rect class="rg-pillar-edge" x="5" y="${-(j+1)*59}" width="3" height="58"/>`).join('')}</g>
      <text class="rg-pillar-value" x="1" y="${-height-9}" text-anchor="middle">${n}</text>
      <text class="rg-pillar-name" x="${labelX}" y="${-height+12}" text-anchor="${labelX<0?'end':'start'}">${region.label}</text>
      <rect class="rg-hit" x="-12" y="${-height-5}" width="24" height="${height+10}"/>
    </g>`;
  }).join('');
  return `<svg class="rg-map rg-${compact?'small':'wide'}" viewBox="${compact?'0 0 425 439':'5 12 925 552'}" role="group" aria-label="${compact?'云南八个区县代表点':'上层为五州市案例数，下层为八个区县代表点'}">
    <defs><path id="rg-outline-${key}" d="${map.outline}"/>
      <linearGradient id="rg-light-${key}" x2=".2" y2="1"><stop stop-color="#aaa9a4"/><stop offset="1" stop-color="#525451"/></linearGradient>
      <pattern id="rg-weave-${key}" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="scale(${compact ? .8 : .72} ${compact ? .8 : 3.48})">
        <path stroke="#777871" stroke-width=".66" fill="none" d="M0 1h3m1 0h3m2 0h3m1 0h3M0 5h5m2 0h2m2 0h5M0 9h3m1 0h3m2 0h3m1 0h3M0 13h5m2 0h2m2 0h5M2 2v2m0 2v2m0 2v2m0 2v2M6 0v3m0 2v3m0 1v2m0 2v3M10 2v2m0 2v2m0 2v2m0 2v2M14 0v3m0 2v3m0 1v2m0 2v3"/>
        <path fill="none" stroke="#c6c5bd" stroke-width=".66" d="M0 8h2V6h2V4h2V2h2V0M8 0v2h2v2h2v2h2v2h2M0 8h2v2h2v2h2v2h2v2M8 16v-2h2v-2h2v-2h2V8h2"/>
      </pattern>
    </defs>
    ${compact?'':plate(upperTx,upperTy,true)}${plate(tx,ty,false)}${streams}${bars}
    <text class="rg-province" x="${370*sx+tx}" y="${268*sy+ty}" text-anchor="middle">云 南</text>
    ${markers}</svg>`;
}

// Each square represents a household, a person or a loom, as labelled in each row.
function villageCounts(place) {
  const observations = {
    'GEO-MENGHAI':[['学员',70,'人'],['织机',70,'台']],
    'GEO-TENGCHONG':[['参训妇女',15,'人'],['重新启用的织机',12,'台'],['复织家庭',7,'户']],
    'GEO-CHANGNING':[['保留手工织锦的农户',61,'户',86]]
  }[place.id];
  if (!observations) return '';
  const columns=Math.min(18,Math.max(...observations.map(([,v,,total])=>total||v)));
  return '<div class="rg-counts">'+observations.map(([name,n,unit,total])=>{
    const metric=total?n+' / '+total+' '+unit+'　'+(n/total*100).toFixed(1)+'%':n+' '+unit;
    return '<div class="rg-unit"><div><span>'+name+'</span><b>'+metric+'</b></div>'+
      '<div aria-hidden="true" style="--columns:'+columns+'">'+
      Array.from({length:total||n},(_,i)=>i<n?'<i></i>':'<i class="rg-other"></i>').join('')+
      '</div></div>';
  }).join('')+'</div>';
}

function placeDetails(p) {
  const [value,unit,label]=p.metric;
  const coord=p.coordinateUrl ? link(p.coordinateUrl,'DataV · 行政中心坐标') : link('https://www.geonames.org/','GeoNames · 市县坐标');
  return `<small>${p.prefecture}</small><h2>${p.fullName}</h2><p class="rg-coords">${p.lon.toFixed(2)}° E · ${p.lat.toFixed(2)}° N</p>
    <h3>${p.site}</h3><p>${p.note}</p>${villageCounts(p)||`<p>${label}　${value} ${unit}</p>`}
    <div class="rg-sources"><small>文献出处</small>${p.evidence.map(e=>link(e.url,(e.date?e.date.slice(0,4)+'　':'')+e.title)).join('')}</div>
    ${p.eventDate?'<a class="rg-related" href="#origin" data-linked-event>在时间轴上查看 →</a>':''}
    <div class="rg-map-source"><small>地图资料</small>${link('https://www.geoboundaries.org/api/current/gbOpen/CHN/ADM1/','geoBoundaries · 云南省界')} ${coord}</div>`;
}

function connectSheet(section) {
  const sheet=section.querySelector('.rg-sheet'),open=section.querySelector('.rg-open');
  function show() {
    sheet.showModal();
    sheet.scrollTop=0;
    open.setAttribute('aria-expanded','true');
  }
  open.onclick=show;
  sheet.querySelector('.rg-close').onclick=()=>sheet.close();
  sheet.onclose=()=>open.setAttribute('aria-expanded','false');
  sheet.onclick=e=>{if(e.target===sheet)sheet.close();};
  return sheet;
}

function bindChart(section, selector, callback) {
  section.querySelectorAll(selector).forEach(el=>{
    el.onclick=()=>callback(el);
    if(el.tagName.toLowerCase()==='g')el.onkeydown=e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();callback(el);}
    };
  });
}

function pager(section,step) {
  section.querySelector('.rg-back').onclick=()=>step(-1);
  section.querySelector('.rg-forth').onclick=()=>step(1);
  section.onkeydown=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||section.querySelector('dialog[open]'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      step(e.key==='ArrowLeft'?-1:1);
    }
  };
}

export function renderPlace(root, target={}) {
  const stats=groups.map((r,i)=>`<button type="button" class="rg-bar" data-zone="${i}" aria-pressed="false"><span>${r.label}</span><i style="--amount:${r.records.length}"></i><b>${r.records.length}</b></button>`).join('');
  const locationIndex=places.map((p,i)=>`<button type="button" data-place="${p.id}" aria-pressed="false"><small>${pad(i+1)}</small>${p.label}<i></i></button>`).join('');
  root.innerHTML=shell('place',
    `<figure class="rg-map-figure">${mapChart(false)}${mapChart(true)}<figcaption>柱高  /  州市案例数　　菱点  /  区县代表点</figcaption></figure>
    <nav class="rg-location-list" aria-label="选择区县"><p>云南　·　5 州市　8 区县</p>${locationIndex}</nav>
    <aside class="rg-distribution" aria-label="各州市案例数">${stats}</aside>`,
    '<div class="rg-story" aria-live="polite"></div>');
  const section=root.querySelector('.rg-stage'),detail=section.querySelector('.rg-detail');
  const reading=section.querySelector('.rg-reading'),story=section.querySelector('.rg-story');
  connectSheet(section);
  let current=0;
  function choose(id){
    current=indexOfPlace(id);
    const p=places[current], [number,unit,what]=p.metric;
    section.querySelectorAll('[data-zone]').forEach(el=>el.setAttribute('aria-pressed',String(groups[el.dataset.zone].name===p.prefecture)));
    section.querySelectorAll('[data-place]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.place===id)));
    section.querySelectorAll('[data-thread]').forEach(el=>el.classList.toggle('rg-current',el.dataset.thread===id));
    reading.innerHTML=`<b>${pad(current+1)} / ${pad(places.length)}</b><span>${p.prefecture}　${p.label}</span>`;
    story.innerHTML=`<div class="rg-note"><p class="rg-coordinate">${p.lon.toFixed(2)}° E　${p.lat.toFixed(2)}° N</p>
      <h2>${p.site}</h2><div class="rg-stat"><strong class="pixel">${number}</strong><span>${unit}</span><small>${what}</small></div>
      <p class="rg-text">${p.note}</p>${p.eventDate?'<a class="rg-next" href="#origin" data-linked-event>时间轴 ↗</a>':''}</div>`;
    detail.innerHTML=placeDetails(p);
    section.querySelectorAll('[data-linked-event]').forEach(a=>a.href='#origin?date='+p.eventDate);
  }
  bindChart(section,'[data-zone]',el=>{
    const records=groups[el.dataset.zone].records;
    const i=records.indexOf(places[current]);
    choose(records[(i+1)%records.length].id);
  });
  bindChart(section,'[data-place]',el=>choose(el.dataset.place));
  pager(section,step=>choose(places[(current+step+places.length)%places.length].id));
  choose(indexOfPlace(target.id)!==-1 ? target.id : 'GEO-MENGHAI');
}

const years=Array.from(new Set(events.map(e=>e.date.slice(0,4))));
const kinds=Array.from(new Set(events.map(e=>e.kind)));

function eventsByYear() {
  const axis='<div class="rg-axis"><h3>年份</h3>'+kinds.map(kind=>`<span data-axis="${kind}">${kind}</span>`).join('')+'</div>';
  return axis+years.map(y=>{
    const records=events.filter(e=>e.date.startsWith(y));
    const buttons=kinds.map(kind=>`<div class="rg-lane" data-axis="${kind}">${records.filter(e=>e.kind===kind).map(e=>{
      const index=events.indexOf(e);
      return `<button class="rg-event-node" type="button" data-event="${index}" data-year="${y}" data-kind="${e.kind}" aria-pressed="false">
        <span class="rg-event-name">${e.short}</span><span class="rg-facet">${e.kind}</span></button>`;
    }).join('')}</div>`).join('');
    return `<div class="rg-event-year"><h3 class="pixel">${y}</h3>${buttons}</div>`;
  }).join('');
}

export function renderOrigin(root, target={}) {
  root.innerHTML=shell('origin',
    `<p class="rg-period"><span class="pixel">${years[0]}</span><i></i><span class="pixel">${years.at(-1)}</span></p>
     <section class="rg-timeline"><div class="rg-timehead"><div class="rg-filters" aria-label="筛选事件">
     ${['全部',...kinds].map(kind=>`<button type="button" data-filter="${kind}" aria-pressed="${kind==='全部'}">${kind} <small>${kind==='全部'?events.length:events.filter(e=>e.kind===kind).length}</small></button>`).join('')}</div>
     <a class="rg-history-link" href="#history">织造沿革　↗</a></div><div class="rg-rows">${eventsByYear()}</div></section>`,
    '<section class="rg-story" aria-live="polite"></section>');
  const section=root.querySelector('.rg-stage'),detail=section.querySelector('.rg-detail');
  const reading=section.querySelector('.rg-reading'),story=section.querySelector('.rg-story');
  connectSheet(section);
  let visible=events.slice(),current=0;
  function choose(index){
    current=index;
    const e=events[index], p=places.find(p=>p.id===e.place);
    section.querySelectorAll('[data-event]').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.event)===index)));
    section.querySelectorAll('.rg-event-year').forEach(el=>el.classList.toggle('rg-live-year',!!el.querySelector('[aria-pressed=true]')));
    const rows=section.querySelector('.rg-rows'),live=rows.querySelector('.rg-live-year');
    if(rows.scrollHeight>rows.clientHeight){
      const delta=live.getBoundingClientRect().top-rows.getBoundingClientRect().top;
      if(delta<0||delta+live.offsetHeight>rows.clientHeight)rows.scrollTop+=delta-(rows.clientHeight-live.offsetHeight)/2;
    }
    const when=e.date.replaceAll('-','.');
    const anchor=p?`<a class="rg-next" href="#place" data-linked-place>${p.label}地图 ↗</a>`:'';
    reading.innerHTML=`<b>${pad(visible.indexOf(e)+1)} / ${pad(visible.length)}</b><span>${e.publisher}</span>`;
    story.innerHTML=`<div class="rg-note"><div><small>${when}　 / 　${e.kind}</small><h2>${e.title}</h2></div><div><p class="rg-text">${e.summary}</p>${anchor}</div></div>`;
    detail.innerHTML=`<small>${when}</small><h2>${e.title}</h2><p>${e.summary}</p><div class="rg-sources"><small>${e.publisher}</small>${link(e.url,e.sourceTitle)}</div>${anchor}`;
    section.querySelectorAll('[data-linked-place]').forEach(a=>a.href='#place?id='+p.id);
  }
  bindChart(section,'[data-event]',el=>choose(Number(el.dataset.event)));
  bindChart(section,'[data-filter]',el=>{
    const filter=el.dataset.filter;
    visible=events.filter(e=>filter==='全部'||filter===e.kind);
    section.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
    section.querySelectorAll('[data-event]').forEach(b=>b.hidden=!visible.includes(events[b.dataset.event]));
    section.querySelectorAll('[data-axis]').forEach(b=>b.hidden=filter!=='全部'&&b.dataset.axis!==filter);
    section.querySelector('.rg-rows').classList.toggle('rg-focused',filter!=='全部');
    section.querySelectorAll('.rg-event-year').forEach(col=>col.hidden=!col.querySelector('[data-event]:not([hidden])'));
    choose(visible.includes(events[current])?current:events.indexOf(visible[0]));
  });
  pager(section,step=>{
    const i=visible.indexOf(events[current]);
    choose(events.indexOf(visible[(i+step+visible.length)%visible.length]));
  });
  if(target.node){
    const back=document.querySelector('.chapter-views a[href="#people"]');
    if(back)back.href='#people?node='+encodeURIComponent(target.node);
  }
  const match=events.findIndex(e=>e.date===target.date);
  choose(match===-1 ? events.findIndex(e=>e.date==='2013-03-11') : match);
}
