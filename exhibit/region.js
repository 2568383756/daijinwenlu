import { map, places, events } from './assets/region/records.js';

const labelOffsets = {
  'GEO-JINGHONG': [5, -53],
  'GEO-MENGHAI': [-39, 19],
  'GEO-MENGLA': [42, 17],
  'GEO-JIANGCHENG': [43, -12],
  'GEO-MANGSHI': [-21, -24],
};
const regionNames = ['西双版纳傣族自治州', '普洱市', '德宏傣族景颇族自治州'];
const shortPlaces = ['西双版纳', '普洱', '德宏'];

function regionHeading(glyph, title, english, summary) {
  return `<header class="rg-heading">
    <div class="rg-heading-line"><span class="rg-glyph pixel" aria-hidden="true">${glyph}</span>
      <div><div class="rg-en">${english}</div><h1 class="pixel">${title}</h1></div>
    </div><p>${summary}</p></header>`;
}

function sourceLink(url, title) {
  return `<a class="rg-source" href="${url}" target="_blank" rel="noopener noreferrer">${title}<span aria-hidden="true"> ↗</span></a>`;
}

function caseMap() {
  const markers = places.map(p => {
    const [x, y] = map.points[p.id];
    const [dx, dy] = labelOffsets[p.id];
    const end = dx < 0 ? -6 : 6;
    return `<g class="rg-pin" data-place="${p.id}" role="button" tabindex="0"
        aria-label="查看${p.label}案例" aria-pressed="false" transform="translate(${x} ${y})">
        <title>${p.label} · ${p.site}</title>
        <path class="rg-leader" d="M0 0 L${dx} ${dy} h${end}"/>
        <circle class="rg-marker-halo" r="10"/><rect class="rg-marker" x="-3.5" y="-3.5" width="7" height="7"/>
        <text x="${dx + end * 1.5}" y="${dy + 4}" text-anchor="${dx < 0 ? 'end' : 'start'}">${p.label}</text>
        <circle class="rg-hit" r="10"/></g>`;
  }).join('');
  return `<svg class="rg-map" viewBox="58 35 550 530" role="group" aria-label="云南省五处傣锦案例的市县代表点">
    <defs>
      <path id="rg-outline" d="${map.outline}"/>
      <pattern id="rg-weave" width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 1H4 M5 4h2" stroke="#a1a19e" stroke-width=".65"/>
      </pattern>
      <pattern id="rg-mapgrid" width="45" height="45" patternUnits="userSpaceOnUse">
        <path d="M0 45V0H45" fill="none" stroke="#272727" stroke-width=".8"/>
      </pattern>
    </defs>
    <rect x="58" y="35" width="550" height="530" fill="url(#rg-mapgrid)"/>

    <use href="#rg-outline" fill="#484848" stroke="#92928c" stroke-width="1.2"/>
    <use href="#rg-outline" fill="url(#rg-weave)" opacity=".27"/>
    <text x="328" y="302" text-anchor="middle" class="rg-province">云 南</text>
    <g class="rg-north" aria-hidden="true"><path d="M566 110v-34m-5 10 5-10 5 10" fill="none" stroke="currentColor"/><text x="566" y="70" text-anchor="middle">N</text></g>
    ${markers}
    </svg>`;
}

function placeDetails(p) {
  const training = p.id === 'GEO-MENGHAI';
  return `<div class="rg-kicker">${p.prefecture}</div>
    <h2 class="pixel">${p.fullName}</h2>
    <div class="rg-coords">${p.lon.toFixed(2)}° E &nbsp; / &nbsp; ${p.lat.toFixed(2)}° N</div>
    <div class="rg-case-story"><h3>${p.site}</h3><p>${p.note}</p></div>
    ${training ? `<p class="rg-training-date">2013 年 3 月 11 日至 15 日</p>
    <dl class="rg-training"><div><dt>学员</dt><dd>70 <small>人</small></dd></div><div><dt>织机</dt><dd>70 <small>台</small></dd></div><div><dt>培训</dt><dd>5 <small>天</small></dd></div></dl>` : ''}
    <div class="rg-evidence"><h3>文献来源</h3>${p.evidence.map(e=>sourceLink(e.url,e.title)).join('')}</div>
    ${training ? '<a class="rg-related" href="#origin" data-manhong>沿时间轴查看曼洪培训 <span aria-hidden="true">→</span></a>' : ''}`;
}

let originSelection = 0;

export function renderPlace(root) {
  root.innerHTML = `<section class="rg-section">
    ${regionHeading('域','地域案例','GEOGRAPHIC DISTRIBUTION','从德宏到西双版纳，沿五处市县案例查阅织锦村寨、织作活动与田野记录。')}
    <div class="rg-atlas">
      <aside class="rg-index"><div class="rg-striphead"><h2>地点索引</h2><span>05</span></div>
        <div class="rg-location-list">${places.map((p,i)=>`<button type="button" data-place="${p.id}" aria-pressed="false"><span class="rg-number">0${i+1}</span><b>${p.label}</b><span class="rg-choice-mark" aria-hidden="true">↗</span></button>`).join('')}</div>
        <div class="rg-distribution"><h3>各州市收录案例数</h3>${regionNames.map((name,i)=>{
          const count = places.filter(p=>p.prefecture===name).length;
          return `<div class="rg-bar-row"><span>${shortPlaces[i]}</span><i style="--n:${count}" aria-hidden="true"></i><b>${count}</b></div>`;
        }).join('')}</div>
      </aside>
      <figure class="rg-map-figure">${caseMap()}<figcaption>市县代表点 <span>·</span> 每个点对应一处收录案例</figcaption></figure>
      <aside class="rg-detail" aria-label="当前地域案例" aria-live="polite"></aside>
    </div>
    <footer class="rg-provenance">地图资料　${sourceLink('https://www.geoboundaries.org/api/current/gbOpen/CHN/ADM1/', 'geoBoundaries · 云南省界')}　${sourceLink('https://www.geonames.org/', 'GeoNames · 市县坐标')}</footer>
  </section>`;
  const section = root.querySelector('.rg-section');
  const detail = section.querySelector('.rg-detail');
  const selectors = [...section.querySelectorAll('[data-place]')];
  function choose(id) {
    selectors.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.place===id)));
    detail.innerHTML = placeDetails(places.find(p=>p.id===id));
    detail.querySelector('[data-manhong]')?.addEventListener('click',()=>{ originSelection = events.findIndex(e=>e.date==='2013-03-11'); });
  }
  selectors.forEach(el=>{
    el.addEventListener('click',()=>choose(el.dataset.place));
    if (el.tagName.toLowerCase()==='g') el.addEventListener('keydown',e=>{
      if (e.key==='Enter'||e.key===' ') { e.preventDefault(); choose(el.dataset.place); }
    });
  });
  choose('GEO-MENGHAI');
}

const yearOf = e=>Number(e.date.slice(0,4));
const firstYear = yearOf(events[0]);
const lastYear = yearOf(events.at(-1));
const years = Array.from({length:lastYear-firstYear+1},(_,i)=>firstYear+i);

function chronology() {
  return `<figure class="rg-timeplot">
    <div class="rg-striphead"><h2>年度事件分布</h2><span>单位 · 项</span></div>
    <div class="rg-timeline-bars">${years.map(year=>{
      const count = events.filter(e=>yearOf(e)===year).length;
      return count ? `<button class="rg-year" type="button" data-year="${year}" aria-label="${year} 年，${count} 项事件" aria-pressed="false">
        <span class="rg-stick"><span style="--n:${count}"><b>${count}</b></span></span><span class="rg-tick">${year}</span>
        </button>` : '<span class="rg-year rg-empty" aria-hidden="true"><span class="rg-stick"></span></span>';
    }).join('')}</div></figure>`;
}

function eventDetails(e) {
  return `<p>${e.summary}</p><div class="rg-document"><span>${e.publisher}</span>${sourceLink(e.url,e.sourceTitle)}</div>
    ${e.date==='2013-03-11'?'<a class="rg-related" href="#place">查看曼洪村地域案例 <span aria-hidden="true">→</span></a>':''}`;
}

export function renderOrigin(root) {
  root.innerHTML = `<section class="rg-section rg-history">
    ${regionHeading('源','保护与传习','PROTECTION & TRANSMISSION','从国家级非遗名录到村寨课堂，七份事件记录串起傣族织锦技艺的保护与传习。')}
    <div class="rg-period"><span>2008</span><i aria-hidden="true"></i><span>2024</span></div>
    ${chronology()}
    <div class="rg-event-list">${events.map((e,i)=>`<article class="rg-event">
      <h2><button type="button" class="rg-event-button" aria-controls="rg-event-${i}" aria-expanded="false" data-event="${i}">
      <time datetime="${e.date}">${e.date.replaceAll('-','.')}</time><span>${e.title}</span><b aria-hidden="true">＋</b></button></h2>
      <div id="rg-event-${i}" class="rg-event-body" hidden>${eventDetails(e)}</div></article>`).join('')}</div>
  </section>`;
  const section = root.querySelector('.rg-history');
  const yearButtons = [...section.querySelectorAll('[data-year]')];
  const rows = [...section.querySelectorAll('[data-event]')];
  function select(i) {
    rows.forEach((row,index)=>{
      const expanded = index===i;
      row.setAttribute('aria-expanded',String(expanded));
      row.lastElementChild.textContent = expanded ? '－' : '＋';
      row.closest('article').querySelector('.rg-event-body').hidden = !expanded;
    });
    yearButtons.forEach(el=>el.setAttribute('aria-pressed',String(i>=0 && yearOf(events[i])===Number(el.dataset.year))));
  }
  rows.forEach((row,i)=>row.addEventListener('click',()=>select(row.getAttribute('aria-expanded')==='true' ? -1 : i)));
  yearButtons.forEach(b=>b.addEventListener('click',()=>{
    const i = events.findIndex(e=>yearOf(e)===Number(b.dataset.year));
    select(i);
    rows[i].focus({preventScroll:true});
    rows[i].scrollIntoView({block:'nearest',behavior:'instant'});
  }));
  select(originSelection);
  originSelection = 0;
}
