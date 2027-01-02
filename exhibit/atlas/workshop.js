import { toolsArt } from './assets/archive/boards/tools.js';
// Rows and stage references follow the course archive's tool and material plate.
const implementsList=[
  ['纺线工具',[1],'转动纺轮，把松散的棉纤维捻成纱线。'],
  ['染盆',[1],'把成绞的棉纱浸入染液，提起后晾干。'],
  ['棉线纹版',[3],'经线的提起顺序，按图样编成一组组线结。'],
  ['木架织机',[4,5],'把经线拉紧在木架上，提综开口，穿梭引纬。'],
  ['梭子与筘',[5],'梭子带着纬线穿过梭口，筘把新纬推紧。'],
  ['棉料',[1],'棉花经轧棉、弹棉和裹棉后纺成纱。'],
  ['纱线',[1,4,5],'按长度和次序排好经线，织作时再引入纬线。'],
  ['染色线',[1,4,5],'把染好的色线按图样排入经纬，逐行显出花纹。'],
  ['棉线花本',[3,4],'织者依次提取花本上的线组，控制经线起落。']
];
const operations=[
  ['备线与染线','纺纱成绞，浸染晾干'],
  ['设计图样','依格描出纹样单元'],
  ['制作纹版','按图结线，编成花本'],
  ['配置经纬','理顺经线，穿综过筘'],
  ['织作成锦','穿梭引纬，打紧织口']
];
const num=n=>String(n).padStart(2,'0');
const red='var(--linen-red, #ff5549)', white='var(--linen-ink, #f5f4ef)', grey='var(--linen-coffee, #bdbdbb)';
const label=(x,y,txt,size=20,color=white,weight=600,align='middle')=>
  `<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" font-weight="${weight}" fill="${color}">${txt}</text>`;
function swatch(i,x,y,size){
  const sx=i%3*100,sy=Math.floor(i/3)*100;
  return `<svg class="printed" x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}" viewBox="${sx} ${sy} 100 100" overflow="hidden"><use href="#paper-sheet"/></svg>`;
}
function knot(x,y,color,size=6){
  return `<g transform="translate(${x},${y}) rotate(45)"><rect x="-${size}" y="-${size}" width="${size*2}" height="${size*2}" fill="var(--linen-cotton, #000)" stroke="${color}" stroke-width="1.6"/><rect x="-2.5" y="-2.5" width="5" height="5" fill="${color}"/></g>`;
}
function thread(path,c){
  return `<path d="${path}" stroke="${c}" fill="none" stroke-width="1.5"/><path d="${path}" stroke="${c}" fill="none" stroke-dasharray="1 5" stroke-width="2" opacity=".55" transform="translate(0 4)"/>`;
}
function point(i,content,rect,tools,interactive){
  const name=tools?implementsList[i][0]:operations[i][0];
  const attrs=!interactive?'':tools?`role="button" tabindex="0" data-supply="${i}" aria-pressed="false" aria-label="${name}，查看相关工序"`:`role="link" tabindex="0" data-task="${i+1}" aria-label="第${i+1}步，${name}，查看织造现场"`;
  const [x,y,w,h]=rect;
  return `<g class="paper-object">${content}<rect ${attrs} x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/></g>`;
}

function toolIcon(i,x,y,size){
  return `<g class="printed" transform="translate(${x} ${y}) scale(${size/110})">
    <circle r="48" fill="#f7eddd" stroke="#100e0b" stroke-width="2"/>
    <circle r="50" fill="none" stroke="#c4a17d" stroke-width="1"/>
    <g transform="translate(-44 -44) scale(.88)">${toolsArt[i]}</g></g>`;
}
function gallery(portrait,interactive){
  // On wide displays the two arcs keep the tags adjacent to their own
  // drawings. On narrow ones they straighten into two independent warp lines.
  let bed=portrait?
    `<path d="M8 52V520" stroke="var(--linen-clay, #cc403b)" stroke-width="1.5"/><path d="M205 52V520" stroke="var(--linen-line, #777)" stroke-width="1.5"/>
       ${label(22,32,'工具',19,red,650,'start')}${label(219,32,'材料',19,white,650,'start')}`:
    thread('M5 252Q600 16 1195 252','var(--linen-clay, #be4138)')+thread('M5 446Q600 246 1195 446','var(--linen-note, #878784)')+
    label(4,229,'工具',20,red,600,'start')+label(4,425,'材料',20,white,600,'start');
  const xs=[121,359,600,841,1079,215,476,724,985];
  return bed+implementsList.map(([name,refs],i)=>{
    const nums=refs.map(num).join(' / ');
    const accent=i<5?red:white;
    if(portrait){
      const x=i<5?8:205, y=i<5?84+100*i:91+(i-5)*128;
      return point(i,knot(x,y,accent,4.6)+toolIcon(i,x+52,y,86)+
        label(x+99,y-2,name,15.2,white,600,'start')+label(x+99,y+20,nums,12.8,grey,500,'start'),
        [x-7,y-44,186,88],true,interactive);
    }
    const x=xs[i], k=(x-5)/1190;
    const y=Math.round(i<5?252-472*k*(1-k):446-400*k*(1-k));
    const size=i<5?130:117;
    return point(i,toolIcon(i,x,y-size/2-10,size)+knot(x,y,accent)+label(x,y+36,name,22)+label(x,y+62,nums,18,grey,500),
      [x-83,y-size-11,166,size+80],true,interactive);
  }).join('');
}

function gestures(portrait,interactive){
  let strand=portrait?thread('M154 25V527','var(--linen-red, #99342c)'):'';
  const row=operations.map(([name,action],i)=>{
    if(portrait){
      const y=58+i*110;
      if(i<4)strand+=`<path d="M149 ${y+50}l5 7 5-7" fill="none" stroke="${red}" stroke-width="2"/>`;
      return point(i,swatch(i,71,y,103)+knot(154,y,red)+label(180,y-12,num(i+1),17,red,650,'start')+
        label(213,y-12,name,19,white,650,'start')+label(180,y+19,action,15,grey,450,'start'),[5,y-53,375,106],false,interactive);
    }
    const x=119+240*i, y=i%2?213:350, sign=i%2?1:-1;
    if(i<4){
      const b=y+sign*137;
      strand+=thread(`M${x} ${y}C${x+150} ${y} ${x+90} ${b} ${x+240} ${b}`,'var(--linen-clay, #d14237)')+
        `<path d="M-6 -6L2 0L-6 6" transform="translate(${x+120},281.5) rotate(${sign*56})" stroke="${red}" stroke-width="2.5" fill="none"/>`;
    }
    return point(i,swatch(i,x,y-112,196)+knot(x,y,red,7)+label(x-69,y+42,num(i+1),20,red,650)+
      label(x+20,y+42,name,23,white,650)+label(x,y+76,action,17,grey,450),[x-104,y-212,208,295],false,interactive);
  });
  return strand+row.join('');
}

export const artName=id=>(id==='03'?'tools':'actions')+'-bitmap';
export function proof(id,portrait=false,inlineArt=null){
  const tools=id==='03', standalone=!!inlineArt;
  const sheet=inlineArt||'./assets/stages/'+artName(id)+'.webp';
  const width=portrait?390:1200, height=portrait?560:tools?480:447;
  const title=tools?'织造工具与材料':'傣锦织造工序';
  const desc=tools?'编号对应织造阶段，同一材料可用于多道工序。':'从备线与染线到织作成锦的五个阶段。';
  const extra=standalone?(portrait?60:86):0;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="workshop-ink" style="background:var(--linen-cotton, #000)" viewBox="0 0 ${width} ${height+extra}" role="${standalone?'img':'group'}" aria-label="${title}" font-family="Brocade Sans,Source Han Sans CN,Noto Sans CJK SC,PingFang SC,Microsoft YaHei,sans-serif">
<title>${title}</title><desc>${desc}</desc>
<defs><image id="paper-sheet" width="300" height="${tools?300:200}" href="${sheet}"/></defs>
<rect width="100%" height="100%" fill="var(--linen-cotton, #000)"/>
${standalone?label(12,portrait?24:40,title,portrait?20:30,white,700,'start')+label(12,portrait?46:69,desc,portrait?14:18,grey,450,'start'):''}
<g transform="translate(0,${extra})">${tools?gallery(portrait,!standalone):gestures(portrait,!standalone)}</g></svg>`;
}
export function mountWorkshop(canvas,chart,caption){
  const portrait=matchMedia('(max-aspect-ratio: 1/1)');
  const initial=caption.innerHTML;
  let active=-1;
  canvas.classList.add('workshop');
  function choose(idx){
    const node=canvas.querySelector('[data-supply="'+idx+'"]');
    active=idx;
    canvas.querySelectorAll('[data-supply]').forEach(el=>el.setAttribute('aria-pressed',String(el===node)));
    if(!node){caption.innerHTML=initial;return;}
    const [name,steps,note]=implementsList[idx];
    caption.innerHTML=`<span><b>${name}</b>　${note}</span><span class="thread-links">${steps.map(i=>`<a href="#craft?stage=${i}">${num(i)} ${operations[i-1][0]} ↗</a>`).join('')}</span>`;
  }
  function draw(){
    const compact=portrait.matches&&!canvas.classList.contains('magnified');
    canvas.innerHTML=proof(chart.id,compact);
    canvas.classList.toggle('warp-columns',compact);
    choose(active);
  }
  function follow(e){
    const node=e.target.closest('[data-task],[data-supply]');
    if(!node)return;
    e.preventDefault();
    if(node.dataset.task)location.hash='craft?stage='+node.dataset.task;
    else choose(active===Number(node.dataset.supply)?-1:Number(node.dataset.supply));
  }
  canvas.addEventListener('click',follow);
  canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')follow(e);});
  portrait.addEventListener('change',draw);
  window.addEventListener('hashchange',()=>portrait.removeEventListener('change',draw),{once:true});
  draw();
  return draw;
}
