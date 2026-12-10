import { map, places, events } from './assets/region/records.js';

const regions = [
  ['西双版纳', '西双版纳傣族自治州'],
  ['普洱', '普洱市'],
  ['德宏', '德宏傣族景颇族自治州']
];
const headings = {
  place:['域','地域案例','GEOGRAPHIC DISTRIBUTION'],
  origin:['源','保护与传习','PROTECTION & TRANSMISSION']
};
const shortEvents = [
  '列入国家级非遗名录','叶娟入选代表性传承人','传习所挂牌',
  '曼洪村培训开班','玉儿甩入选代表性传承人','纳入传统工艺振兴目录','西双版纳非遗公开课'
];
const dateFrac = events.map(e => Date.parse(e.date));
const duration = dateFrac.at(-1) - dateFrac[0];
const pad = n => String(n).padStart(2,'0');
let linkedEvent = null;

function heading(key) {
  const [glyph,title,en] = headings[key];
  return `<header class="rg-heading"><span class="rg-glyph pixel" aria-hidden="true">${glyph}</span>
    <div><p class="rg-en" lang="en">${en}</p><h1 class="pixel">${title}</h1></div></header>`;
}

function link(url,title) {
  return `<a class="rg-source" href="${url}" target="_blank" rel="noopener noreferrer">${title} <span aria-hidden="true">↗</span></a>`;
}

function shell(kind,chart,other) {
  return `<section class="rg-stage rg-${kind}">${heading(kind)}${chart}${other}
    <div class="rg-bottom"><span class="rg-reading" aria-live="polite"></span>
      <button type="button" class="rg-open" aria-controls="rg-document" aria-expanded="false">查看记录 <span aria-hidden="true">↗</span></button></div>
    <aside id="rg-document" class="rg-sheet" aria-label="文献记录" hidden>
      <div class="rg-sheet-head"><span>文献记录</span><button type="button" class="rg-close" aria-label="收起文献记录">收起 ×</button></div>
      <div class="rg-detail"></div></aside></section>`;
}

// The upper pins use the mean of the projected case locations in each prefecture.
const groupedRegions = regions.map(([label, name]) => {
  const records = places.filter(place => place.prefecture === name);
  const center = [0, 1].map(axis => records.reduce((sum, p) => sum + map.points[p.id][axis], 0) / records.length);
  return {label, name, records, center};
});

function mapChart(compact) {
  const key = compact ? 'm' : 'd';
  const projection = compact ? {sx:0.83, sy:0.89, tx:-67, ty:-30} : {sx:1.79, sy:0.37, tx:-134, ty:310};
  const {sx,sy,tx,ty} = projection;
  const offsets = compact
    ? [[16,-40],[-20,22],[16,19],[13,-7],[-5,-25]]
    : [[-2,-44],[-34,16],[34,18],[42,-20],[-19,-21]];
  const markers = places.map((p,i) => {
    const [ox,oy] = map.points[p.id], x = ox*sx+tx, y = oy*sy+ty;
    const [dx,dy] = offsets[i], sign = dx < 0 ? -1 : 1;
    return `<g class="rg-pin" data-place="${p.id}" tabindex="0" role="button" aria-label="查看${p.label}的文献记录" aria-pressed="false" transform="translate(${x} ${y})">
      <title>${p.label} · ${p.site}</title><path class="rg-leader" d="M0 0l${dx} ${dy}h${sign*8}"/>
      <text x="${dx+sign*12}" y="${dy+4}" text-anchor="${sign>0?'start':'end'}">${p.label}</text>
      <circle class="rg-ring" r="6"/><rect class="rg-core" x="-2.5" y="-2.5" width="5" height="5"/><circle class="rg-hit" r="9"/></g>`;
  }).join('');

  function plate(x,y,upper) {
    const surface = upper ? '#777775' : compact ? '#636361' : '#303030';
    return `<g class="rg-projection" data-map-level="${upper?'summary':'locations'}" transform="translate(${x},${y}) scale(${sx},${sy})">
      <use href="#rg-outline-${key}" transform="translate(0,${compact?7:17})" fill="#181818" stroke="#676762" stroke-width="1" vector-effect="non-scaling-stroke"/>
      <use href="#rg-outline-${key}" transform="translate(0,${compact?3:8})" fill="#41413e"/>
      <use href="#rg-outline-${key}" fill="${surface}" stroke="${upper?'#a3a39f':'#7d7d78'}" stroke-width="0.8" vector-effect="non-scaling-stroke"/>
      ${upper?'':`<use href="#rg-outline-${key}" fill="url(#rg-weave-${key})" opacity=".7"/>`}
    </g>`;
  }

  const upperTx = tx+24, upperTy = 80;
  const bars = compact ? '' : groupedRegions.map((region,i) => {
    const x = upperTx + region.center[0]*sx, y = upperTy + region.center[1]*sy;
    const n = region.records.length, height = n*64;
    const labelX = i === 2 ? -13 : 13;
    return `<g class="rg-pillar-group" data-zone="${i}" role="button" tabindex="0" aria-pressed="false" aria-label="${region.label}，${n}处市县案例" transform="translate(${x} ${y})">
      <title>${region.label} · ${n} 处案例</title><ellipse cx="0" cy="0" rx="13" ry="4" fill="#1d1d1c" stroke="#c4c4bf"/>
      <g class="rg-pillar-stack">${Array.from({length:n},(_,j)=>`<rect class="rg-pillar-segment" x="-5.5" y="${-(j+1)*64}" width="11" height="63.5"/>`).join('')}</g>
      <rect class="rg-pillar-cap" x="-5.5" y="${-height}" width="11" height="4"/>
      <text class="rg-pillar-value" x="0" y="${-height-10}" text-anchor="middle">${n}</text>
      <text class="rg-pillar-name" x="${labelX}" y="${-height+9}" text-anchor="${labelX<0?'end':'start'}">${region.label}</text>
      <rect class="rg-hit" x="-11" y="${-height-5}" width="22" height="${height+10}"/>
    </g>`;
  }).join('');
  return `<svg class="rg-map rg-${compact?'small':'wide'}" viewBox="${compact?'0 0 425 483':'0 12 925 542'}" role="group" aria-label="${compact?'云南五处市县代表点':'云南地域案例，上层为州市案例数，下层为五处市县代表点'}">
    <defs><path id="rg-outline-${key}" d="${map.outline}"/><pattern id="rg-weave-${key}" width="6" height="${compact?4:7}" patternUnits="userSpaceOnUse"><path d="M0 1h2m1 2h2" fill="none" stroke="#a09f9b" stroke-width="0.9"/></pattern></defs>
    ${compact?'':plate(upperTx,upperTy,true)}${bars}${plate(tx,ty,false)}
    <text class="rg-province" x="${330*sx+tx}" y="${288*sy+ty}" text-anchor="middle">云 南</text>
    ${markers}</svg>`;
}

function placeDetails(p) {
  const training = p.id==='GEO-MENGHAI';
  return `<small>${p.prefecture}</small><h2>${p.fullName}</h2><p class="rg-coords">${p.lon.toFixed(2)}° E · ${p.lat.toFixed(2)}° N</p>
    <h3>${p.site}</h3><p>${p.note}</p>
    ${training?`<p class="rg-coords">2013 年 3 月 11 日至 15 日</p><dl class="rg-metrics">${[['学员','70 人'],['织机','70 台'],['培训','5 天']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`:''}
    <div class="rg-sources"><small>文献出处</small>${p.evidence.map(e=>link(e.url,e.title)).join('')}</div>
    ${training?'<a class="rg-related" href="#origin" data-manhong>查看曼洪培训事件 →</a>':''}
    <div class="rg-map-source"><small>地图资料</small>${link('https://www.geoboundaries.org/api/current/gbOpen/CHN/ADM1/','geoBoundaries · 云南省界')} ${link('https://www.geonames.org/','GeoNames · 市县坐标')}</div>`;
}

function connectSheet(section) {
  const sheet=section.querySelector('.rg-sheet'),open=section.querySelector('.rg-open'),close=sheet.querySelector('.rg-close');
  let opener=open;
  function show(trigger=open){
    opener=trigger;sheet.hidden=false;open.setAttribute('aria-expanded','true');close.focus({preventScroll:true});
  }
  function hide(){
    sheet.hidden=true;open.setAttribute('aria-expanded','false');
    if(opener?.isConnected) opener.focus({preventScroll:true});
  }
  open.onclick=()=>show();close.onclick=hide;
  section.addEventListener('keydown',e=>{if(e.key==='Escape' && !sheet.hidden){e.preventDefault();hide();}});
  return {show,sheet};
}

function onChartAction(section,selector,callback){
  section.querySelectorAll(selector).forEach(el=>{
    el.addEventListener('click',()=>callback(el));
    if(el.tagName.toLowerCase()==='g') el.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();callback(el);}
    });
  });
}

export function renderPlace(root) {
  const stats=groupedRegions.map((r,i) => `<button type="button" class="rg-bar" data-zone="${i}" aria-pressed="false"><span>${r.label}</span><i style="--amount:${r.records.length}"></i><b>${r.records.length}</b></button>`).join('');
  root.innerHTML=shell('place',`<figure class="rg-map-figure">${mapChart(false)}${mapChart(true)}<figcaption><i></i> 市县代表点 · 每点一处案例</figcaption></figure>`,
    `<nav class="rg-location-list" aria-label="市县案例">${places.map((p,i)=>`<button type="button" data-place="${p.id}" aria-pressed="false"><small>${pad(i+1)}</small>${p.label}</button>`).join('')}</nav>
     <div class="rg-level-key" aria-hidden="true"><span><i></i>上层　州市案例数</span><span><i></i>下层　市县代表点</span></div>
     <aside class="rg-distribution"><h2>各州市案例数</h2>${stats}</aside>`);
  const section=root.querySelector('.rg-stage'),detail=section.querySelector('.rg-detail'),reading=section.querySelector('.rg-reading');
  const drawer=connectSheet(section);
  function choose(id,trigger){
    const p=places.find(p=>p.id===id);
    section.querySelectorAll('[data-zone]').forEach(el=>el.setAttribute('aria-pressed',String(groupedRegions[Number(el.dataset.zone)].name===p.prefecture)));
    section.querySelectorAll('[data-member]').forEach(el=>el.removeAttribute('data-member'));
    section.querySelectorAll('[data-place]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.place===id)));
    reading.innerHTML=`<b>${p.label}</b><span>${p.site}</span>`;
    detail.innerHTML=placeDetails(p);
    detail.querySelector('[data-manhong]')?.addEventListener('click',()=>{linkedEvent=events.findIndex(e=>e.date==='2013-03-11')});
    if(trigger) drawer.show(trigger);
  }
  function chooseRegion(index,trigger) {
    const r=groupedRegions[index];
    section.querySelectorAll('[data-zone]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.zone)===index)));
    section.querySelectorAll('[data-place]').forEach(el=>{
      el.setAttribute('aria-pressed','false');
      el.toggleAttribute('data-member',r.records.some(p=>p.id===el.dataset.place));
    });
    reading.innerHTML=`<b>${r.label}</b><span>${r.records.length} 处市县案例</span>`;
    detail.innerHTML=`<small>州市案例数</small><h2>${r.name}</h2><p class="rg-zone-total">${r.records.length} <small>处</small></p>
      <ul class="rg-zone-cases">${r.records.map(p=>`<li><button type="button" data-open-case="${p.id}"><b>${p.label}</b><span>${p.site}</span><i aria-hidden="true">↗</i></button></li>`).join('')}</ul>
      <p class="rg-zone-source">柱高按收录市县案例数绘制，柱底取本组案例代表点的平均位置。</p>`;
    detail.querySelectorAll('[data-open-case]').forEach(el=>el.onclick=()=>{
      choose(el.dataset.openCase);
      section.querySelector('.rg-close').focus({preventScroll:true});
    });
    drawer.show(trigger);
  }
  onChartAction(section,'[data-zone]',el=>chooseRegion(Number(el.dataset.zone),el));
  onChartAction(section,'[data-place]',el=>choose(el.dataset.place,el));
  choose('GEO-MENGHAI');
}

function chronology(compact) {
  const coords=compact?
    [[45,48],[207,89],[45,166],[207,222],[45,305],[207,354],[208,453]]:
    [[47,173],[116,396],[272,242],[397,442],[707,150],[750,358],[1142,205]];
  const base=compact?181:292,lo=compact?34:65,len=compact?418:1077;
  const axis=compact?`M${base} ${lo}v${len}`:`M${lo} ${base}h${len}`;
  const ticks=Array.from({length:17},(_,i)=>{
    const k=lo+len*i/16;
    return compact?`M${base-4} ${k}h8`:`M${k} ${base-4}v8`;
  }).join('');
  const labels=events.map((e,i)=>{
    const at=lo+len*(dateFrac[i]-dateFrac[0])/duration, [tx,ty]=coords[i];
    const [x,y]=compact?[base,at]:[at,base];
    const right=compact && tx>base;
    const align=compact?'start':i===0||i===1?'start':i===6?'end':'middle';
    const elbow=compact?`M${x},${y} L${right?base+10:base-10},${y} L${right?tx-6:base-25},${ty-3}`
      :`M${x},${y} V${y+(ty-y)*.54} L${tx},${ty+(ty>y?-27:29)}`;
    const hitX=align==='middle'?-90:align==='end'?-157:0;
    const label=shortEvents[i];
    const lines=compact&&label.length>8?[label.slice(0,6),label.slice(6)]:[label];
    return `<g class="rg-event-node" data-event="${i}" data-year="${e.date.slice(0,4)}" aria-pressed="false" role="button" tabindex="0" aria-label="${e.date}，${e.title}，查看文献">
      <title>${e.title}</title><path class="rg-leader" d="${elbow}"/>
      <circle cx="${x}" cy="${y}" class="rg-ring" r="${compact?4:6}"/><rect x="${x-2}" y="${y-2}" width="4" height="4" class="rg-core"/>
      <g transform="translate(${tx} ${ty})" text-anchor="${align}"><rect class="rg-hit" x="${hitX}" y="-18" width="${compact?112:173}" height="${compact?49:46}"/>
      <text class="rg-event-date">${e.date.replaceAll('-','.')}</text><text class="rg-event-name">${lines.map((l,j)=>`<tspan x="0" y="${(compact?17:24)+j*17}">${l}</tspan>`).join('')}</text></g></g>`;
  }).join('');
  return `<svg class="rg-timeplot rg-${compact?'small':'wide'}" viewBox="${compact?'27 0 320 500':'0 65 1200 430'}" role="group" aria-label="2008 至 2024 年七项保护传习事件，按实际日期定位">
    <path class="rg-axis" d="${axis}"/><path class="rg-ticks" d="${ticks}"/>${labels}</svg>`;
}

export function renderOrigin(root) {
  root.innerHTML=shell('origin',`<figure class="rg-timefigure">${chronology(false)}${chronology(true)}<figcaption>2008—2024　·　七项文献事件</figcaption></figure>`,
    '<div class="rg-period"><span>2008</span><i></i><span>2024</span></div>');
  const section=root.querySelector('.rg-stage'),detail=section.querySelector('.rg-detail'),reading=section.querySelector('.rg-reading');
  const drawer=connectSheet(section);
  function choose(i,trigger){
    const e=events[i];
    section.querySelectorAll('[data-event]').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.dataset.event)===i)));
    reading.innerHTML=`<b>${pad(i+1)} / ${pad(events.length)}</b><span>${shortEvents[i]}</span>`;
    detail.innerHTML=`<small>${e.date}</small><h2>${e.title}</h2><p>${e.summary}</p><div class="rg-sources"><small>${e.publisher}</small>${link(e.url,e.sourceTitle)}</div>
      ${e.date==='2013-03-11'?'<a class="rg-related" href="#place">查看曼洪村地域案例 →</a>':''}`;
    if(trigger)drawer.show(trigger);
  }
  onChartAction(section,'[data-event]',el=>choose(Number(el.dataset.event),el));
  choose(linkedEvent??0);
  if(linkedEvent!==null)drawer.show();
  linkedEvent=null;
}
