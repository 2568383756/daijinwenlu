import { patterns, nodes, links, sources, palette } from './assets/archive/records.js';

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
Object.keys(palette).forEach((a, i, colors) => {
  colors.slice(i + 1).forEach(b => {
    const count = countWhere(patterns, p => p.present.includes(a) && p.present.includes(b));
    if (count) pairs.push({ a, b, count, key: `${a}/${b}` });
  });
});
pairs.sort((a, b) => b.count - a.count);

const stageTitle = (en, title) => `<header class="ar-stage-title"><p class="ar-en">${en}</p><h1 class="pixel">${title}</h1></header>`;

function colorChord() {
  const colors = Object.keys(palette);
  const total = pairs.reduce((sum, p) => sum + 2 * p.count, 0);
  const gap = .052;
  const unit = (2 * Math.PI - gap * colors.length) / total;
  const slots = new Map();
  const bands = [], labels = [];
  const pt = (r, angle) => [272 + r * Math.cos(angle), 272 + r * Math.sin(angle)].map(n => n.toFixed(2)).join(' ');
  let cursor = -Math.PI * .52;
  for (const [index, color] of colors.entries()) {
    const start = cursor;
    const connected = pairs.filter(p => p.a === color || p.b === color);
    const other = p => p.a === color ? p.b : p.a;
    connected.sort((p, q) => ((colors.indexOf(other(p)) - index + colors.length) % colors.length) -
      ((colors.indexOf(other(q)) - index + colors.length) % colors.length));
    for (const pair of connected) {
      const end = cursor + unit * pair.count;
      slots.set(pair.key + color, [cursor, end]); cursor = end;
    }
    const mid = (start + cursor) / 2;
    const largeArc = cursor - start > Math.PI ? 1 : 0;
    bands.push(`<path d="M${pt(212,start)}A212 212 0 ${largeArc} 1 ${pt(212,cursor)}L${pt(197,cursor)}A197 197 0 ${largeArc} 0 ${pt(197,start)}Z" fill="${palette[color]}"/>`);
    const [x,y] = pt(237,mid).split(' ');
    labels.push(`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${colorNames[color]}</text>`);
    cursor += gap;
  }
  const ribbons = pairs.map(p => {
    const [a,b] = slots.get(p.key + p.a), [c,d] = slots.get(p.key + p.b);
    const path = `M${pt(193,a)}A193 193 0 0 1 ${pt(193,b)}Q272 272 ${pt(193,c)}A193 193 0 0 1 ${pt(193,d)}Q272 272 ${pt(193,a)}Z`;
    return `<path class="ar-ribbon" d="${path}" fill="${palette[p.a]}" role="button" tabindex="0" data-ribbon="${p.key}" aria-label="${colorNames[p.a]}与${colorNames[p.b]}，${p.count}幅" aria-pressed="false"><title>${colorNames[p.a]} × ${colorNames[p.b]}　${p.count} 幅</title></path>`;
  });
  return `<svg class="ar-chord" viewBox="0 0 544 544" aria-label="七个色系的共现弦图，弦宽对应共同出现的档案数。可选择色对。">
    ${ribbons.join('')}${bands.join('')}${labels.join('')}</svg>`;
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
  dialog.onclose = () => { if (opener.isConnected) opener.focus({ preventScroll: true }); };
  dialog.showModal();
}

export function renderPattern(root) {
  const batchSize = 15;
  let category = '', selectedPair = '', page = 0;
  root.innerHTML = `<article class="ar-page ar-pattern">
    <section class="ar-stage ar-pattern-stage" aria-label="配色共现展台">
    ${stageTitle('PATTERN ARCHIVE', '纹样档案与配色')}
    <div class="ar-chord-wrap">${colorChord()}</div>
    <div class="ar-stage-stat"><span class="ar-en">COLOR CO-OCCURRENCE</span><h2>色系共现</h2>
    <p>弦越宽，两种颜色在同一幅纹样中出现的次数越多。</p>
    <p class="ar-chart-method">130 幅纹样　/　7 个色系</p></div>
    <div class="ar-chord-read"><div aria-live="polite" data-chord-read></div>
    <button type="button" data-visit-index>查阅纹样档案 ↓</button><button type="button" data-chord-clear hidden>全部色对</button></div>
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
    <label class="ar-all-pairs">全部色对 <select data-pair-select><option value="">所有配色</option>${pairs.map(p => `<option value="${p.key}">${colorNames[p.a]} × ${colorNames[p.b]} · ${p.count} 幅</option>`).join('')}</select></label>
    <p class="ar-note ar-main-color">按主色统计，红色 57 幅，蓝色 32 幅。<br>测量方法　HSV-v1</p>
    </section>
    <section class="ar-index" aria-label="按题材和配色浏览"><div class="ar-title-row"><h2 class="pixel">图像索引</h2><span class="ar-en">INDEX</span></div>
    <div class="ar-filters" role="group" aria-label="选择题材">
    ${['', ...categories].map(c => `<button type="button" data-category="${c}" aria-pressed="${c === ''}">${c || '全部'} <small>${c ? countWhere(patterns, p => p.category === c) : patterns.length}</small></button>`).join('')}</div>
    <div class="ar-result-meta"><span aria-live="polite" data-results></span><button type="button" data-reset>清空筛选</button></div>
    <div class="ar-grid" data-grid></div><nav class="ar-pages" aria-label="纹样翻页" data-pages></nav></section></div>
    </div><dialog class="ar-dialog" aria-label="纹样档案详情"></dialog></article>`;
  const section = root.querySelector('.ar-pattern');
  function refresh() {
    const pair = pairs.find(p => p.key === selectedPair);
    const subset = patterns.filter(p => (!category || p.category === category) && (!pair || (p.present.includes(pair.a) && p.present.includes(pair.b))));
    const leader = pair || pairs[0];
    const read = section.querySelector('[data-chord-read]');
    read.innerHTML = `<p>${pair ? '当前色对' : '共现最多'}</p><h2>${colorNames[leader.a]} × ${colorNames[leader.b]}</h2><strong>${leader.count}</strong><small> 幅</small>`;
    section.querySelector('[data-chord-clear]').hidden = !pair;
    section.querySelector('[data-visit-index]').textContent = pair ? `查阅匹配档案（${subset.length}）↓` : '浏览纹样档案 ↓';
    section.querySelectorAll('[data-ribbon]').forEach(el => {
      el.classList.toggle('ar-quiet-ribbon', !!pair && el.dataset.ribbon !== selectedPair);
      el.setAttribute('aria-pressed', String(el.dataset.ribbon === selectedPair));
    });
    if (pair) {
      const selected = section.querySelector(`[data-ribbon="${pair.key}"]`);
      // Paint the active ribbon over crossing bands while retaining predictable keyboard order.
      const overlay = section.querySelector('.ar-ribbon-overlay');
      if (overlay) overlay.remove();
      const copy = document.createElementNS('http://www.w3.org/2000/svg','path');
      copy.setAttribute('d', selected.getAttribute('d'));
      copy.setAttribute('fill', selected.getAttribute('fill'));
      copy.setAttribute('class', 'ar-ribbon-overlay');
      selected.ownerSVGElement.append(copy);
    } else section.querySelector('.ar-ribbon-overlay')?.remove();
    const totalPages = Math.ceil(subset.length / batchSize);
    const first = page * batchSize;
    section.querySelectorAll('[data-category]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === category)));
    section.querySelectorAll('[data-pair]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pair === selectedPair)));
    section.querySelector('[data-pair-select]').value = selectedPair;
    section.querySelector('[data-reset]').hidden = !category && !pair;
    section.querySelector('[data-results]').textContent = [category || '全部题材', pair && `${colorNames[pair.a]} × ${colorNames[pair.b]}`, `${subset.length} 幅`].filter(Boolean).join(' / ');
    section.querySelector('[data-grid]').innerHTML = subset.length ? subset.slice(first, first + batchSize).map(p =>
      `<button type="button" class="ar-record" data-pattern="${p.id}"><span class="ar-record-img"><img loading="lazy" decoding="async" src="${imagePath(p.id, true)}" alt="${p.category}类纹样"></span>
       <span class="ar-record-id">${p.id}<i aria-hidden="true">↗</i></span></button>`).join('') : '<p class="ar-empty">这组题材与配色共收录 0 幅。</p>';
    section.querySelector('[data-pages]').innerHTML = totalPages > 1 ? `<button type="button" data-page="-1" ${page === 0 ? 'disabled' : ''}>← 上一页</button>
      <span>${page + 1} / ${totalPages}</span><button type="button" data-page="1" ${page + 1 >= totalPages ? 'disabled' : ''}>下一页 →</button>` : '';
  }
  section.querySelector('[data-pair-select]').onchange = e => { selectedPair = e.target.value; page = 0; refresh(); };
  function selectRibbon(el) {
    category = ''; selectedPair = selectedPair === el.dataset.ribbon ? '' : el.dataset.ribbon;
    page = 0; refresh();
  }
  section.addEventListener('keydown', e => {
    const ribbon = e.target.closest('[data-ribbon]');
    if (ribbon && ['Enter',' '].includes(e.key)) { e.preventDefault(); selectRibbon(ribbon); }
  });
  section.addEventListener('click', e => {
    const ribbon = e.target.closest('[data-ribbon]');
    if (ribbon) { selectRibbon(ribbon); return; }
    const b = e.target.closest('button');
    if (!b || b.closest('dialog')) return;
    if ('visitIndex' in b.dataset) {
      const index = section.querySelector('.ar-index'); index.scrollIntoView({block:'start'}); index.querySelector('button').focus({preventScroll:true}); return;
    }
    if ('chordClear' in b.dataset) { selectedPair=''; page=0; refresh(); return; }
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
}

const relationStyles = {
  kinship: ['亲属', ''], learning: ['家庭学艺', '6 3'], apprenticeship: ['师徒', '2 4'],
  co_organizing: ['合办', '10 3 2 3'], workshop_teaching: ['授课', '13 5']
};
const typeNames = { person: '人物', organization: '举办机构', training_event: '培训事件' };
const circleOrder = ['person-yuzhuang', 'person-yejuan', 'org-xishuangbanna-cultural-center', 'person-mime',
  'org-mengzhe-government', 'person-yuershuai', 'person-yula', 'event-manhong-training-2013', 'person-mixiangzai', 'person-mime-mother'];
const graphNodes = circleOrder.map((id, i) => {
  const node = nodes.find(n => n.id === id);
  const theta = -Math.PI / 2 + 2 * Math.PI * i / circleOrder.length;
  const dx = Math.cos(theta), dy = Math.sin(theta);
  return { ...node, x: 350 + 156 * dx, y: 224 + 156 * dy, tx: 350 + 177 * dx, ty: 224 + 180 * dy,
    align: Math.abs(dx) < .1 ? 'middle' : dx > 0 ? 'start' : 'end' };
});
const graphById = new Map(graphNodes.map(n => [n.id, n]));
function curve(link) {
  const s = graphById.get(link.s), t = graphById.get(link.t);
  const factor = link.type === 'kinship' ? .84 : link.type === 'learning' ? .33 : .51;
  const bend = link.type === 'kinship' ? .14 : link.type === 'learning' ? -.14 : .08;
  const x = 350 + ((s.x + t.x) / 2 - 350) * factor - (t.y - s.y) * bend;
  const y = 224 + ((s.y + t.y) / 2 - 224) * factor + (t.x - s.x) * bend;
  return `M${s.x} ${s.y} Q${x} ${y} ${t.x} ${t.y}`;
}
function nodeMark(n) {
  if (n.type === 'training_event') return '<path d="M0 -7 L7 0 0 7 -7 0 Z"/>';
  if (n.type === 'organization') return '<rect x="-5" y="-5" width="10" height="10"/>';
  return '<circle r="5"/>';
}
function svgNode(n) {
  const lines = n.id === 'person-mime-mother' ? ['米坎为', '（咪么母亲）'] : [n.label];
  return `<g class="ar-network-node" tabindex="0" role="button" data-node="${n.id}" aria-label="${typeNames[n.type]}，${n.label}" aria-pressed="false">
    <g transform="translate(${n.x},${n.y})"><circle class="ar-hit" r="16"/><g class="ar-node-ink">${nodeMark(n)}</g></g>
    <text class="ar-desktop-label" x="${n.tx}" y="${n.ty}" text-anchor="${n.align}" dominant-baseline="middle">${lines.map((l, i) => `<tspan x="${n.tx}" dy="${i ? '1.2em' : '0'}">${l}</tspan>`).join('')}</text>
    <text class="ar-mobile-label" x="${n.x}" y="${n.y + (n.y < 224 ? -12 : 22)}" text-anchor="${n.align === 'start' ? 'end' : n.align === 'end' ? 'start' : 'middle'}">${n.id === 'person-mime-mother' ? '米坎为' : n.label}</text></g>`;
}
function renderGraph() {
  return `<svg class="ar-network" viewBox="32 15 636 415" aria-label="传习关系图。可选择节点查看人物、机构和培训事件。">
    <circle class="ar-orbit" cx="350" cy="224" r="156"/>
    ${links.map(l => `<path class="ar-edge" data-from="${l.s}" data-to="${l.t}" d="${curve(l)}" stroke-dasharray="${relationStyles[l.type][1] || 'none'}"><title>${graphById.get(l.s).label} → ${graphById.get(l.t).label} · ${l.label}</title></path>`).join('')}
    ${graphNodes.map(svgNode).join('')}</svg>`;
}
function nodeButton(n, content = n.label) {
  return `<button type="button" data-node="${n.id}" aria-pressed="false">${content}</button>`;
}
export function renderPeople(root) {
  root.innerHTML = `<article class="ar-page ar-people"><section class="ar-stage ar-people-stage" aria-label="传习关系图展台">
    ${stageTitle('TRANSMISSION', '人物与传习')}
    <div class="ar-network-wrap">${renderGraph()}</div>
    <div class="ar-stage-stat"><span class="ar-en">TRANSMISSION NETWORK</span><h2>传习关系</h2><p>7 位传习人物、2 家举办机构与 1 场培训，通过 10 条档案关系相连。</p>
    <div class="ar-legend" aria-label="连线图例">${Object.entries(relationStyles).map(([, [label, dash]]) => `<span><svg viewBox="0 0 30 6" width="30" height="6" aria-hidden="true"><path d="M0 3H30" stroke="currentColor" stroke-width="2" stroke-dasharray="${dash || 'none'}"/></svg>${label}</span>`).join('')}</div></div>
    <div class="ar-node-controls"><button type="button" data-all>全部关系</button>
    <details class="ar-node-pick"><summary>节点索引 <span>10</span></summary><div class="ar-node-list" role="group" aria-label="选择档案节点">${graphNodes.map(n => nodeButton(n)).join('')}</div></details></div>
    <details class="ar-dossier"><summary><span class="ar-en">FIELD RECORD</span><strong data-dossier-label>传习档案</strong><span class="ar-toggle">＋</span></summary>
    <div data-dossier aria-live="polite"></div></details></section></article>`;
  const section = root.querySelector('.ar-people');
  function choose(id) {
    const current = graphById.get(id);
    const incident = links.filter(l => l.s === id || l.t === id);
    const connected = new Set([id, ...incident.flatMap(l => [l.s, l.t])]);
    const panel = section.querySelector('[data-dossier]');
    section.querySelector('[data-dossier-label]').textContent = current ? current.label : '传习档案';
    if (!current) {
      panel.innerHTML = `<h2 class="pixel">两代织手，<br>一场培训</h2>
        <p>玉儿甩十五岁随祖母玉庄学艺。2013 年，她走进曼洪村的培训班，将织锦技艺带给更多学员。</p>
        <ol class="ar-story">${['person-yuzhuang', 'person-yuershuai', 'event-manhong-training-2013'].map((key, i) =>
          `<li>${nodeButton(graphById.get(key), `<small>${['祖母','传习人','公共授课'][i]}</small><span>${graphById.get(key).label} ↗</span>`)}</li>`).join('')}</ol>
        <p class="ar-note">资料据传承人档案与曼洪村培训记录。</p>`;
    } else {
      const refs = [...new Set(incident.flatMap(l => l.sourceIds))].map(k => sources.find(s => s.id === k));
      panel.innerHTML = `<p class="ar-type">${typeNames[current.type]}</p><h2 class="pixel">${current.label}</h2>
        <p>${current.summary}</p>${current.region ? `<p class="ar-note">地区　${current.region}</p>` : ''}
        <h3>直接关系 <small>${incident.length}</small></h3><ul class="ar-linked">${incident.map(l => {
          const other = graphById.get(l.s === id ? l.t : l.s);
          return `<li>${nodeButton(other, `<small>${l.label}</small><span>${other.label} ↗</span>`)}<p>${l.summary}</p></li>`;
        }).join('')}</ul><details class="ar-sources"><summary>资料出处 · ${refs.length}</summary>${refs.map(s =>
          `<a target="_blank" rel="noopener" href="${s.url}">${s.id}　${s.title === '补充核验档案' ? '传承人资料' : s.title} ↗</a>`).join('')}</details>`;
    }
    section.querySelectorAll('[data-node]').forEach(el => {
      el.setAttribute('aria-pressed', String(el.dataset.node === id));
      el.classList.toggle('ar-dimmed', !!current && !connected.has(el.dataset.node));
    });
    section.querySelectorAll('.ar-edge').forEach(el => {
      const active = !!current && (id === el.dataset.from || id === el.dataset.to);
      el.classList.toggle('ar-highlight', active);
      el.classList.toggle('ar-dimmed', !!current && !active);
    });
    section.querySelector('[data-all]').setAttribute('aria-pressed', String(!current));
  }
  function activate(button) {
    const fromPanel = !!button.closest('[data-dossier]');
    choose(button.dataset.node || '');
    if (button.dataset.node) section.querySelector('.ar-dossier').open = true;
    else section.querySelector('.ar-dossier').open = false;
    const pick = section.querySelector('.ar-node-pick');
    if (pick.open) { pick.open = false; if (button.closest('.ar-node-list')) pick.querySelector('summary').focus({preventScroll:true}); }
    if (fromPanel) section.querySelector('[data-all]').focus({ preventScroll: true });
  }
  section.addEventListener('click', e => {
    const b = e.target.closest('[data-node], [data-all]');
    if (b) activate(b);
  });
  section.addEventListener('keydown', e => {
    const b = e.target.closest('g[data-node]');
    if (b && ['Enter', ' '].includes(e.key)) { e.preventDefault(); activate(b); }
  });
  choose('');
}
