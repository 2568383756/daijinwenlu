import { mountWorkshop } from './workshop.js';
const appendix = [
  '每幅纹样归入一种题材，弧长表示该类的档案数量。','纵向为经线，横向为纬线。相邻纬线交替从经线上下穿过。','编号对应工艺阶段。点选工具或材料，查看它用在哪一步。',
  '点选手势，查看织者在这一步的完整动作。','2008 至 2026 年的 15 条记录按日期排列，朱红菱点标记传习活动。','两种色系在同一幅图中各占有效彩色像素的 5% 及以上，计为一次共现。',
  '各色带长度表示该色系占样本有效彩色像素的比例。','按文献记载的制品名称，分为服饰与随身、家用和仪式三类。','每段织纹代表一个区县，8 个区县分布在云南的 5 个州市。',
  '从市县、村寨读到相应的人物和活动记录。','外环为五类题材，内环为对应档案的主色系。','四幅代表纹样按档案编号排列。','菱点标记 8 个区县的代表坐标，经纬度保留两位小数。'
];
// These atlas plates pair a main plot and its key side by side. Stack the two regions on portrait screens.
const portraitRegions = {
  0:[[34,111,506,365],[537,120,380,338]],
  1:[[65,117,513,347],[600,150,310,253]],
  5:[[110,116,410,374],[607,139,311,298]],
  10:[[36,119,545,360],[581,123,345,348]],
  12:[[22,116,445,358],[476,116,449,338]]
};
function sliceView(path,box){
  const [x,y,width,height]=box, view=box.join(' ');
  return `<svg viewBox="${view}" aria-hidden="true"><svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="${view}" overflow="hidden"><image href="${path}" width="960" height="540"/></svg></svg>`;
}

// Views are linked through their parent chapter. Horizontal swipes stay within it.
export function renderFigure(root,chart,chapter){
  const {id,title,page}=chart, index=Number(id)-1, path='./assets/plates/'+id+'.svg?v=dot';
  const slices=portraitRegions[index], workshop=id==='03'||id==='04';
  root.innerHTML=`<article class="plate-stage">
    <header class="plate-head"><div class="chapter-sign"><img class="sign-mark" alt="" src="./assets/headlines/mark-${page==='tool-5'?'loom':page}.svg?v=dot"><div><a href="#${page}" class="plate-section">←  ${chapter[3]}</a><h1 class="pixel">${title}</h1></div></div>
      <div class="plate-actions"><button type="button" data-enlarge aria-pressed="false">放大 ＋</button><a class="plate-original" href="${path}" target="_blank" rel="noopener">原图 ↗</a></div></header>
    <div class="plate-canvas ${slices?'has-slices':''}" tabindex="0" role="region" aria-label="${title}">
      ${workshop?'':`<div class="plate-drawing" role="img" aria-label="${title}">${sliceView(path,[19,92,922,394])}</div>
      ${slices?`<div class="plate-portrait" role="img" aria-label="${title}，图形和图例">${slices.map(b=>sliceView(path,b)).join('')}</div>`:`<picture class="plate-mobile-sheet"><source media="(max-width:700px) and (orientation:portrait)" srcset="./assets/plates/mobile/${id}.svg?v=dot"><img src="${path}" alt="${title}"></picture>`}`}
    </div>
    <p class="plate-caption">${appendix[index]}</p></article>`;
  const canvas=root.querySelector('.plate-canvas');
  const redraw=workshop?mountWorkshop(canvas,chart,root.querySelector('.plate-caption')):null;
  const magnify=root.querySelector('[data-enlarge]');
  magnify.onclick=()=>{
    const on=canvas.classList.toggle('magnified');
    magnify.textContent=on?'适应屏幕':'放大 ＋';magnify.setAttribute('aria-pressed',String(on));redraw?.();canvas.scrollTo(0,0);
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
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.75) document.querySelector(dx<0?'[data-next-view]':'[data-previous-view]')?.click();
  },{passive:true});
  canvas.addEventListener('touchcancel',()=>{start=null;});
}
