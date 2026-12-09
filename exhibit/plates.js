const groups = [
  {
    title: '工艺与历史',
    figures: [
      ['01', '纹样题材构成', '查看纹样档案', 'pattern'],
      ['02', '经纬组织结构', '查看织机与经纬', 'tool-5'],
      ['03', '织造工具与材料', '查看织造工艺', 'craft'],
      ['04', '傣锦织造工序', '查看织造工艺', 'craft'],
      ['05', '保护与传习时间轴', '浏览历史事件', 'origin']
    ]
  },
  {
    title: '纹样与人文',
    figures: [
      ['06', '色系共现关系', '查看配色与样本', 'pattern'],
      ['07', '单幅样本色系占比', '查看纹样档案', 'pattern'],
      ['08', '织锦制品应用分类'],
      ['09', '地域案例数量', '查看地域案例', 'place'],
      ['10', '村寨与人物线索', '查看人物与传习', 'people'],
      ['11', '题材与主色关系', '查看纹样档案', 'pattern'],
      ['12', '代表纹样图谱', '查看纹样档案', 'pattern'],
      ['13', '地域案例点位', '查看地域案例', 'place']
    ]
  }
];
const platePath = id => new URL(`./assets/plates/${id}.svg`, import.meta.url).href;

export function renderPlates(root) {
  let group = 0, figure = 0;
  root.classList.add('pl-collection');
  root.innerHTML = `<header class="pl-header"><div><p class="pl-en">FIGURE INDEX</p><h2 class="pixel">展陈图集</h2></div>
    <span class="pl-total"><b>13</b> 幅图表</span></header>
    <div class="pl-groups" role="group" aria-label="选择图表主题">${groups.map((g, i) =>
      `<button type="button" data-pl-group="${i}"><span>${g.title}</span><small>${g.figures.length} 幅</small></button>`).join('')}</div>
    <div class="pl-layout"><figure class="pl-feature"><button class="pl-preview" type="button" data-pl-open>
      <img alt="" loading="lazy" decoding="async"><span>放大图表 <i aria-hidden="true">⤢</i></span></button>
      <figcaption><div><span class="pl-en" data-pl-id></span><h3 class="pixel" data-pl-title></h3></div>
      <a class="pl-visit" data-pl-route></a></figcaption></figure>
    <nav class="pl-list" aria-label="切换图表" data-pl-list></nav></div>
    <dialog class="pl-dialog" aria-label="图表大图"><div class="pl-dialog-box"><header><div><span class="pl-en" data-pl-full-id></span>
    <h3 class="pixel" data-pl-full-title></h3></div><button type="button" data-pl-close aria-label="关闭图表大图">关闭 ×</button></header>
    <div class="pl-controls"><div role="group" aria-label="调整图表大小"><button type="button" data-pl-scale="-1" aria-label="缩小图表">−</button>
    <output data-pl-zoom>100%</output><button type="button" data-pl-scale="1" aria-label="放大图表">＋</button>
    <button type="button" data-pl-fit>适应窗口</button></div><a target="_blank" rel="noopener" data-pl-original>打开原图 ↗</a></div>
    <div class="pl-viewer" tabindex="0" role="region" aria-label="图表，可滚动查看放大的细节"><img alt="" data-pl-full></div></div></dialog>`;
  const find = key => root.querySelector(`[data-pl-${key}]`);
  const preview = find('open'), image = preview.querySelector('img'), dialog = root.querySelector('dialog');
  function selectFigure(index) {
    figure = index;
    const [id, title, linkText, route] = groups[group].figures[index];
    image.src = platePath(id);
    image.alt = title;
    preview.setAttribute('aria-label', `放大图表，${title}`);
    find('id').textContent = `FIG. ${id}`;
    find('title').textContent = title;
    const link = find('route');
    link.hidden = !route;
    if (route) { link.href = `#${route}`; link.textContent = `${linkText} →`; }
    else { link.removeAttribute('href'); link.textContent = ''; }
    root.querySelectorAll('[data-pl-fig]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.plFig) === index)));
  }
  function selectGroup(index) {
    group = index;
    root.querySelectorAll('[data-pl-group]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.plGroup) === index)));
    find('list').innerHTML = groups[group].figures.map(([id, title], i) =>
      `<button type="button" data-pl-fig="${i}"><span class="pl-no">${id}</span><span>${title}</span><i aria-hidden="true">●</i></button>`).join('');
    selectFigure(0);
  }
  let zoomStep = 0;
  const scales = [100, 125, 150, 200, 300];
  function zoom(delta = null) {
    zoomStep = delta === null ? 0 : Math.max(0, Math.min(scales.length - 1, zoomStep + delta));
    const size = scales[zoomStep];
    find('full').style.width = `${size}%`;
    find('zoom').textContent = `${size}%`;
    root.querySelector('[data-pl-scale="-1"]').disabled = zoomStep === 0;
    root.querySelector('[data-pl-scale="1"]').disabled = zoomStep === scales.length - 1;
  }
  function open() {
    const [id, title] = groups[group].figures[figure];
    find('full-id').textContent = `FIG. ${id}`;
    find('full-title').textContent = title;
    find('full').src = platePath(id);
    find('full').alt = title;
    find('original').href = platePath(id);
    zoom();
    dialog.showModal();
    const viewer = root.querySelector('.pl-viewer');
    viewer.scrollTo(0, 0);
    find('close').focus({preventScroll: true});
  }
  dialog.onclose = () => { if (root.isConnected) preview.focus({preventScroll: true}); };
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  root.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('plGroup' in b.dataset) selectGroup(Number(b.dataset.plGroup));
    if ('plFig' in b.dataset) selectFigure(Number(b.dataset.plFig));
    if ('plOpen' in b.dataset) open();
    if ('plScale' in b.dataset) zoom(Number(b.dataset.plScale));
    if ('plFit' in b.dataset) { zoom(); root.querySelector('.pl-viewer').scrollTo(0, 0); }
    if ('plClose' in b.dataset) dialog.close();
  };
  selectGroup(0);
}
