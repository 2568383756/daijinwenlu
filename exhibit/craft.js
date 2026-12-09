const stages = ['备线与染线', '设计图样', '制作纹版', '配置经纬', '织作成锦'];
const stageActions = [
  '织者从染盆中提起线绞，身后的木架晾着纱线',
  '织者在方格纸上逐格描出菱纹，确定重复单元',
  '织者在花本框上挑线、结线，用线组记录图样',
  '两位织者配合绕桩理顺经线，为上机准备经面',
  '织者坐在脚踏织机前，送梭引纬，将新纬打入锦面'
];
const sources = {
  fiber: ['咪么传承人档案', 'https://www.ynich.cn/men/631.html'],
  local: ['昌宁卡斯工艺记录', 'https://www.yncn.gov.cn/info/3730/8613550.htm'],
  course: ['云南非遗公开课 · 西双版纳专场', 'https://www.ynich.cn/live/view/3491.html'],
  heritage: ['中国非遗网 · 傣族织锦', 'https://www.ihchina.cn/Article/Index/detail?id=11358'],
  silk: ['中国丝绸博物馆 · 低花本织机', 'https://chinasilkmuseum.com/gskt/info_319.aspx?itemid=27774']
};
const scenes = [
  {title:'棉纱准备', stage:0, group:'材料准备', tags:['棉线','纱锭'], note:'棉料经纺、搓、绕，成为可以染色和排经的线束。', focus:'纤维 → 线束', source:'fiber'},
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
let lastAction = 0;
const stageExamples = [1, 3, 4, 2, 6];
let lastScene = stageExamples[0];

function sectionHead(eyebrow, title, desc) {
  return '<header class="cw-head"><div class="cw-monogram pixel" aria-hidden="true">艺</div><div><div class="cw-kicker">' + eyebrow.split('　/　')[1] + '</div><h1 class="pixel">' + title + '</h1></div><p>' + desc + '</p></header>';
}

export function renderCraft(root) {
  const tags = ['棉线','经线','纬线','锦样','纱锭','染盆','绕经架','图样','花本','综','筘','梭子','织机'];
  root.innerHTML = '<article class="cw">' + sectionHead('艺　/　CRAFT', '织造工艺', '沿着线材与纹样两条路径，观察它们如何在木架织机上汇合。') +
    '<div class="cw-stages" aria-label="五个展示阶段">' + stages.map((s,i) =>
      '<button data-stage="'+i+'"><span><small>'+num(i)+'</small>'+s+'</span></button>').join('') + '</div>' +
    '<section class="cw-main cw-scene-layout">' +
    '<figure class="cw-figure"><div class="cw-figtop"><span class="cw-image-mark"></span><span class="cw-count"></span></div><img class="cw-art" width="512" height="512" alt=""><figcaption></figcaption><a class="cw-source" href="./assets/stages/process.png" target="_blank" rel="noopener">查看整组工艺插画 ↗</a></figure>' +
    '<aside class="cw-detail" aria-live="polite"></aside>' +
    '<aside class="cw-tools"><h2>器物与材料</h2><div class="cw-filter-all"><button data-tag="">全部操作</button></div>' +
    [['材料',tags.slice(0,4)],['工具与图样',tags.slice(4)]].map(([label,list])=>'<h3>'+label+'</h3><div class="cw-tags">'+list.map(t=>'<button data-tag="'+t+'">'+t+'</button>').join('')+'</div>').join('')+'</aside>' +
    '</section>' +
    '<section class="cw-flow"><div class="cw-flow-head"><h2>工序关系</h2><p>两条准备线在上机时汇合，引纬与打纬循环进行。</p></div><div class="cw-lanes">' +
    groups.map((g,k)=>'<div class="cw-lane"><div class="cw-railname"><i></i>'+g+'</div><div class="cw-steps">'+scenes.map((s,i)=>s.group===g?'<button data-scene="'+i+'"><span>'+num(i)+'</span>'+s.title+'</button>':'').join('')+(k===2?'<span class="cw-repeat">↶ 周而复始</span>':'')+'</div></div>').join('') + '</div></section></article>';
  const scope = root.querySelector('.cw');
  let chosen = lastScene, filter = '';
  function update() {
    const s = scenes[chosen];
    lastScene = chosen;
    scope.querySelectorAll('[data-stage]').forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.stage)===s.stage));
    scope.querySelectorAll('[data-tag]').forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.tag===filter);
      b.classList.toggle('cw-used', s.tags.includes(b.dataset.tag));
    });
    scope.querySelectorAll('[data-scene]').forEach(b=>{
      const i = Number(b.dataset.scene);
      b.setAttribute('aria-pressed',i===chosen);
      b.classList.toggle('cw-dim',Boolean(filter)&&!scenes[i].tags.includes(filter));
    });
    const img = scope.querySelector('.cw-art');
    img.src='./assets/stages/stage-'+(s.stage+1)+'.webp';
    img.alt=stageActions[s.stage]+'，工艺场景插画';
    scope.querySelector('.cw-image-mark').textContent=stages[s.stage];
    scope.querySelector('.cw-count').textContent='阶段　'+num(s.stage)+' / 05';
    scope.querySelector('figcaption').textContent=stageActions[s.stage];
    scope.querySelector('.cw-detail').innerHTML='<div class="cw-kicker">'+s.group+'　·　操作 '+num(chosen)+' / 08</div><h2 class="pixel">'+s.title+'</h2><p>'+s.note+'</p><div class="cw-object"><img src="'+image(chosen)+'" alt="'+s.title+'器物细节"><div><div>'+s.focus+'</div><span>'+s.tags.join('　·　')+'</span></div></div>'+
      '<p class="cw-source">'+sourceLine(s.source)+'</p>'+(chosen>=5?'<a class="cw-link" href="#tool-5">查看织机与经纬 <span>↗</span></a>':'')+
      '<div class="cw-pager"><button type="button" data-step="-1" aria-label="上一个相关操作">←</button><span>'+ (filter?filter+' · '+scenes.filter(s=>s.tags.includes(filter)).length+' 项':'操作切换')+'</span><button type="button" data-step="1" aria-label="下一个相关操作">→</button></div>';
  }
  scope.addEventListener('click', e=>{
    if (e.target.closest('.cw-link')) { lastAction = chosen-5; return; }
    const b = e.target.closest('button');
    if(!b) return;
    if(b.hasAttribute('data-stage')) { filter=''; chosen=stageExamples[Number(b.dataset.stage)]; }
    if(b.hasAttribute('data-scene')) { chosen=Number(b.dataset.scene); if(filter&&!scenes[chosen].tags.includes(filter)) filter=''; }
    if(b.hasAttribute('data-tag')) { filter=b.dataset.tag===filter?'':b.dataset.tag; if(filter&&!scenes[chosen].tags.includes(filter)) chosen=scenes.findIndex(s=>s.tags.includes(filter)); }
    if(b.hasAttribute('data-step')) {
      const pool = scenes.map((_,i)=>i).filter(i=>!filter||scenes[i].tags.includes(filter));
      chosen=pool[(pool.indexOf(chosen)+pool.length+Number(b.dataset.step))%pool.length];
    }
    update();
    if(b.hasAttribute('data-step')) scope.querySelector('[data-step="'+b.dataset.step+'"]').focus({preventScroll:true});
    const figure = scope.querySelector('.cw-figure');
    if(e.detail && (b.hasAttribute('data-scene') || b.hasAttribute('data-tag')) && figure.getBoundingClientRect().bottom < 100) {
      figure.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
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
function loomView(mode) {
  let svg = '<svg class="cw-loom-svg" viewBox="0 0 544 328" role="img" aria-label="木架式织机经纬结构示意，朱红标示'+loomModes[mode].k+'">';
  // Rear posts, side rails, lower stretchers and cloth beam.
  svg+=beam(-9,211,0,10,10,84)+beam(242,211,0,10,10,84)+beam(-8,6,0,10,10,77)+beam(243,6,0,10,10,77);
  svg+=beam(-6,12,17,8,205,7)+beam(243,12,17,8,206,7)+beam(-4,209,20,252,6,7);
  svg+=beam(-9,119,0,10,11,159)+beam(242,119,0,10,11,159);
  svg+=beam(-7,10,59,8,204,8)+beam(241,10,59,8,203,8);
  svg+=beam(-12,206,78,268,13,9)+beam(-13,4,65,270,14,10);
  svg+=beam(-10,123,150,264,10,9);
  const reedY=mode===2?47:66;
  for(let n=0;n<32;n++) {
    const x=6+n*7.5;
    const top=mode===1?(n%2===0?102:64):85;
    const warp=[[x,212,85],[x,126,top],[x,reedY,78],[x,34,76],[x,10,74]];
    svg+=line3(warp,n===13&&mode===0?vermilion:n%2===0?'#d1d1cd':'#81817f',n===13&&mode===0?2.8:.95);
    if(n%2===0) svg+=line3([[x,127,150],[x,126,top+2],[x,124,top-2],[x,123,top+2],[x,122,150]],'#6e6e6b',.65);
  }
  // Cloth with a regular woven diamond border across its face.
  svg+=face([[3,9,76],[240,9,76],[240,36,76],[3,36,76]],'#aaa9a4','#d3d3ce');
  for(let x=5;x<219;x+=19) svg+=line3([[x,21,77],[x+8,31,77],[x+16,21,77],[x+8,12,77],[x,21,77]],'#303030',2.2);
  svg+=beam(1,reedY,74,241,3,3)+beam(1,reedY,99,241,3,3);
  for(let x=5;x<239;x+=7.5) svg+=line3([[x,reedY,76],[x,reedY,99]],'#c6c6c0',.65);
  if(mode===1) {
    svg+='<g class="cw-shuttle">'+face([[38,96,83],[50,103,86],[83,102,86],[94,96,83],[82,92,82],[50,92,82]],vermilion,vermilion)+line3([[52,97,85],[81,97,85]],'#262221',1.4)+'</g>';
  }
  if(mode===2) {
    svg+=line3([[4,36,77],[240,36,77]],vermilion,3.2);
    [55,166].forEach(x=>{svg+=line3([[x,60,82],[x,43,79]],vermilion,1.5)+line3([[x-4,49,80],[x,43,79],[x+4,49,80]],vermilion,1.5);});
  }
  const label=mode===0?[6+13*7.5,157,85]:mode===1?[94,96,83]:[125,36,77];
  const anchor=px(label);
  const lx=mode===1?96:395, ly=mode===1?96:83;
  svg+='<polyline points="'+anchor+' '+lx+','+ly+' '+(lx+(mode===1?-52:54))+','+ly+'" stroke="'+vermilion+'" fill="none" stroke-width="1" stroke-dasharray="3 3"/><rect x="'+(anchor[0]-2.5)+'" y="'+(anchor[1]-2.5)+'" width="5" height="5" fill="'+vermilion+'"/><text x="'+(lx+(mode===1?-52:8))+'" y="'+(ly-8)+'" fill="'+vermilion+'" font-size="12">'+loomModes[mode].k+'</text>';
  return svg+'</svg>';
}

export function renderTool(root, id='tool-5') {
  let step=id==='tool-5'?Math.max(0,Math.min(2,lastAction)):0;
  let timer;
  root.innerHTML='<article class="cw cw-loom"><a href="#craft" class="cw-back">←　织造工艺</a>'+
    sectionHead('艺　/　LOOM', '织机与经纬', '观察木架式织机的三个连续动作，追踪经线、梭口与织口的位置。')+
    '<section class="cw-loom-deck"><figure class="cw-loom-figure"><div class="cw-figtop"><span class="cw-image-mark">织机结构示意</span><span>AXONOMETRIC VIEW</span></div><div class="cw-drawing"></div><figcaption><i></i>当前操作部位</figcaption></figure>'+
    '<aside class="cw-loom-aside" aria-live="polite"></aside></section>'+
    '<div class="cw-player"><div class="cw-modes" aria-label="选择织作动作">'+loomModes.map((m,i)=>'<button data-mode="'+i+'"><span>'+num(i)+'</span>'+m.t+'</button>').join('')+'</div><button class="cw-play" type="button" aria-pressed="false">▷　连续演示</button></div></article>';
  const scope=root.querySelector('.cw-loom');
  const toggle=scope.querySelector('.cw-play');
  function update() {
    const mode=loomModes[step];
    lastAction=step;
    scope.querySelector('.cw-drawing').innerHTML=loomView(step);
    scope.querySelector('.cw-loom-aside').innerHTML='<div class="cw-kicker">动作　'+num(step)+' / 03</div><h2 class="pixel">'+mode.t+'</h2><div class="cw-loom-focus">'+mode.short+'</div><p>'+mode.desc+'</p><div class="cw-source">'+sourceLine(mode.source)+'</div>';
    scope.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.mode)===step));
  }
  function stop() {
    clearInterval(timer); timer=undefined;
    toggle.setAttribute('aria-pressed','false'); toggle.textContent='▷　连续演示';
  }
  function apply(n) { step=n; update(); }
  scope.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{stop();apply(Number(b.dataset.mode));}));
  toggle.addEventListener('click',()=>{
    if(timer){stop();return;}
    toggle.setAttribute('aria-pressed','true');toggle.textContent='Ⅱ　暂停演示';
    timer=setInterval(()=>{if(!scope.isConnected){stop();return;}apply((step+1)%3);},3000);
  });
  window.addEventListener('hashchange',stop,{once:true});
  update();
}
