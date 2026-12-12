import { renderPlace, renderOrigin } from './region.js';
import { renderCraft, renderTool } from './craft.js';
import { renderPattern, renderPeople } from './archive.js';
import { renderFigure } from './plates.js';
import { renderHome } from './overview.js';
import { renderHistory } from './history.js';
import { renderCollection } from './collection.js';
import { downloads } from './datasets.js';
import { renderCover } from './cover.js';
import { places, events } from './assets/region/records.js';
import { nodes, links } from './assets/archive/transmission.js';

const main = document.querySelector('#content');
const topbar = document.querySelector('#topbar');
const foot = document.querySelector('#site-foot');
const navItems = [
  ['home','总览','展陈总览','Atlas'], ['place','域','地域案例','Distribution'], ['origin','源','保护与传习','Origin'],
  ['craft','艺','织造工艺','Craftsmanship'], ['pattern','纹','纹样与配色','Pattern'], ['people','承','人物与传习','Inheritance'],
  ['collection','用','馆藏织物','Collections'], ['figures','图集','十三幅图表','Figures'], ['about','关于','资料与制作','About']
];
const share = 'https://github.com/2568383756/daijinwenlu';
const projectData = share + '/tree/daijin-project-handoff/' + encodeURIComponent('阶段同步') + '/' + encodeURIComponent('数据采集');
const renderers = { home:renderHome, place:renderPlace, origin:renderOrigin, history:renderHistory, craft:renderCraft, 'tool-5':renderTool, pattern:renderPattern, people:renderPeople, collection:renderCollection, about:renderAbout };

function header(active){
  const menuItems=navItems.slice();
  menuItems.splice(3,0,['history','史','织造沿革','History']);
  const menu=menuItems.map(([id,glyph,title,en])=>`<a href="${id==='figures'?'#fig-01':'#'+id}" ${id===active?'aria-current="page"':''}><b class="pixel">${glyph}</b><span>${title}</span><small class="pixel" lang="en">${en}</small></a>`).join('');
  const tabs=['总览','地域','历史','工艺','纹样','人物','馆藏','图集'];
  const links=navItems.slice(0,-1).map(([id,,title],i)=>`<a href="${id==='figures'?'#fig-01':'#'+id}" aria-label="${title}" ${active===id||active==='history'&&id==='origin'?'aria-current="page"':''}>${tabs[i]}</a>`).join('');
  topbar.innerHTML=`<div class="stage-controls">
    <a class="brand" href="#home"><img src="./assets/mark.svg" alt=""><span>傣锦织谱</span></a>
    <nav class="stage-tabs" aria-label="展陈章节">${links}</nav>
    <div class="stage-actions">
      <button class="full-button" type="button"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 3H3V8M12 3H17V8M3 12V17H8M17 12V17H12"/></svg><span>全屏</span></button>
      <button type="button" class="open-menu" aria-label="打开章节目录" aria-haspopup="dialog"><i aria-hidden="true"></i></button>
    </div>
  </div>
  <dialog class="chapter-drawer" aria-label="章节目录"><div class="drawer-top"><span class="pixel">傣锦织谱</span><button type="button" aria-label="关闭目录">关闭 ×</button></div><nav aria-label="全部章节">${menu}</nav></dialog>`;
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
  root.innerHTML=`<article class="about"><h1>关于织谱</h1><p class="lede">一幅傣锦如何织成，一种纹样又如何被记住？王晶晶、张斯琪以织造操作、纹样实物和村寨传习为线索，整理了这部可以逐页翻阅的傣锦织谱。</p><section class="read-data"><h2>数据下载 <small>CSV</small></h2><div class="download-index"></div></section><div class="about-grid">
  <section><h2>图像与统计</h2><p>130 幅纹样按几何、植物、动物、建筑、文字五类编目。配色分析以 HSV-v1 规则归并像素。两种色系在同一幅图中各占有效彩色像素的 5% 及以上，计为一次共现。</p><p><a href="#pattern">浏览纹样档案</a>　<a href="${projectData}" target="_blank" rel="noopener">查阅逐条数据 ↗</a></p></section>
  <section><h2>地域与传习</h2><p>${places.length} 个区县的案例、${events.length} 项保护与传习记录、${nodes.length} 个节点和 ${links.length} 条关系，来自非遗名录、传承人档案与培训记录。织造沿革将云南织造与傣锦史料分作两条时间线，可按时期对读。</p><p><a href="https://www.ynich.cn/news/new/1108.html" target="_blank" rel="noopener">曼洪村培训记录 ↗</a>　<a href="#people">浏览传习关系</a>　<a href="#history">织造沿革</a></p></section>
  <section><h2>织物与像素</h2><p>总览沿圆周排入 130 幅档案，一条径线对应一幅纹样，点选即可查看原图。工艺场景以像素插画描绘手势与工具，朱红指向正在操作的纱线、纹版或梭子。</p><p><a href="#craft">浏览工艺</a>　<a href="./assets/stages/process.webp" target="_blank" rel="noopener">工艺插画总图 ↗</a></p></section>
  <section><h2>项目与制作</h2><p>王晶晶、张斯琪 · 动态可视化设计课程<br>《傣锦织谱——从织造结构到社会生活》</p><p><a href="${share}" target="_blank" rel="noopener">项目资料与源码 ↗</a>　<a href="https://daijinwenlu.wang-jingjing.com" target="_blank" rel="noopener">傣锦纹录原站 ↗</a></p></section>
  <section><h2>实物与织造</h2><p>织造页收录龙博等人发表的六件傣锦样本实测数据。馆藏页按同一比例比较云南民族博物馆的德宏织锦与耿马织锦被面。</p><p><a href="#collection">馆藏织物</a>　<a href="https://www.ynnmuseum.cn/collection-6/show-214.html" target="_blank" rel="noopener">云南民族博物馆 ↗</a></p></section>
  <section><h2>阅读图表</h2><p>图集按工艺与历史、纹样与人文分组。用左右方向键或在手机上左右滑动翻页，亦可从图表目录切换。全屏演示时按 Esc 退出。</p><p><a href="#fig-01">进入图集</a>　<a href="#/">观看开场</a></p></section>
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
  art.src='./assets/headlines/'+file+'.svg';
}
function route(moveFocus=false){
  const [rawKey,query]=location.hash.slice(1).split('?');
  const key=decodeURIComponentSafe(rawKey);
  const entry=key===''||key==='/';
  const figure=/^fig-(0[1-9]|1[0-3])$/.exec(key);
  const page=figure?'figures':Object.hasOwn(renderers,key)?key:'home';
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
  topbar.hidden=entry;
  foot.hidden=entry||page!=='about';
  document.body.dataset.view=entry?'entry':page;
  document.querySelector('.skip-link').hidden=entry;
  if(entry){renderCover(main);document.title='傣锦织谱 · 数字展陈';}
  else {
    const navPage=page==='tool-5'?'craft':page;
    header(navPage);
    if(figure) {
      const title=renderFigure(main,figure[1]);
      setLettering(main.querySelector('h1'),'figure-'+figure[1]);
      document.title=title+' · 傣锦织谱';
    } else {
      if(['pattern','origin','place'].includes(page)) renderers[page](main,Object.fromEntries(new URLSearchParams(query)));
      else renderers[page](main);
      setLettering(main.querySelector('h1'),page==='home'?'hero':page==='tool-5'?'loom':page);
      setLettering(main.querySelector('.rg-glyph,.cw-monogram,.ar-glyph'),'mark-'+navPage);
      document.title=(page==='tool-5'?'织机与经纬':page==='history'?'织造沿革':navItems.find(([id])=>id===page)[2])+' · 傣锦织谱';
    }
  }
  window.scrollTo(0,0); if(moveFocus) main.focus({preventScroll:true});
}
function decodeURIComponentSafe(value){try{return decodeURIComponent(value);}catch{return '';}}
document.querySelector('.skip-link').onclick=e=>{e.preventDefault();main.focus();};
document.addEventListener('keydown',e=>{
  if(document.body.dataset.view!=='figures'||document.querySelector('dialog[open],.plate-canvas.magnified')||topbar.contains(e.target)||e.altKey||e.ctrlKey||e.metaKey)return;
  const direction=e.key==='ArrowLeft'?0:e.key==='ArrowRight'?1:-1;
  if(direction===-1)return;
  e.preventDefault();main.querySelectorAll('.plate-pager a')[direction].click();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('focus-stage')){document.body.classList.remove('focus-stage');document.onfullscreenchange?.();}});
window.addEventListener('hashchange',()=>route(true));
route();
