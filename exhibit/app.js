import { renderPlace, renderOrigin } from './region.js';
import { renderCraft, renderTool } from './craft.js';
import { renderPattern, renderPeople } from './archive.js';
import { renderFigure } from './plates.js';
import { renderHome } from './overview.js';

const main = document.querySelector('#content');
const topbar = document.querySelector('#topbar');
const foot = document.querySelector('#site-foot');
const navItems = [
  ['home','总览','展陈总览','Atlas'], ['place','域','地域案例','Distribution'], ['origin','源','保护与传习','Origin'],
  ['craft','艺','织造工艺','Craftsmanship'], ['pattern','纹','纹样与配色','Pattern'], ['people','承','人物与传习','Inheritance'],
  ['figures','图集','十三幅图表','Figures'], ['about','关于','资料与制作','About']
];
const share = 'https://github.com/2568383756/daijinwenlu';
const projectData = share + '/tree/daijin-project-handoff/' + encodeURIComponent('阶段同步') + '/' + encodeURIComponent('数据采集');
const renderers = { home:renderHome, place:renderPlace, origin:renderOrigin, craft:renderCraft, 'tool-5':renderTool, pattern:renderPattern, people:renderPeople, about:renderAbout };

function renderEntry() {
  main.innerHTML = `<div class="entry"><button class="entry-open" aria-label="开始体验傣锦织谱数字展陈"><img class="entry-figure" src="./assets/specimen/55.svg" alt=""><span class="enter-label">点击屏幕开始体验</span></button></div>`;
  main.querySelector('button').onclick = () => { location.hash='home'; };
}
function header(active){
  const chapter=navItems.find(([id])=>id===active);
  const menu=navItems.map(([id,glyph,title,en])=>`<a href="${id==='figures'?'#fig-01':'#'+id}" ${id===active?'aria-current="page"':''}><b class="pixel">${glyph}</b><span>${title}</span><small class="pixel" lang="en">${en}</small></a>`).join('');
  topbar.innerHTML=`<div class="stage-controls"><button type="button" class="open-menu" aria-label="打开章节目录" aria-haspopup="dialog"><i aria-hidden="true"></i><span>目录</span></button><span class="current-chapter">${chapter[2]}</span>
    <div class="stage-actions"><a href="#fig-01" aria-label="进入十三幅图表">图集</a><button class="full-button" type="button">全屏</button><a href="${active==='home'?'#/':'#home'}" class="return-home" aria-label="${active==='home'?'回到入口':'返回总览'}">↩</a></div></div>
    <nav class="stage-rail" aria-label="快速切换章节">${navItems.filter(([id])=>id!=='about').map(([id,,title])=>`<a href="${id==='figures'?'#fig-01':'#'+id}" aria-label="${title}" ${id===active?'aria-current="page"':''}><span>${title}</span></a>`).join('')}</nav>
    <dialog class="chapter-drawer" aria-label="章节目录"><div class="drawer-top"><span class="pixel">傣锦织谱</span><button type="button" aria-label="关闭目录">关闭 ×</button></div><nav aria-label="全部章节">${menu}</nav></dialog>`;
  const open=topbar.querySelector('.open-menu'),drawer=topbar.querySelector('dialog');
  open.onclick=()=>{drawer.showModal();drawer.querySelector('[aria-current]')?.focus({preventScroll:true});};
  drawer.querySelector('button').onclick=()=>drawer.close();
  drawer.onclick=e=>{if(e.target===drawer||e.target.closest('a')) drawer.close();};
  drawer.onclose=()=>{if(open.isConnected)open.focus({preventScroll:true});};
  const full=topbar.querySelector('.full-button');
  function label(){const on=!!document.fullscreenElement||document.body.classList.contains('focus-stage');full.textContent=on?'退出全屏':'全屏';full.setAttribute('aria-pressed',String(on));}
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
  root.innerHTML=`<article class="about"><h1>关于织谱</h1><p class="lede">一幅傣锦如何织成，一种纹样又如何被记住？王晶晶、张斯琪以织造操作、纹样实物和村寨传习为线索，整理了这部可以逐页翻阅的傣锦织谱。</p><div class="about-grid">
  <section><h2>图像与统计</h2><p>130 幅纹样按几何、植物、动物、建筑、文字五类编目。配色分析以 HSV-v1 规则归并像素；两种色系在同一幅图中各占有效彩色像素的 5% 及以上，计为一次共现。</p><p><a href="#pattern">浏览纹样档案</a>　<a href="${projectData}" target="_blank" rel="noopener">查阅逐条数据 ↗</a></p></section>
  <section><h2>地域与传习</h2><p>五处市县案例、七项保护与传习事件，以及十条人物和机构关系，来自非遗名录、传承人档案与培训记录。地域页与传习页均可按条目查阅出处。</p><p><a href="https://www.ynich.cn/news/new/1108.html" target="_blank" rel="noopener">曼洪村培训记录 ↗</a>　<a href="#people">浏览传习关系</a></p></section>
  <section><h2>织物与像素</h2><p>首页主纹按档案图像的方格结构转绘。工艺场景以像素插画描绘手势与工具，朱红指向正在操作的纱线、纹版或梭子。</p><p><a href="#craft">浏览工艺</a>　<a href="./assets/stages/process.webp" target="_blank" rel="noopener">工艺插画总图 ↗</a></p></section>
  <section><h2>项目与制作</h2><p>王晶晶、张斯琪 · 动态可视化设计课程<br>《傣锦织谱——从织造结构到社会生活》</p><p><a href="${share}" target="_blank" rel="noopener">项目资料与源码 ↗</a>　<a href="https://daijinwenlu.wang-jingjing.com" target="_blank" rel="noopener">傣锦纹录原站 ↗</a></p></section>
  </div></article>`;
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
  const key=decodeURIComponentSafe(location.hash.slice(1));
  const entry=key===''||key==='/';
  const figure=/^fig-(0[1-9]|1[0-3])$/.exec(key);
  const page=figure?'figures':Object.hasOwn(renderers,key)?key:'home';
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
  topbar.hidden=entry;
  foot.hidden=entry||page!=='about';
  document.body.dataset.view=entry?'entry':page;
  document.querySelector('.skip-link').hidden=entry;
  if(entry){renderEntry();document.title='傣锦织谱 · 数字展陈';}
  else {
    const navPage=page==='tool-5'?'craft':page;
    header(navPage);
    if(figure) {
      const title=renderFigure(main,figure[1]);
      document.title=title+' · 傣锦织谱';
    } else {
      renderers[page](main);
      setLettering(main.querySelector('h1'),page==='home'?'hero':page==='tool-5'?'loom':page);
      setLettering(main.querySelector('.rg-glyph,.cw-monogram,.ar-glyph'),'mark-'+navPage);
      document.title=(page==='tool-5'?'织机与经纬':navItems.find(([id])=>id===page)[2])+' · 傣锦织谱';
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
