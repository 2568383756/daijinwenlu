// Only the main sequence participates in vertical navigation.
export const chapters=[
  ['home','首页','录','展陈总览','Atlas'],
  ['place','寻锦','域','寻锦 · 地域与沿革','Origins'],
  ['craft','成锦','艺','成锦 · 织造工艺','Weaving'],
  ['pattern','识纹','纹','识纹 · 纹样与色彩','Patterns'],
  ['uses','用锦','用','用锦 · 器物与生活','Uses'],
  ['people','传锦','承','传锦 · 人物与传习','Transmission'],
  ['about','关于','序','关于织谱','About']
];
const sections={
  home:[['home','纹样总览']],
  place:[['place','地域地图'],['history','历史沿革']],
  craft:[['craft','织造流程'],['03','工具与材料'],['tool-5','织机演示']],
  pattern:[['pattern','配色弦图'],['index','纹样档案'],['11','题材与主色']],
  uses:[['uses','制品用途'],['collection','馆藏对照']],
  people:[['people','人物关系'],['origin','传习纪事']],
  about:[['about','资料与制作']]
};
export const chapterAt=key=>chapters.find(([id])=>sections[id].some(([view])=>view===key));

// Retain the original plate ids for citations, but each now belongs to its chapter.
export const charts=[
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

// Keep full-size source plates reachable without making them extra navigation stops.
export function views(page,options={}){
  const [parent]=chapterAt(page);
  return sections[parent].map(([id,label])=>{
    const chart=chartFor(id);
    if(chart&&parent!=='pattern')return chart;
    const params=new URLSearchParams();
    if(id==='index')params.set('index','1');
    if(chart)params.set('chart',id);
    if(id==='pattern'&&options.category)params.set('chord','1');
    if(parent==='pattern'){
      if(options.pair)params.set('pair',options.pair);
      if(options.category)params.set('category',options.category);
    }
    const key=parent==='pattern'?'pattern':id;
    return {id,label,href:'#'+key+(params.size?'?'+params:'')};
  });
}
const locationFor=idx=>idx<0?'#/':'#'+chapters[idx][0];
export function mountRail(rail,page,chart,options){
  const links=views(page,options);
  const browsing=page==='pattern'&&(options.index||options.id||(options.category&&!options.chord));
  const activeId=chart?.id||(browsing?'index':page);
  if(chart&&!links.some(link=>link.id===chart.id))links.push(chart);
  const selected=links.findIndex(link=>link.id===activeId);
  rail.innerHTML=`
    <nav class="chapter-views" aria-label="${chapterAt(page)[3]} · 章内视图">
    ${links.length===1?`<span class="position-label">${chapterAt(page)[3]}</span>`:links.map(({label,href},j)=>
      `<a href="${href}" ${j===selected?'aria-current="page"':''} ${j===(selected+1)%links.length?'data-next-view':''} ${j===(selected-1+links.length)%links.length?'data-previous-view':''}>${label}</a>`).join('')}
    </nav>`;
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
