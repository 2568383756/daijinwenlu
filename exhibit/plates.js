const figures = [
  ['纹样题材构成','pattern','纹样档案'],['经纬组织结构','tool-5','织机与经纬'],['织造工具与材料','craft','织造工艺'],
  ['傣锦织造工序','craft','织造工艺'],['保护与传习时间轴','origin','保护与传习'],['色系共现关系','pattern','纹样配色'],
  ['单幅样本色系占比','pattern','纹样配色'],['织锦制品应用分类','collection','馆藏织物'],['地域案例数量','place','地域案例'],
  ['村寨与人物线索','people','人物与传习'],['题材与主色关系','pattern','纹样配色'],['代表纹样图谱','pattern','纹样档案'],['地域案例点位','place','地域案例']
];
const appendix = [
  '每幅纹样归入一种题材，弧长表示该类的档案数量。','纵向为经线，横向为纬线。相邻纬线交替从经线上下穿过。','外弧为工具，内弧为材料。节点编号对应五个工艺阶段。',
  '沿工序次序读图，可进入工艺现场查看人物动作。','2008 至 2026 年的 15 条记录按日期排列，朱红菱点标记传习活动。','两种色系在同一幅图中各占有效彩色像素的 5% 及以上，计为一次共现。',
  '各色带长度表示该色系占样本有效彩色像素的比例。','按文献记载的制品名称，分为服饰与随身、家用和仪式三类。','每段织纹代表一个区县，8 个区县分布在云南的 5 个州市。',
  '从市县、村寨读到相应的人物和活动记录。','外环为五类题材，内环为对应档案的主色系。','四幅代表纹样按档案编号排列。','菱点标记 8 个区县的代表坐标，经纬度保留两位小数。'
];
const idFor = i=>String(i+1).padStart(2,'0');
const linkFor = i=>'#fig-'+idFor(i);
// These atlas plates pair a main plot and its key side by side. Stack the two regions on portrait screens.
const portraitRegions = {
  0:[[34,111,506,365],[537,120,380,338]],
  1:[[65,117,513,347],[600,150,310,253]],
  5:[[110,116,410,374],[607,139,311,298]],
  10:[[36,119,545,360],[581,123,345,348]],
  12:[[22,116,445,358],[476,116,449,338]]
};
function sectionName(i){return i<5?'工艺与历史':'纹样与人文';}
function sliceView(path,box){
  const [x,y,width,height]=box, view=box.join(' ');
  return `<svg viewBox="${view}" aria-hidden="true"><svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="${view}" overflow="hidden"><image href="${path}" width="960" height="540"/></svg></svg>`;
}
function indexLinks(from,to,active){
  return figures.slice(from,to).map(([title],j)=>{const i=from+j;return `<a href="${linkFor(i)}" ${i===active?'aria-current="page"':''}><span>${idFor(i)}</span>${title}</a>`;}).join('');
}
export function renderFigure(root,id){
  const index=Number(id)-1, [title,route,chapter]=figures[index], path='./assets/plates/'+id+'.svg';
  const slices=portraitRegions[index];
  const adjacent=step=>linkFor((index+step+figures.length)%figures.length);
  root.innerHTML=`<article class="plate-stage" style="--plate-progress:${(index+1)/figures.length*100}%">
    <header class="plate-head"><div><p class="plate-section">图集　/　${sectionName(index)}</p><h1 class="pixel">${title}</h1></div><button class="plate-catalog" type="button">图表目录 <span>▤</span></button></header>
    <div class="plate-canvas ${slices?'has-slices':''}" tabindex="0" role="region" aria-label="${title}，用左右方向键切换图表">
      <div class="plate-drawing" role="img" aria-label="${title}">${sliceView(path,[19,92,922,394])}</div>
      ${slices?`<div class="plate-portrait" role="img" aria-label="${title}，图形和图例">${slices.map(b=>sliceView(path,b)).join('')}</div>`:`<picture class="plate-mobile-sheet"><source media="(max-width:700px) and (orientation:portrait)" srcset="./assets/plates/mobile/${id}.svg"><img src="${path}" alt="${title}"></picture>`}
    </div>
    <p class="plate-caption">${appendix[index]}</p>
    <div class="plate-foot"><div class="plate-pager"><a href="${adjacent(-1)}" aria-label="上一幅图表">←</a><span>${id} <i>/ 13</i></span><a href="${adjacent(1)}" aria-label="下一幅图表">→</a></div>
    <div class="plate-actions"><button type="button" data-enlarge aria-pressed="false">放大</button>${route?`<a href="#${route}">${chapter} ↗</a>`:''}<a class="plate-original" href="${path}" target="_blank" rel="noopener">原图 ↗</a></div></div>
    <dialog class="plate-directory"><div class="pd-head"><h2 class="pixel">图表目录</h2><button type="button" aria-label="关闭图表目录">关闭 ×</button></div><div class="pd-lists">
    <section><h3>工艺与历史</h3>${indexLinks(0,5,index)}</section><section><h3>纹样与人文</h3>${indexLinks(5,13,index)}</section></div></dialog></article>`;
  const article=root.querySelector('.plate-stage'), canvas=article.querySelector('.plate-canvas');
  const dialog=article.querySelector('dialog'),trigger=article.querySelector('.plate-catalog');
  trigger.onclick=()=>{dialog.showModal();dialog.querySelector('[aria-current="page"]').focus();};
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog || e.target.closest('a[href="'+linkFor(index)+'"]'))dialog.close();};
  dialog.onclose=()=>{if(article.isConnected)trigger.focus({preventScroll:true});};
  const magnify=article.querySelector('[data-enlarge]');
  magnify.onclick=()=>{
    const on=canvas.classList.toggle('magnified');
    magnify.textContent=on?'适应屏幕':'放大';magnify.setAttribute('aria-pressed',String(on));canvas.scrollTo(0,0);
  };
  let start;
  canvas.addEventListener('touchstart',e=>{
    const point=e.touches[0];
    start=e.touches.length===1 && !canvas.classList.contains('magnified') ? [point.clientX,point.clientY]:null;
  },{passive:true});
  canvas.addEventListener('touchend',e=>{
    if(!start||e.touches.length)return;
    const point=e.changedTouches[0], dx=point.clientX-start[0], dy=point.clientY-start[1];
    start=null;
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.75) location.hash=adjacent(dx<0?1:-1);
  },{passive:true});
  canvas.addEventListener('touchcancel',()=>{start=null;});
  return title;
}
