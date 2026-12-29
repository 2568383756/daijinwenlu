import { readings, notes, reference } from './assets/craft/readings.js';

const stages = ['备线与染线', '设计图样', '制作纹版', '配置经纬', '织作成锦'];
const stageActions = [
  '织者从染盆中提起线绞，身后的木架晾着纱线',
  '织者在方格纸上逐格描出菱纹，确定重复单元',
  '织者在花本框上挑线、结线，用线组记录图样',
  '两位织者配合绕桩理顺经线，为上机准备经面',
  '织者坐在脚踏织机前，送梭引纬，将新纬打入锦面'
];
const sources = {
  study: ['龙博等 · 云南傣族织锦技艺的调查', reference],
  catalog: ['织机图录 · 傣锦机', 'https://iidos.cn/uploadfiles/2022/06/20220621113414552.pdf#page=15'],
  cotton: ['西双版纳州文化馆 · 大渡岗织锦培训', 'https://www.ynich.cn/news/new/1239.html'],
  fiber: ['咪么传承人档案', 'https://www.ynich.cn/men/631.html'],
  local: ['昌宁卡斯工艺记录', 'https://www.yncn.gov.cn/info/3730/8613550.htm'],
  course: ['云南非遗公开课 · 西双版纳专场', 'https://www.ynich.cn/live/view/3491.html'],
  heritage: ['中国非遗网 · 傣族织锦', 'https://www.ihchina.cn/Article/Index/detail?id=11358'],
  silk: ['中国丝绸博物馆 · 低花本织机', 'https://www.chinasilkmuseum.com/gskt/info_319.aspx?itemid=27774']
};
const scenes = [
  {title:'棉纱准备', stage:0, group:'材料准备', tags:['棉线','纱锭'], note:'大渡岗乡的传习课从轧棉、弹棉和裹棉开始。织者把棉絮纺成线，再绕线、摆线，才开始织锦。', focus:'纤维 → 线束', source:'cotton'},
  {title:'染线', stage:0, group:'材料准备', tags:['棉线','染盆'], note:'将线束放入染液，着色后依次整理，为后续的经纬配色备线。', focus:'原色线 → 色线', source:'fiber'},
  {title:'理线整经', stage:3, group:'材料准备', tags:['经线','绕经架'], note:'理顺纱线，沿经架排列长短一致的经线，为上机保持次序。', focus:'线束 → 有序经面', source:'local'},
  {title:'图样规划', stage:1, group:'纹样准备', tags:['锦样','图样'], note:'选取要织的纹样单元，安排重复、对称与色线的位置。', focus:'纹样单元 → 连续锦纹', source:'course'},
  {title:'编结花本', stage:2, group:'纹样准备', tags:['棉线','花本'], note:'依图样将棉线编结成纹版，由线组记录织作时提起经线的顺序。', focus:'图样 → 棉线纹版', source:'course'},
  {title:'上机穿线', stage:3, group:'上机织作', tags:['经线','综','筘','织机'], note:'把排好的经线装上木架式织机，依次穿过综与筘，铺成稳定的经面。', focus:'经束 → 织机经面', source:'course'},
  {title:'开口引纬', stage:4, group:'上机织作', tags:['经线','纬线','综','梭子','织机'], note:'提综使上下两层经线张开，梭子从梭口横向通过，带入一根纬线。', focus:'梭口 → 一道新纬', source:'heritage'},
  {title:'打纬成锦', stage:4, group:'上机织作', tags:['经线','纬线','筘','织机'], note:'筘将新纬推向织口，压紧纬线。继续开口、引纬和打纬，锦面向前延伸。', focus:'一道新纬 → 成形锦面', source:'silk'}
];
const groups = ['材料准备', '纹样准备', '上机织作'];
const sourceLine = key => {
  const [name, url] = sources[key];
  return url ? '<a rel="noopener" target="_blank" href="' + url + '">' + name + ' ↗</a>' : name;
};
const num = n => String(n + 1).padStart(2,'0');
const image = i => './assets/craft/scene-' + num(i) + '.webp';
// Pair each detailed operation with the corresponding material or hand gesture.
function detailArt(i){
  const [sheet,j]=[['tools',0],['actions',0],['actions',3],['actions',1],['actions',2],['tools',3],['actions',4],['actions',5]][i];
  const cols=3,rows=sheet==='tools'?3:2;
  return `<span class="thread-detail" role="img" aria-label="${scenes[i].title}局部" style="--paper:url('./assets/stages/${sheet}-bitmap.webp');--tx:${j%cols*50}%;--ty:${Math.floor(j/cols)*100/(rows-1)}%;--sheet-size:300% ${rows*100}%"></span>`;
}
let entryAction = 0;
const stageExamples = [1, 3, 4, 2, 6];
let lastScene = stageExamples[0];

function heading(title, en, controls) {
  return '<header class="cw-top"><div class="cw-titles"><div class="cw-monogram pixel" aria-hidden="true">艺</div><div><span class="cw-kicker">'+en+'</span><h1 class="pixel">'+title+'</h1></div></div><div class="cw-actions">'+controls+'</div></header>';
}

function drawer(id, title, contents) {
  return '<dialog class="cw-drawer" id="'+id+'" aria-labelledby="'+id+'-title"><div class="cw-drawer-head"><h2 class="pixel" id="'+id+'-title">'+title+'</h2><button data-close type="button" autofocus aria-label="关闭详情，返回主图">关闭 ×</button></div><div class="cw-drawer-content">'+contents+'</div></dialog>';
}

function connectDrawer(scope) {
  scope.querySelectorAll('[data-drawer]').forEach(b => b.addEventListener('click', () => {
    scope.querySelector('#'+b.getAttribute('aria-controls')).showModal();
  }));
  scope.querySelectorAll('dialog').forEach(dialog=>{
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => {
      if (e.target !== dialog) return;
      const box=dialog.getBoundingClientRect();
      if(e.clientX<box.left || e.clientX>box.right || e.clientY<box.top || e.clientY>box.bottom) dialog.close();
    });
  });
}

const measures = [
  {name:'经纬密度', unit:'根 / 10 厘米', fields:['warp','weft'], limit:300},
  {name:'幅宽', unit:'厘米', fields:['width'], limit:40},
  {name:'总经根数', unit:'根', fields:['ends'], limit:750}
];

function measurePanel() {
  return `<div class="cw-measures">
    <h3 class="pixel">六件傣锦实测</h3>
    <div class="cw-measure-tabs" role="group" aria-label="选择面料指标">
      ${measures.map((m,i)=>`<button type="button" data-metric="${i}">${m.name}</button>`).join('')}
    </div>
    <div class="cw-measure-label"></div>
    <div class="cw-measure-lines">${readings.map((r,i)=>`<button type="button" data-swatch="${i}"><span>${r.place}</span><span class="cw-sticks"><i></i><i></i></span><b></b></button>`).join('')}</div>
    <div class="cw-measure-note" aria-live="polite"></div>
    <a href="${reference}" class="cw-ref" target="_blank" rel="noopener">龙博等《丝绸》2011 年第 12 期 · 表 1 ↗</a>
  </div>`;
}

function connectMeasures(scope) {
  let selected = 3, metric = 0;
  function draw() {
    const {fields, unit, limit, name}=measures[metric];
    const r=readings[selected];
    scope.querySelectorAll('[data-metric]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.metric)===metric));
    scope.querySelectorAll('.cw-measure-label').forEach(el=>{
      el.innerHTML= `<span>${metric===0?'<i></i>经密　<i></i>纬密':name}</span><span>${unit}</span>`;
    });
    scope.querySelectorAll('[data-swatch]').forEach(el=>{
      const i=Number(el.dataset.swatch);
      const s=readings[i];
      el.setAttribute('aria-pressed',i===selected);
      el.querySelectorAll('i').forEach((bar,j)=>{
        bar.hidden=!fields[j];
        if(!bar.hidden) bar.style.width=s[fields[j]]/limit*100+'%';
      });
      el.querySelector('b').textContent=fields.map(k=>s[k]).join(' / ');
      const reading=metric===0?`经密${s.warp}、纬密${s.weft}，单位为根每十厘米`:`${name}${s[fields[0]]}${unit}`;
      el.setAttribute('aria-label',s.place+'，'+reading+'，查阅样本');
    });
    scope.querySelectorAll('.cw-measure-note').forEach(el=>{
      el.innerHTML=`<h4>${r.place} · ${r.design}</h4><p>幅宽 ${r.width} 厘米，${r.ends} 根经线。<br>用作${r.purpose}面料。</p>`;
    });
  }
  scope.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b)return;
    if (b.hasAttribute('data-metric')) metric=Number(b.dataset.metric);
    else if (b.hasAttribute('data-swatch')) selected=Number(b.dataset.swatch);
    else return;
    draw();
  });
  draw();
}

// Connect the actual knots after layout so that the path follows the art even
// when five horizontal stations wrap into a serpentine portrait sequence.
function connectFlow(scope){
  const route=scope.querySelector('.craft-route');
  const svg=route.querySelector('svg');
  function plot(){
    if(!scope.isConnected)return;
    const origin=route.getBoundingClientRect();
    const pts=Array.from(route.querySelectorAll('.craft-knot')).filter(k=>k.offsetWidth).map(k=>{
      const r=k.getBoundingClientRect();
      return [r.x+r.width/2-origin.x,r.y+r.height/2-origin.y];
    });
    const selected=Number(route.querySelector('[aria-pressed=true]')?.dataset.stage)||0;
    const lines=pts.slice(1).map(([x,y],i)=>{
      let [a,b]=pts[i];
      let d;
      if(Math.abs(a-x)>10){
        const dir=Math.sign(x-a);
        a+=dir*10;x-=dir*10;
        const t=(x-a)*.66;
        d=`M${a} ${b} C${a+t} ${b} ${x-t} ${y} ${x} ${y}`;
      }else{
        const outer=a>origin.width/2?origin.width-6:6;
        const curve=a>origin.width/2?14:-14;
        a+=Math.sign(curve)*10;x+=Math.sign(curve)*10;
        d=`M${a} ${b} H${outer-curve} Q${outer} ${b} ${outer} ${b+14} V${y-14} Q${outer} ${y} ${outer-curve} ${y} H${x}`;
      }
      return `<g data-route-segment="${i}" class="${i<selected?'past':''}"><path d="${d}" class="craft-strand"/><path d="${d}" class="craft-glint" pathLength="100" style="animation-delay:${i*.3}s"/><path class="craft-arrow" d="M-5 -4L1 0L-5 4"/></g>`;
    });
    svg.innerHTML=lines.join('');
    svg.querySelectorAll('g').forEach(g=>{
      const path=g.firstElementChild,mid=path.getTotalLength()/2;
      const p=path.getPointAtLength(mid),q=path.getPointAtLength(mid+1);
      const angle=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;
      g.lastElementChild.setAttribute('transform',`translate(${p.x},${p.y}) rotate(${angle})`);
    });
  }
  const observer=new ResizeObserver(plot);
  observer.observe(route);
  observer.observe(route.querySelector('button'));
  document.fonts.ready.then(plot);
  window.addEventListener('hashchange',()=>observer.disconnect(),{once:true});
  route.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const curr=route.querySelector('button[aria-pressed=true]');
    const i=(Number(curr.dataset.stage)+(e.key==='ArrowRight'?1:4))%5;
    const b=route.querySelector('[data-stage="'+i+'"]');
    b.focus({preventScroll:true});b.click();
  };
}

export function renderCraft(root, options={}) {
  const categories = [
    ['材料', ['棉线','经线','纬线','锦样']],
    ['工具与图样', ['纱锭','染盆','绕经架','图样','花本','综','筘','梭子','织机']]
  ];
  const tags = categories.map(([label,items])=>'<div class="cw-tag-group"><h4>'+label+'</h4><div class="cw-tags">'+items.map(t=>'<button data-tag="'+t+'">'+t+'</button>').join('')+'</div></div>').join('');
  const branches = groups.map((group,n) => '<div class="cw-lane"><h4>'+group+'</h4><div class="cw-steps">'+scenes.map((scene,i)=>scene.group===group?'<button data-scene="'+i+'"><span>'+num(i)+'</span>'+scene.title+'</button>':'').join('')+'</div>'+(n===2?'<p class="cw-repeat">引纬与打纬往复进行</p>':'')+'</div>').join('');
  const contents = '<section class="cw-detail" aria-live="polite"></section><section class="cw-tools"><div class="cw-group-head"><h3>器物与材料</h3><button data-tag="">全部操作</button></div>'+tags+'</section><section class="cw-flow"><h3>工序关系</h3><p>线材与纹样分别准备，在上机时汇合。</p>'+branches+'</section><a class="cw-source" href="./assets/stages/process-v2.png" target="_blank" rel="noopener">查看整组工艺插画 ↗</a>';
  const control='<button type="button" data-drawer aria-haspopup="dialog" aria-controls="cw-samples">面料实测</button><button type="button" data-drawer aria-haspopup="dialog" aria-controls="cw-index">工序与器物 ＋</button>';
  const sprite=i=>`<span class="weaver" role="img" aria-label="${stageActions[i]||'黑白菱纹傣锦成品'}" style="--tile-x:${i%3*50}%;--tile-y:${i>2?100:0}%"></span>`;
  const story=stages.map((s,i)=>`
    <button type="button" class="craft-step" data-stage="${i}" style="--i:${i}" aria-label="第 ${i+1} 步，${s}">
      ${sprite(i)}<i class="craft-knot"></i>
      <span class="step-label"><b>${num(i)}</b>${s}</span>
    </button>`).join('');
  root.innerHTML='<article class="cw cw-craft">'+heading('织造工艺','CRAFT',control)+
    `<div class="craft-route" role="group" aria-label="傣锦织造顺序">
      <svg aria-hidden="true" class="craft-thread"></svg>
      ${story}
      <a class="craft-step craft-end" href="#tool-5" style="--i:5">${sprite(5)}<i class="craft-knot"></i><span class="step-label">织机演示　↗</span></a>
    </div>
    <div class="craft-guide">
      <div class="craft-focus" aria-live="polite"><h2 class="pixel"></h2><p></p></div>
      <div class="craft-materials"><span></span><p></p></div>
      <button type="button" class="craft-photo" data-drawer aria-controls="cw-photos" aria-haspopup="dialog"><img alt=""><span>实物照片 ↗</span></button>
      <button type="button" class="craft-inspect" data-drawer aria-controls="cw-index" aria-haspopup="dialog">操作详解　＋</button>
    </div>`+
    drawer('cw-index','工序与器物',contents)+drawer('cw-samples','面料实测',measurePanel())+
    drawer('cw-photos','实物照片','<figure><img class="cw-study" alt=""><figcaption></figcaption></figure><div class="cw-field-note"></div>')+'</article>';

  const scope=root.querySelector('.cw');
  let chosen=stageExamples[Number(options.stage)-1]??lastScene, filter='';
  connectMeasures(scope);
  connectFlow(scope);
  function update() {
    const s=scenes[chosen];
    lastScene=chosen;
    scope.querySelectorAll('[data-stage]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===s.stage)));
    scope.querySelectorAll('[data-tag]').forEach(b=>{
      b.setAttribute('aria-pressed',b.dataset.tag===filter);
      b.classList.toggle('cw-used',s.tags.includes(b.dataset.tag));
    });
    scope.querySelectorAll('[data-scene]').forEach(b=>{
      const i=Number(b.dataset.scene);
      b.setAttribute('aria-pressed',i===chosen);
      b.classList.toggle('cw-dim',Boolean(filter)&&!scenes[i].tags.includes(filter));
    });
    scope.querySelectorAll('[data-route-segment]').forEach((line,i)=>line.classList.toggle('past',i<s.stage));
    const info=notes[s.stage];
    const photo='./assets/craft/'+info.photo+'-960.webp';
    scope.querySelector('.craft-photo img').src=photo;
    const img=scope.querySelector('#cw-photos img');
    img.src=photo;
    img.alt=info.title;
    scope.querySelector('#cw-photos figcaption').textContent=info.title;
    scope.querySelector('.cw-field-note').innerHTML='<p>'+info.detail+'</p><div class="cw-source">'+sourceLine(info.source)+'</div>';
    scope.querySelector('.craft-focus h2').textContent=num(s.stage)+'　'+stages[s.stage];
    scope.querySelector('.craft-focus p').textContent=stageActions[s.stage]+'。';
    scope.querySelector('.craft-materials span').textContent=s.focus;
    scope.querySelector('.craft-materials p').textContent=s.tags.join('　·　');
    scope.querySelector('.cw-detail').innerHTML='<div class="cw-kicker">'+s.group+'　·　操作 '+num(chosen)+' / 08</div><div class="cw-detail-head"><h2 class="pixel">'+s.title+'</h2><div class="cw-pager"><button data-step="-1" aria-label="上一项相关操作">←</button><button data-step="1" aria-label="下一项相关操作">→</button></div></div><p>'+s.note+'</p><div class="cw-object">'+detailArt(chosen)+'<div><strong>'+s.focus+'</strong><small>'+s.tags.join('　·　')+'</small></div></div><div class="cw-source">'+sourceLine(s.source)+'</div><p class="cw-side-note">'+info.detail+'</p><div class="cw-source">'+sourceLine(info.source)+'</div>'+(chosen>=5?'<a class="cw-link" href="#tool-5">查看织机结构 ↗</a>':'');
  }
  connectDrawer(scope);
  scope.addEventListener('click',e=>{
    if(e.target.closest('.cw-link')) {entryAction=chosen>=5?chosen-5:0;return;}
    const b=e.target.closest('button');
    if(!b) return;
    if(b.hasAttribute('data-stage')) {
      filter=''; chosen=stageExamples[Number(b.dataset.stage)];
    } else if(b.hasAttribute('data-scene')) {
      chosen=Number(b.dataset.scene);
      if(filter&&!scenes[chosen].tags.includes(filter)) filter='';
    } else if(b.hasAttribute('data-tag')) {
      filter=b.dataset.tag===filter?'':b.dataset.tag;
      if(filter&&!scenes[chosen].tags.includes(filter)) chosen=scenes.findIndex(s=>s.tags.includes(filter));
    } else if(b.hasAttribute('data-step')) {
      const pool=scenes.map((s,i)=>i).filter(i=>!filter||scenes[i].tags.includes(filter));
      chosen=pool[(pool.indexOf(chosen)+pool.length+Number(b.dataset.step))%pool.length];
    } else return;
    history.replaceState(history.state,'','#craft?stage='+(scenes[chosen].stage+1));
    update();
    if(b.hasAttribute('data-step')) scope.querySelector('[data-step="'+b.dataset.step+'"]').focus({preventScroll:true});
  });
  update();
}

// Axonometric drawing of the working surface. Y follows the warp and X the weft.
const px = ([x,y,z]) => [65 + 1.15*x + 0.62*y, 247 + .22*x - .43*y - .88*z].map(n => +n.toFixed(2));
const points = vertices => vertices.map(p=>px(p).join(',')).join(' ');
const line3 = (vertices,c,w) => '<polyline points="'+points(vertices)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const face = (vertices,c,stroke='#a3a3a1') => '<polygon points="'+points(vertices)+'" fill="'+c+'" stroke="'+stroke+'" stroke-width=".8"/>';
function beam(x,y,z,w,d,h) {
  const a=[x,y,z], b=[x+w,y,z], e=[x,y,z+h], f=[x+w,y,z+h], g=[x+w,y+d,z+h], k=[x+w,y+d,z], j=[x,y+d,z+h];
  return face([a,b,f,e],'#1b1b1b','#7a7a78')+face([b,k,g,f],'#353535','#91918d')+face([e,f,g,j],'#575754','#b1b1aa');
}
const loomModes = [
  {k:'经线',t:'上机穿线',desc:'经线从后梁展开，顺序穿过综眼和筘齿，在织口前排成平行的经面。',short:'经线依次穿综、穿筘', source:'course'},
  {k:'梭子',t:'开口引纬',desc:'提综后，经线分成上下两层。梭子沿两层经线间的梭口通过，将纬线横向带入。',short:'经线开口，梭子送纬', source:'heritage'},
  {k:'织口',t:'打纬成锦',desc:'引纬后，筘向织口靠近，把新纬推紧到已织的锦面上。下一次开口接续这一循环。',short:'筘向前移，新纬排紧', source:'silk'}
];
const vermilion = '#ec6558';
function loomView(mode, zoomed=false) {
  const view=zoomed?['150 69 263 160','92 80 337 205','72 120 300 182'][mode]:'28 24 482 292';
  let svg = '<svg class="cw-loom-svg" viewBox="'+view+'" role="img" aria-label="木架式织机经纬结构示意，朱红标示'+loomModes[mode].k+'">';
  // Rear posts, side rails, lower stretchers and cloth beam.
  svg+=beam(-9,211,0,10,10,84)+beam(242,211,0,10,10,84)+beam(-8,6,0,10,10,77)+beam(243,6,0,10,10,77);
  svg+=beam(-6,12,17,8,205,7)+beam(243,12,17,8,206,7)+beam(-4,209,20,252,6,7);
  svg+=beam(-9,119,0,10,11,159)+beam(242,119,0,10,11,159);
  svg+=beam(-7,10,59,8,204,8)+beam(241,10,59,8,203,8);
  svg+=beam(-12,206,78,268,13,9)+beam(-13,4,65,270,14,10);
  svg+=beam(-10,123,150,264,10,9);
  const reedY=66;
  for(let n=0;n<32;n++) {
    const x=6+n*7.5;
    const top=mode===1?(n%2===0?102:64):85;
    const warp=[[x,212,85],[x,126,top],[x,reedY,78],[x,34,76],[x,10,74]];
    svg+=line3(warp,n%2===0?'#d1d1cd':'#81817f',.95).replace('<polyline','<polyline data-warp="'+n+'"');
    if(n===13 && mode===0) svg+=line3(warp,vermilion,2.35).replace('<polyline','<polyline pathLength="100" class="cw-warp-thread"');
    if(n%2===0) svg+=line3([[x,127,150],[x,126,top+2],[x,124,top-2],[x,123,top+2],[x,122,150]],'#787875',.65).replace('<polyline','<polyline data-heddle="'+n+'"');
  }
  // The same DJ-GEO-055 repeat as the opening, projected onto the cloth.
  // The outermost 6 and 7 columns of the archive drawing overlap its neighbors.
  svg+=face([[3,9,76],[240,9,76],[240,36,76],[3,36,76]],'#222','#c6c5bf');
  const [left,top]=px([3,36,76]);
  const colors=['blue','red','orange','violet','red','pink'];
  svg+='<g transform="matrix(1.15 .22 -.62 .43 '+left+' '+top+') scale('+(237/396)+' '+(27/56)+')" aria-hidden="true">';
  for(let repeat=0;repeat<4;repeat++){
    svg+='<svg x="'+repeat*99+'" width="99" height="56" viewBox="6 0 99 56" overflow="hidden">'+
      '<image href="./assets/specimen/55.svg" width="112" height="56"/></svg>';
  }
  for(let i=0;i<12;i++){
    const dye=colors[Math.min(i,11-i)];
    svg+='<path fill="var(--thread-'+dye+')" d="M'+(i*33+16.5)+' 20l6 8-6 8-6-8z"/>';
  }
  svg+='</g>';
  svg+='<g class="cw-reed">';
  svg+=beam(1,reedY,74,241,3,3)+beam(1,reedY,99,241,3,3);
  for(let x=5;x<239;x+=7.5) svg+=line3([[x,reedY,76],[x,reedY,99]],'#c6c6c0',.65);
  svg+='</g>';
  if(mode===1) {
    svg+='<polyline class="cw-insert" stroke="'+vermilion+'" fill="none" stroke-width="1.5"/>';
    svg+='<g class="cw-shuttle">'+face([[-23,96,83],[-14,102,86],[16,102,86],[24,96,83],[12,90,82],[-14,90,82]],vermilion,vermilion)+line3([[-13,97,85],[13,97,85]],'#252220',1.4)+'</g>';
  }
  if(mode===2) svg+='<polyline class="cw-pick" stroke="'+vermilion+'" fill="none" stroke-width="2.5"/>';
  const [lx,ly]=zoomed?[[345,106],[172,110],[276,148]][mode]:mode===1?[103,96]:[395,83];
  svg+='<polyline class="cw-leader" stroke="'+vermilion+'" fill="none" stroke-width=".8" stroke-dasharray="2 3"/>'+
    '<rect class="cw-point" x="-2.3" y="-2.3" width="4.6" height="4.6" fill="'+vermilion+'"/>'+
    '<text x="'+(lx+(mode===1?-52:8))+'" y="'+(ly-7)+'" fill="'+vermilion+'" font-size="11">'+loomModes[mode].k+'</text>';
  return {svg:svg+'</svg>',lx,ly};
}

const clamp01=n=>Math.max(0,Math.min(1,n));
const ease=n=>n*n*(3-2*n);

function drawMotion(svg,mode,lx,ly){
  const leader=svg.querySelector('.cw-leader');
  const point=svg.querySelector('.cw-point');
  const reed=svg.querySelector('.cw-reed');
  const warp=svg.querySelector('.cw-warp-thread');
  const shuttle=svg.querySelector('.cw-shuttle');
  const insert=svg.querySelector('.cw-insert');
  const pick=svg.querySelector('.cw-pick');
  const warps=svg.querySelectorAll('[data-warp]');
  const heddles=svg.querySelectorAll('[data-heddle]');
  let previousGap=-1;
  return function paint(t) {
    let anchor;
    if(mode===0){
      warp.style.strokeDasharray='100';
      warp.style.strokeDashoffset=String(100*(1-t));
      anchor=px([103.5,157,85]);
    } else if(mode===1){
      const gap=ease(clamp01(t/.28));
      if(gap!==previousGap){
        previousGap=gap;
        warps.forEach((line,i)=>{
          const x=6+i*7.5, top=85+(i%2===0?17:-21)*gap;
          line.setAttribute('points',points([[x,212,85],[x,126,top],[x,66,78],[x,34,76],[x,10,74]]));
        });
        heddles.forEach(line=>{
          const x=6+Number(line.dataset.heddle)*7.5, top=85+17*gap;
          line.setAttribute('points',points([[x,127,150],[x,126,top+2],[x,124,top-2],[x,123,top+2],[x,122,150]]));
        });
      }
      const x=13+212*ease(clamp01((t-.24)/.76));
      shuttle.setAttribute('transform','translate('+(x*1.15)+' '+(x*.22)+')');
      insert.setAttribute('points',points([[3,96,83],[x,96,83]]));
      anchor=px([x,96,83]);
    } else {
      const move=27*ease(clamp01(t/.82));
      reed.setAttribute('transform','translate('+(-move*.62)+' '+(move*.43)+')');
      pick.setAttribute('points',points([[4,63-move,77],[240,63-move,77]]));
      anchor=px([125,63-move,77]);
    }
    point.setAttribute('transform','translate('+anchor.join(' ')+')');
    leader.setAttribute('points',anchor+' '+lx+','+ly+' '+(lx+(mode===1?-52:54))+','+ly);
  };
}

export function renderTool(root) {
  let step=entryAction, progress=0, playing=false, preview=false, zoomed=false, draw, frame=0;
  entryAction=0;
  const tools='<a class="cw-back" href="#craft">← 织造工艺</a><button data-drawer type="button" aria-haspopup="dialog" aria-controls="cw-structure">结构说明 ＋</button>';
  root.innerHTML=`<article class="cw cw-loom">
    <div class="cw-field">
      ${heading('织机与经纬','LOOM',tools)}
      <figure class="cw-loom-figure"><div class="cw-drawing"></div></figure>
      <button type="button" class="cw-zoom" aria-pressed="false">局部放大 ＋</button>
      <div class="cw-readout" aria-live="polite"><span class="cw-count"></span><h2 class="pixel"></h2><p></p></div>
      <div class="cw-parts" role="group" aria-label="定位部件">${['经线穿综','梭过两层经线','筘将纬线推紧'].map((label,i)=>
        `<button data-part="${i}"><img src="${image(i+5)}" alt=""><span>${label}</span></button>`).join('')}</div>
    </div>
    <div class="cw-playback">
      <div class="cw-progress"><span class="cw-now"></span><input type="range" min="0" max="300" step="1" aria-label="织机演示进度"><output aria-live="off"></output></div>
      <div class="cw-player">
        <nav class="cw-stagebar cw-modes" aria-label="选择织作动作">${loomModes.map((s,i)=>
          `<button data-mode="${i}"><small>${num(i)}</small><span>${s.t}</span></button>`).join('')}</nav>
        <button class="cw-play" type="button" aria-pressed="false">▷ 连续演示</button>
      </div>
    </div>
    ${drawer('cw-structure','织机结构','<div class="cw-loom-aside" aria-live="polite"></div><div class="cw-legend"><i></i>朱红标出当前操作部位</div><img class="cw-study" src="./assets/craft/loom-960.webp" alt="织机的综线与经面"><p class="cw-actual">每根耳子线储存一纬提花次序，织者逐梭将它从花本上部移到下部。</p><div class="cw-source">'+sourceLine('catalog')+'</div>')}
  </article>`;
  const scope=root.querySelector('.cw-loom');
  const toggle=scope.querySelector('.cw-play');
  const zoom=scope.querySelector('.cw-zoom');
  const range=scope.querySelector('input');
  const output=scope.querySelector('output');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  connectDrawer(scope);
  function paint() {
    const position=(step+progress)/3;
    const percent=Math.round(position*100);
    range.value=String(Math.round(300*position));
    range.style.setProperty('--fill',percent+'%');
    range.setAttribute('aria-valuetext',loomModes[step].t+'，本动作 '+Math.round(progress*100)+'%');
    output.textContent=percent+'%';
    draw(progress);
  }
  function render() {
    const mode=loomModes[step];
    const {svg,lx,ly}=loomView(step,zoomed);
    scope.querySelector('.cw-drawing').innerHTML=svg;
    draw=drawMotion(scope.querySelector('.cw-loom-svg'),step,lx,ly);
    scope.querySelector('.cw-count').textContent='动作　'+num(step)+' / 03';
    scope.querySelector('.cw-readout h2').textContent=mode.t;
    scope.querySelector('.cw-readout p').textContent=mode.desc;
    scope.querySelector('.cw-now').textContent=mode.k;
    scope.querySelector('.cw-loom-aside').innerHTML='<div class="cw-kicker">动作　'+num(step)+' / 03</div><h2 class="pixel">'+mode.t+'</h2><p>'+mode.desc+'</p><div class="cw-source">'+sourceLine(mode.source)+'</div>';
    scope.querySelectorAll('[data-mode],[data-part]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode??b.dataset.part)===step));
    paint();
  }
  const readout=scope.querySelector('.cw-readout');
  function pause(){
    cancelAnimationFrame(frame);
    readout.setAttribute('aria-live','polite');
    playing=false;preview=false;
    toggle.setAttribute('aria-pressed','false');
    toggle.textContent='▷ 连续演示';
  }
  function play(single=false) {
    cancelAnimationFrame(frame);
    playing=true;preview=single;
    toggle.setAttribute('aria-pressed',String(!single));
    toggle.textContent=single?'▷ 连续演示':'Ⅱ 暂停演示';
    readout.setAttribute('aria-live',single?'polite':'off');
    // Hold the completed pose briefly so the viewer can read the diagram.
    // Use active frame time so returning to the tab never skips an action.
    const duration=single?1600:4400;
    let last=performance.now(), elapsed=progress*duration;
    function advance(now) {
      if(!scope.isConnected||!playing){pause();return;}
      const dt=Math.max(0,Math.min(80,now-last));
      last=now;
      if(!document.hidden&&!document.querySelector('dialog[open],.chapter-loom')){
        elapsed+=dt;
        if(elapsed>=duration+(single?0:600)){
          if(single){progress=1;paint();pause();return;}
          step=(step+1)%loomModes.length;
          elapsed=progress=0;
          render();
        } else if(progress<1) {
          progress=Math.min(1,elapsed/duration);
          paint();
        }
      }
      frame=requestAnimationFrame(advance);
    }
    frame=requestAnimationFrame(advance);
  }
  zoom.onclick=()=>{
    zoomed=!zoomed;
    scope.classList.toggle('cw-closeup',zoomed);
    zoom.setAttribute('aria-pressed',String(zoomed));
    zoom.textContent=zoomed?'完整织机 －':'局部放大 ＋';
    render();
  };
  scope.querySelectorAll('[data-mode],[data-part]').forEach(b=>b.onclick=()=>{
    pause();step=Number(b.dataset.mode??b.dataset.part);
    progress=reduced.matches?1:0;render();
    if(!reduced.matches)play(true);
  });
  toggle.onclick=()=>{
    if(playing&&!preview){pause();return;}
    if(progress>=1){if(step===2)step=0;progress=0;render();}
    play();
  };
  range.oninput=()=>{
    pause();
    const pos=Number(range.value)/100;
    const next=Math.min(2,Math.floor(pos));
    progress=pos-next;
    if(step===next)paint();
    else {step=next;render();}
  };
  scope.addEventListener('focusin',e=>{
    if(e.target.matches('[data-mode],[data-part],input'))pause();
  });
  reduced.addEventListener('change',pause);
  window.addEventListener('hashchange',()=>{
    pause();
    reduced.removeEventListener('change',pause);
  },{once:true});
  progress=reduced.matches?1:0;
  render();
  if(!reduced.matches)play();
}
