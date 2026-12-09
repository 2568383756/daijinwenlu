import { renderPlace, renderOrigin } from './region.js';
import { renderCraft, renderTool } from './craft.js';
import { renderPattern, renderPeople } from './archive.js';
import { renderPlates } from './plates.js';

const main = document.querySelector('#content');
const topbar = document.querySelector('#topbar');
const foot = document.querySelector('#site-foot');
const navItems = [
  ['home', '总览', '展陈总览'], ['place', '域', '地域案例'], ['origin', '源', '保护与传习事件'],
  ['craft', '艺', '织造工艺'], ['pattern', '纹', '纹样与配色'], ['people', '承', '人物与传习'], ['about', '关于', '关于展陈']
];
const samples = [{id:'055', art:'55'}, {id:'035', art:'35'}, {id:'051', art:'51'}];
const topics = [['几何',67], ['植物',29], ['动物',26], ['建筑',5], ['文字',3]];
const share = 'https://github.com/2568383756/daijinwenlu';
const projectData = share + '/tree/daijin-project-handoff/' + encodeURIComponent('阶段同步') + '/' + encodeURIComponent('数据采集');
const renderers = { home:renderHome, place:renderPlace, origin:renderOrigin, craft:renderCraft, 'tool-5':renderTool, pattern:renderPattern, people:renderPeople, about:renderAbout };

function renderEntry() {
  main.innerHTML = `<div class="entry"><button class="entry-open" aria-label="开始体验傣锦织谱数字展陈"><img class="entry-figure" src="./assets/specimen/55.svg" alt=""><span class="enter-label">点击屏幕开始体验</span></button></div>`;
  main.querySelector('button').onclick = () => { location.hash='home'; };
}
function header(active){
  topbar.innerHTML = `<div class="global-nav"><a class="brand" href="#home" aria-label="傣锦织谱，返回总览"><img src="./assets/mark.svg" alt=""><b>傣锦织谱</b></a><button class="menu-trigger" type="button" aria-expanded="false" aria-controls="chapter-nav">章节目录</button><nav id="chapter-nav" class="nav-list" aria-label="展陈章节">${navItems.map(([id,label,title])=>`<a class="nav-link" href="#${id}" aria-label="${title}" title="${title}" ${active===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav></div>`;
  const trigger=topbar.querySelector('button'), list=topbar.querySelector('nav');
  function openMenu(open){trigger.setAttribute('aria-expanded',String(open));list.classList.toggle('open',open);}
  trigger.onclick=()=>openMenu(trigger.getAttribute('aria-expanded')==='false');
  list.onclick=()=>openMenu(false);
  topbar.onkeydown=e=>{if(e.key==='Escape' && list.classList.contains('open')){openMenu(false);trigger.focus();}};
  foot.innerHTML=`<div class="foot-wrap"><span>傣锦织谱　王晶晶 · 张斯琪</span><a href="#about">资料与制作</a></div>`;
}
function fanPath(a,b){
  const point=(rad,r)=>[110+r*Math.cos(rad),108-r*Math.sin(rad)].map(n=>n.toFixed(3)).join(' ');
  return 'M '+point(a,101)+' A 101 101 0 0 1 '+point(b,101)+' L '+point(b,50)+' A 50 50 0 0 0 '+point(a,50)+' Z';
}
function renderHome(root){
  root.innerHTML=`<article class="front">
    <section class="hero"><div class="hero-copy"><h1>傣锦织谱</h1><p class="english-name" lang="en">Dai Brocade Atlas</p><p class="hero-sub">从织造结构到社会生活</p><div class="chapter-shortcuts"><a href="#craft">织造工艺<i>↗</i></a><a href="#pattern">纹样档案<i>↗</i></a><a href="#place">地域传习<i>↗</i></a></div></div>
    <figure class="hero-sample"><div class="sample-frame"><img id="sample-art" src="./assets/specimen/55.svg" alt="几何纹样 DJ-GEO-055 的像素转绘"></div><figcaption><span>档案纹样转绘　<span class="sample-id" aria-live="polite">DJ-GEO-055</span></span><span class="sampler-control"><button type="button" aria-label="上一幅纹样">←</button><button type="button" aria-label="下一幅纹样">→</button></span></figcaption></figure></section>
    <section class="home-data" aria-labelledby="distribution-title"><div class="home-data-intro"><h2 id="distribution-title">纹样题材构成</h2><div class="sample-total"><strong>130</strong><small>幅档案</small></div><p class="scope-stats"><a href="#place">5 处地域案例</a><a href="#origin">7 项保护与传习事件</a></p></div>
    <div><div class="fanwrap"><svg class="fan-canvas" viewBox="0 0 220 116" role="img" aria-label="五种纹样题材在130幅样本中的占比"></svg><div class="topic-list">${topics.map(([name,n],i)=>`<button class="topic-row" type="button" aria-pressed="${i===0}" aria-label="${name}，${n}幅"><span>${name}</span><span class="topic-meter"><i style="width:${n/67*100}%"></i></span><b>${n} 幅</b></button>`).join('')}</div></div><p class="fan-caption" aria-live="polite"></p></div></section>
    <section id="plates"></section></article>`;
  let sampleIndex=0;
  root.querySelectorAll('.sampler-control button').forEach((button,i)=>{button.onclick=()=>{
    sampleIndex=(sampleIndex+(i?1:-1)+samples.length)%samples.length; const {id,art}=samples[sampleIndex];
    const img=root.querySelector('#sample-art'); img.src='./assets/specimen/'+art+'.svg'; img.alt='几何纹样 DJ-GEO-'+id+' 的像素转绘';
    root.querySelector('.sample-id').textContent='DJ-GEO-'+id;
  };});
  const grays=['#dbdbd7','#b6b6b2','#989893','#777773','#666663'];
  const fan=root.querySelector('.fan-canvas');
  function select(index){
    let start=Math.PI;
    fan.innerHTML=topics.map(([,n],i)=>{const end=start-n/130*Math.PI;const path=fanPath(start,end);start=end;return `<path d="${path}" fill="${i===index?'var(--accent)':grays[i]}" stroke="#050505" stroke-width="2"/>`;}).join('');
    root.querySelectorAll('.topic-row').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    const [name,n]=topics[index];root.querySelector('.fan-caption').textContent=`${name}纹样共 ${n} 幅，占档案的 ${(n/130*100).toFixed(2)}%。`;
  }
  root.querySelectorAll('.topic-row').forEach((button,i)=>button.onclick=()=>select(i));select(0);
  renderPlates(root.querySelector('#plates'));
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
  const page=Object.hasOwn(renderers,key)?key:'home';
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
  topbar.hidden=foot.hidden=entry;
  document.querySelector('.skip-link').hidden=entry;
  if(entry){renderEntry();document.title='傣锦织谱 · 数字展陈';}
  else {
    const navPage=page==='tool-5'?'craft':page;
    header(navPage);
    renderers[page](main);
    setLettering(main.querySelector('h1'),page==='home'?'hero':page==='tool-5'?'loom':page);
    setLettering(main.querySelector('.rg-glyph,.cw-monogram,.ar-glyph'),'mark-'+navPage);
    document.title=(page==='tool-5'?'织机与经纬':navItems.find(([id])=>id===page)[2])+' · 傣锦织谱';
  }
  window.scrollTo(0,0); if(moveFocus) main.focus({preventScroll:true});
}
function decodeURIComponentSafe(value){try{return decodeURIComponent(value);}catch{return '';}}
document.querySelector('.skip-link').onclick=e=>{e.preventDefault();main.focus();};
window.addEventListener('hashchange',()=>route(true));
route();
