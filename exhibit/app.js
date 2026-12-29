import { renderPlace, renderOrigin } from './region.js';
import { renderCraft, renderTool } from './craft.js?v=threads';
import { renderPattern, renderPeople } from './archive.js?v=dot';
import { renderFigure } from './plates.js?v=dot';
import { renderHome } from './overview.js';
import { renderHistory } from './history.js?v=dot';
import { renderCollection } from './collection.js?v=cutout';
import { downloads } from './datasets.js?v=cutout';
import { renderCover } from './cover.js?v=dot';
import { places, events } from './assets/region/records.js';
import { nodes, links } from './assets/archive/transmission.js';

import {renderUses} from './uses.js?v=threads';
import {changeChapter} from './weave.js';
import {chapters, charts, chapterAt, chartFor, mountRail, listenWheel} from './chapters.js';

const main=document.querySelector('#content');
const topbar=document.querySelector('#topbar');
const rail=document.querySelector('#chapter-rail');
const foot=document.querySelector('#site-foot');
const share='https://github.com/2568383756/daijinwenlu';
const projectData=share+'/tree/daijin-project-handoff/'+encodeURIComponent('阶段同步')+'/'+encodeURIComponent('数据采集');
const renderers={home:renderHome,place:renderPlace,history:renderHistory,craft:renderCraft,'tool-5':renderTool,pattern:renderPattern,uses:renderUses,collection:renderCollection,origin:renderOrigin,people:renderPeople,about:renderAbout};

function header(active){
  const menu=chapters.map(([id,tab,glyph,title,en])=>`<a href="#${id}" ${id===active?'aria-current="page"':''}><b class="pixel"><img alt="" src="./assets/headlines/mark-${id==='tool-5'?'loom':id}.svg?v=dot"></b><span>${title}</span><small lang="en">${en}</small></a>`).join('');
  const links=chapters.slice(1,-1).map(([id,tab,,title])=>
    `<a href="#${id}" ${active===id?'aria-current="page"':''}>
      <img alt="" src="./assets/headlines/mark-${id}.svg?v=dot">
      <div><strong>${tab}</strong><span>${title.split(' · ')[1]}</span></div>
    </a>`).join('');
  topbar.innerHTML=`<div class="stage-controls">
    <div class="chapter-picker">
      <button type="button" class="brand" popovertarget="chapter-list" aria-label="傣锦织谱 · 章节目录">
        <img src="./assets/mark.svg" alt=""><span class="wordmark">傣锦织谱</span><i aria-hidden="true"></i>
      </button>
      <nav popover id="chapter-list" aria-label="展陈章节">
        <div class="chapter-thread">${links}</div>
        <a class="atlas-link" href="#home" ${active==='home'?'aria-current="page"':''}>←　返回总览</a>
      </nav>
    </div>
    <div class="stage-actions">
      <a class="about-access" href="#about" ${active==='about'?'aria-current="page"':''}>关于</a>
      <button class="full-button" type="button"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3H3V8M12 3H17V8M3 12V17H8M17 12V17H12"/></svg><span>全屏</span></button>
      <button type="button" class="open-menu" aria-label="打开章节目录" aria-haspopup="dialog"><i aria-hidden="true"></i></button>
    </div>
  </div>
  <dialog class="chapter-drawer" aria-label="章节目录"><div class="drawer-top"><span class="wordmark pixel">傣锦织谱</span><button type="button" aria-label="关闭目录">关闭 ×</button></div><nav aria-label="全部章节">${menu}</nav></dialog>`;
  topbar.querySelectorAll('.wordmark').forEach(el=>setLettering(el,'wordmark'));
  const list=topbar.querySelector('#chapter-list');
  list.onclick=e=>{if(e.target.closest('a'))list.hidePopover();};
  const open=topbar.querySelector('.open-menu'),drawer=topbar.querySelector('dialog');
  open.onclick=()=>{drawer.showModal();drawer.querySelector('[aria-current]')?.focus({preventScroll:true});};
  drawer.querySelector('button').onclick=()=>drawer.close();
  drawer.onclick=e=>{if(e.target===drawer||e.target.closest('a')) drawer.close();};
  drawer.onclose=()=>{if(open.isConnected)open.focus({preventScroll:true});};
  const full=topbar.querySelector('.full-button');
  function label(){const on=!!document.fullscreenElement||document.body.classList.contains('focus-stage');full.querySelector('span').textContent=on?'退出全屏':'全屏';full.setAttribute('aria-pressed',String(on));}
  label();document.onfullscreenchange=label;
  full.onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(document.body.classList.contains('focus-stage'))document.body.classList.remove('focus-stage');
    else {try{await document.documentElement.requestFullscreen();}catch{document.body.classList.add('focus-stage');}}
    label();
  };
  foot.innerHTML=`<div class="foot-wrap"><span>傣锦织谱　王晶晶 · 张斯琪</span><a href="#home">返回总览</a></div>`;
}
function renderAbout(root){
  root.innerHTML=`<article class="about"><header class="chapter-sign"><span class="sign-mark" aria-hidden="true">序</span><div><small>ABOUT</small><h1>关于织谱</h1></div></header><p class="lede">一幅傣锦如何织成，一种纹样又如何被记住？王晶晶、张斯琪以织造操作、纹样实物和村寨传习为线索，整理了这部可以逐页翻阅的傣锦织谱。</p><section class="read-data"><h2>数据下载 <small>CSV</small></h2><div class="download-index"></div>
    <details class="source-plates"><summary>专题图原稿 · ${charts.length} 幅</summary>
      <nav aria-label="专题图原稿">${charts.map(chart=>`<a href="${chart.href}">${chart.title} ↗</a>`).join('')}</nav>
    </details></section><div class="about-grid">
  <section><h2>图像与统计</h2><p>130 幅纹样按几何、植物、动物、建筑、文字五类编目。配色分析以 HSV-v1 规则归并像素。两种色系在同一幅图中各占有效彩色像素的 5% 及以上，计为一次共现。</p><p><a href="#pattern">浏览纹样档案</a>　<a href="${projectData}" target="_blank" rel="noopener">查阅逐条数据 ↗</a></p></section>
  <section><h2>地域与传习</h2><p>${places.length} 个区县的案例、${events.length} 项保护与传习记录、${nodes.length} 个节点和 ${links.length} 条关系，来自非遗名录、传承人档案与培训记录。织造沿革将云南织造与傣锦史料分作两条时间线，可按时期对读。</p><p><a href="https://www.ynich.cn/news/new/1108.html" target="_blank" rel="noopener">曼洪村培训记录 ↗</a>　<a href="#people">浏览传习关系</a>　<a href="#history">织造沿革</a></p></section>
  <section><h2>织物与像素</h2><p>总览沿圆周排入 130 幅档案，一条径线对应一幅纹样，点选即可查看原图。工艺插画由 AI 辅助绘制，朱红标出正在操作的纱线、纹版与梭子。</p><p><a href="#craft">浏览工艺</a>　<a href="./assets/stages/process-bitmap.png" target="_blank" rel="noopener">工艺插画总图 ↗</a></p></section>
  <section><h2>项目与制作</h2><p>王晶晶、张斯琪 · 动态可视化设计课程<br>《傣锦织谱——从织造结构到社会生活》</p><p><a href="${share}" target="_blank" rel="noopener">项目资料与源码 ↗</a>　<a href="https://daijinwenlu.wang-jingjing.com" target="_blank" rel="noopener">傣锦纹录原站 ↗</a>　<a href="${share}/tree/main/coursework/field-study" target="_blank" rel="noopener">田野调研 ↗</a></p></section>
  <section><h2>实物与织造</h2><p>织造页收录龙博等人发表的六件傣锦样本实测数据。馆藏页收录三家博物馆的六件织物，按同一比例比较云南民族博物馆的德宏织锦与耿马织锦被面。</p><p><a href="#collection">馆藏织物</a>　<a href="https://www.ynnmuseum.cn/collection-6/show-214.html" target="_blank" rel="noopener">云南民族博物馆 ↗</a></p></section>
  <section><h2>浏览织谱</h2><p>滚动鼠标滚轮可上下切换章节。章节下方可切换视图，左右方向键也可切换。打开长文或放大图表时，滚轮用于查看细节。</p><p><a href="#uses">织锦用途</a>　<a href="#/">重看织锦开场</a></p></section>
  </div></article>`;
  downloads(root.querySelector('.download-index'));
}
function setLettering(el,file){
  if(!el) return;
  const title=el.textContent;
  const art=new Image();
  art.alt='';
  art.className='grid-lettering';
  art.onload=()=>{
    const label=document.createElement('span');
    label.textContent=title;
    label.className='lettering-label';
    el.style.setProperty('--title-length',String(Array.from(title).length));
    el.classList.add('lettered');
    el.replaceChildren(label,art);
  };
  art.src='./assets/headlines/'+file+'.svg?v='+(file==='hero'||file.startsWith('mark-')?'dot':'threads');
}
function readLocation(){
  const [key,params]=location.hash.slice(1).split('?');
  const options=Object.fromEntries(new URLSearchParams(params));
  const old=/^fig-(0[1-9]|1[0-3])$/.exec(key);
  if(old){
    const chart=chartFor(old[1]);
    history.replaceState(history.state,'',chart.href);
    return {page:chart.page,chart,options:{}};
  }
  const page=!key||key==='/'?'entry':Object.hasOwn(renderers,key)?key:'home';
  const chart=chartFor(options.chart);
  return {page,chart:chart?.page===page?chart:null,options};
}

let current=null;
function render(next){
  const {page,chart,options}=next;
  const entry=page==='entry';
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  topbar.hidden=rail.hidden=entry;
  foot.hidden=page!=='about';
  document.body.dataset.view=page;
  document.querySelector('.skip-link').hidden=entry;
  const changed=!!current;
  const opening=!changed||current==='about';
  current=page;
  if(entry){
    topbar.replaceChildren();rail.replaceChildren();
    renderCover(main,opening);document.title='傣锦织谱 · 数字展陈';
  }else{
    header(chapterAt(page)[0]);
    const chapter=chapterAt(page);
    const overview=(page==='home'||page==='about')&&!chart;
    rail.hidden=overview;
    if(overview)rail.replaceChildren();
    else mountRail(rail,page,chart,options);
    if(chart){
      renderFigure(main,chart,chapter);
      setLettering(main.querySelector('h1'),'figure-'+chart.id);
    }else{
      renderers[page](main,options);
      const file=page==='home'?'hero':page==='tool-5'?'loom':page;
      setLettering(main.querySelector('h1'),file);
      setLettering(main.querySelector('.rg-glyph,.cw-monogram,.ar-glyph,.use-glyph,.sign-mark'),'mark-'+(page==='tool-5'?'loom':page));
    }
    document.title=(chart?.title||chapter[3])+' · 傣锦织谱';
  }
  window.scrollTo(0,0);
  if(changed)main.focus({preventScroll:true});
}

document.querySelector('.skip-link').onclick=e=>{e.preventDefault();main.focus();};
document.addEventListener('keydown',e=>{
  if(topbar.querySelector(':popover-open'))return;
  if(e.key==='Escape'&&document.body.classList.contains('focus-stage')&&!document.querySelector('dialog[open]')){
    document.body.classList.remove('focus-stage');document.onfullscreenchange?.();
  }
  if(e.defaultPrevented||e.target.closest('input,select,textarea,[role=slider],[contenteditable=true]')||document.querySelector('dialog[open],.plate-canvas.magnified')||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();rail.querySelector(e.key==='ArrowLeft'?'[data-previous-view]':'[data-next-view]')?.click();
  }
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>{
  const next=readLocation();
  if(next.page==='craft'&&!next.chart)new Image().src='./assets/stages/process-bitmap.webp';
  const delta=chapters.indexOf(chapterAt(next.page))-chapters.indexOf(chapterAt(current));
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  // Page changes are covered by the loom. Swapping a chart stays immediate.
  if(delta||document.querySelector('.chapter-loom'))changeChapter(delta,()=>render(next));
  else render(next);
});
listenWheel(()=>current);
render(readLocation());
