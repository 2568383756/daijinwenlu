// Key, navigation label, woven monogram, chapter title, English, main view.
export const chapters=[
  ['home','总览','录','展陈总览','Atlas','纹样总览'],
  ['place','地域','域','地域案例','Distribution','分布地图'],
  ['history','沿革','史','织造沿革','History','历史双轨'],
  ['craft','工艺','艺','织造工艺','Craft','工艺流程'],
  ['tool-5','织机','机','织机与经纬','Loom','织机演示'],
  ['pattern','纹样','纹','纹样与配色','Patterns','配色弦图'],
  ['uses','用途','用','织锦用途','Uses','制品与用途'],
  ['collection','馆藏','藏','馆藏织物','Collections','馆藏对照'],
  ['origin','传习','源','保护与传习','Transmission','传习纪事'],
  ['people','人物','承','人物与传习','People','传习关系'],
  ['about','关于','序','关于织谱','About','资料与制作']
];
export const chapterAt=key=>chapters.find(c=>c[0]===key);

// Retain the original plate ids for citations, but each now belongs to its chapter.
const charts=[
  ['home','题材构成','纹样题材构成'],['tool-5','经纬结构','经纬组织结构'],
  ['craft','工具与材料','织造工具与材料'],['craft','工序简图','傣锦织造工序'],
  ['origin','时间轴','保护与传习时间轴'],['pattern','色系共现','色系共现关系'],
  ['pattern','样本色带','单幅样本色系占比'],['uses','分类统计','织锦制品应用分类'],
  ['place','州市统计','地域案例数量'],['people','村寨与人物','村寨与人物线索'],
  ['pattern','题材主色','题材与主色关系'],['pattern','代表纹样','代表纹样图谱'],
  ['place','区县坐标','地域案例点位']
].map(([page,label,title],i)=>{
  const id=String(i+1).padStart(2,'0');
  return {page,label,title,id,href:'#'+page+'?chart='+id};
});
export const chartFor=id=>charts.find(c=>c.id===id);

function views(page){
  const list=[{label:chapterAt(page)[5],href:'#'+page}];
  if(page==='pattern')list.push({label:'图像索引',href:'#pattern?index=1'});
  return [...list,...charts.filter(c=>c.page===page)];
}
const locationFor=idx=>idx<0?'#/':'#'+chapters[idx][0];
export function mountRail(rail,page,chart,options){
  const index=chapters.indexOf(chapterAt(page));
  const links=views(page);
  const selected=chart?links.indexOf(chart):page==='pattern'&&(options.index||options.category||options.id)?1:0;
  const next=index+1===chapters.length?0:index+1;
  const last=index===0?'封面':chapters[index-1][1];
  rail.innerHTML=`
    <a href="${locationFor(index-1)}" class="chapter-prev" aria-label="上一章，${last}"><i>↑</i><span>${last}</span></a>
    <nav class="chapter-views" aria-label="${chapterAt(page)[3]} · 章内视图">
    ${links.length===1?`<span class="position-label">${String(index+1).padStart(2,'0')}　/　${chapters.length}</span>`:links.map(({label,href},j)=>
      `<a href="${href}" ${j===selected?'aria-current="page"':''} ${j===(selected+1)%links.length?'data-next-view':''} ${j===(selected-1+links.length)%links.length?'data-previous-view':''}>${label}</a>`).join('')}
    </nav>
    <a href="${locationFor(next)}" class="chapter-next" aria-label="下一章，${chapters[next][1]}"><span>${chapters[next][1]}</span><i>↓</i></a>`;
  const nav=rail.querySelector('nav');
  const active=nav.querySelector('[aria-current]');
  if(active)nav.scrollLeft=active.offsetLeft-(nav.clientWidth-active.offsetWidth)/2;
}

function insideScroller(target,direction){
  for(let el=target;el&&el!==document.body;el=el.parentElement){
    if(el.scrollHeight<=el.clientHeight+2||!/(auto|scroll)/.test(getComputedStyle(el).overflowY))continue;
    if(direction>0?el.scrollTop+el.clientHeight<el.scrollHeight-2:el.scrollTop>2)return true;
  }
  const doc=document.scrollingElement;
  return direction>0?doc.scrollHeight-doc.clientHeight>Math.max(12,doc.scrollTop+3):doc.scrollTop>2;
}

// Keep continuous touchpad inertia within a single chapter, while letting
// articles, scrollable records and magnified charts receive normal wheel input.
export function listenWheel(currentPage){
  let sum=0,last=0,locked=false;
  window.addEventListener('wheel',e=>{
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    if(document.querySelector('dialog[open],.plate-canvas.magnified')||e.target.closest('select,textarea,input,[contenteditable="true"],[data-wheel-local]'))return;
    const now=performance.now(), step=Math.sign(e.deltaY);
    if(now-last>175){locked=false;sum=0;}
    last=now;
    if(locked||document.querySelector('.chapter-loom')){
      locked=true;e.preventDefault();return;
    }
    if(insideScroller(e.target,step)){sum=0;return;}
    const idx=chapters.indexOf(chapterAt(currentPage()))+step;
    if(idx< -1||idx>=chapters.length)return;
    e.preventDefault();
    if(step!==Math.sign(sum))sum=0;
    sum+=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?innerHeight:1);
    if(Math.abs(sum)<34)return;
    locked=true;sum=0;
    location.hash=locationFor(idx);
  },{passive:false});
}
