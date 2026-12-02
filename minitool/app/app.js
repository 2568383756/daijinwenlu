(function(){
  'use strict';
  const patterns=window.DAIJIN_STUDIO_PATTERNS,recipes=window.DAIJIN_STUDIO_RECIPES,renderer=window.DaijinRenderer,platform=window.DaijinPlatform;
  const $=id=>document.getElementById(id),all=selector=>Array.from(document.querySelectorAll(selector));
  const copy=value=>JSON.parse(JSON.stringify(value));
  const forms={square:{name:'方巾',w:1080,h:1080},bookmark:{name:'书签',w:540,h:1350},scroll:{name:'长卷',w:1440,h:720}};
  const layouts={grid:'满幅',mirror:'对镜',offset:'错行',patchwork:'拼锦'};
  const colorNames={red:'红色',pink:'玫红',orange:'橙色',gold:'金黄',green:'青绿',blue:'蓝色',purple:'紫色',mono:'黑白',neutral:'灰褐',multi:'多色'};
  const grounds=['paper','jade','ink','rose'];
  const first=recipes.find(r=>r.id==='blue-1')||recipes[0];
  const initial=Object.assign({form:'square',turns:{}},first,{recipeId:first.id});
  let state=copy(initial),slot='main',page=0,recipePage=0,history=[copy(initial)],historyIndex=0;
  let cells=[],drawId=0,paintTimer=0,started=false,entering=false,loaded=false,exporting=false,saving=false,resultVersion=0,sliderBefore=null,exportData='',lastFocus=null,modalId=null;
  let cardData='',mockData='';
  const canvas=$('artwork'),patternIds=new Set(patterns.map(p=>p.id));
  function get(id){return patterns.find(p=>p.id===id)||patterns[0];}
  function option(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o;}
  ['几何','植物','动物','建筑','文字'].filter(c=>patterns.some(p=>p.category===c)).forEach(c=>$('category').appendChild(option(c,c+'纹样')));
  Object.keys(colorNames).forEach(c=>$('color').appendChild(option(c,colorNames[c])));
  const themes=[];recipes.forEach(r=>{if(!themes.some(t=>t.id===r.theme))themes.push({id:r.theme,name:r.themeName});});
  themes.forEach(t=>$('theme').appendChild(option(t.id,t.name)));
  $('theme').value=first.theme;
  function validate(saved){
    if(!saved||saved.version!==1||!saved.state)return null;
    const s=saved.state,n=copy(initial);
    if(patternIds.has(s.main))n.main=s.main;if(patternIds.has(s.pair))n.pair=s.pair;
    if(Object.prototype.hasOwnProperty.call(forms,s.form))n.form=s.form;
    if(Object.prototype.hasOwnProperty.call(layouts,s.layout))n.layout=s.layout;
    if(grounds.indexOf(s.ground)>=0)n.ground=s.ground;
    n.density=Number.isFinite(s.density)?Math.max(2,Math.min(8,Math.round(s.density))):3;
    n.gap=Number.isFinite(s.gap)?Math.max(0,Math.min(16,Math.round(s.gap))):0;
    n.rotation=Number.isFinite(s.rotation)?((Math.round(s.rotation/90)*90)%360+360)%360:0;
    n.border=typeof s.border==='boolean'?s.border:true;n.turns={};
    if(s.turns && typeof s.turns==='object')Object.keys(s.turns).slice(0,400).forEach(k=>{if(/^\d{1,2}:-?\d{1,2}$/.test(k)&&Number.isFinite(s.turns[k]))n.turns[k]=((Math.round(s.turns[k]/90)*90)%360+360)%360;});
    const r=recipes.find(r=>r.id===s.recipeId);
    const exact=r && ['main','pair','layout','ground','density','gap','rotation','border'].every(k=>n[k]===r[k]) && !Object.keys(n.turns).length;
    n.recipeId=exact?r.id:null;n.name=exact?r.name:'自由搭配';return n;
  }
  function status(text){$('status').textContent=text;}
  let writeId=0;
  async function persist(){const token=++writeId;status('正在保存草稿');const ok=await platform.writeDraft({version:1,state:copy(state)});if(token===writeId)status(ok?'草稿已保存':'草稿暂未保存 请保存作品后再离开');}
  function remember(){history=history.slice(0,historyIndex+1);history.push(copy(state));if(history.length>30)history.shift();historyIndex=history.length-1;persist();}
  function commit(patch,keepTurns){finishSlider();state=Object.assign({},state,patch,{turns:keepTurns?state.turns:{}});if(!Object.prototype.hasOwnProperty.call(patch,'recipeId') && Object.keys(patch).some(k=>k!=='form')){state.recipeId=null;state.name='自由搭配';}remember();sync();schedule();}
  function sync(){
    all('[data-form]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.form===state.form)));
    all('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===state.layout)));
    all('[data-ground]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ground===state.ground)));
    all('[data-slot]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.slot===slot)));
    all('[data-pattern]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pattern===state[slot])));
    all('[data-recipe]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.recipe===state.recipeId)));
    $('border').setAttribute('aria-pressed',String(state.border));$('undo').disabled=historyIndex===0&&!sliderBefore;
    $('density').value=state.density;$('densityValue').textContent=state.density+' 列';
    $('spacing').value=state.gap;$('spacingValue').textContent=state.gap+'%';
    $('selectionName').textContent=get(state[slot]).label;
    $('artName').textContent=state.name+' '+forms[state.form].name;
    canvas.setAttribute('aria-label',forms[state.form].name+'预览 '+get(state.main).label+'与'+get(state.pair).label+' '+layouts[state.layout]+'排列 轻点单格可旋转');
  }
  async function draw(){
    if(paintTimer)cancelAnimationFrame(paintTimer);paintTimer=0;const token=++drawId;loaded=false;$('export').disabled=true;
    const s=copy(state),form=forms[s.form];$('renderStatus').hidden=false;$('renderStatus').textContent='正在铺开锦面';
    try{
      const result=await renderer.paint(canvas,s,form.w,form.h);if(token!==drawId)return;
      cells=result||[];loaded=true;$('export').disabled=exporting;$('renderStatus').hidden=true;
    }catch(_){if(token!==drawId)return;$('renderStatus').textContent='纹样加载未完成 点击重试';status('请点预览区重试');}
  }
  function schedule(){loaded=false;$('export').disabled=true;if(!paintTimer)paintTimer=requestAnimationFrame(draw);}
  function renderPatterns(){
    const pool=patterns.filter(p=>($('category').value==='all'||p.category===$('category').value)&&($('color').value==='all'||p.colors.indexOf($('color').value)>=0));
    const pages=Math.max(1,Math.ceil(pool.length/12));page=Math.max(0,Math.min(page,pages-1));
    $('motifs').innerHTML='';const frag=document.createDocumentFragment();
    pool.slice(page*12,page*12+12).forEach(p=>{const b=document.createElement('button');b.className='motif';b.type='button';b.dataset.pattern=p.id;b.setAttribute('aria-label',p.label+' '+p.category+'纹样');const img=new Image();img.src=p.src;img.alt='';b.appendChild(img);if(p.id===state.pair){const badge=document.createElement('span');badge.className='badge';badge.textContent='配';b.appendChild(badge);}frag.appendChild(b);});
    $('motifs').appendChild(frag);$('patternPage').textContent=(page+1)+' / '+pages;$('prevPatterns').disabled=page===0;$('nextPatterns').disabled=page===pages-1;$('patternEmpty').hidden=pool.length>0;$('patternPager').hidden=pool.length===0;sync();
  }
  let recipeRender=0;
  function renderRecipes(){
    const token=++recipeRender,pool=recipes.filter(r=>r.theme===$('theme').value),pages=Math.ceil(pool.length/4);
    recipePage=Math.max(0,Math.min(recipePage,pages-1));$('recipes').innerHTML='';
    pool.slice(recipePage*4,recipePage*4+4).forEach(r=>{const b=document.createElement('button');b.className='recipe-card';b.type='button';b.dataset.recipe=r.id;b.setAttribute('aria-label','应用'+r.name+'方案');const c=document.createElement('canvas');c.width=144;c.height=144;c.setAttribute('aria-hidden','true');const span=document.createElement('span');span.textContent=r.name;b.appendChild(c);b.appendChild(span);$('recipes').appendChild(b);const s=Object.assign({},initial,r,{form:'square',turns:{}});renderer.paint(c,s,144,144).catch(()=>{if(token===recipeRender)span.textContent=r.name+' 点击重试';});});
    $('recipePage').textContent=(recipePage+1)+' / '+pages;$('prevRecipes').disabled=recipePage===0;$('nextRecipes').disabled=recipePage===pages-1;sync();
  }
  function applyRecipe(id){const r=recipes.find(r=>r.id===id);if(!r)return;$('theme').value=r.theme;recipePage=Math.floor(recipes.filter(x=>x.theme===r.theme).findIndex(x=>x.id===r.id)/4);commit(Object.assign({},r,{recipeId:r.id}));if(!$('panel-recipes').hidden)renderRecipes();renderPatterns();}
  function showTab(name){finishSlider();all('[data-tab]').forEach(b=>{const on=b.dataset.tab===name;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;});all('.tool-panel').forEach(p=>p.hidden=p.id!=='panel-'+name);$('toolScroll').scrollTop=0;if(name==='recipes')renderRecipes();}
  function finishSlider(){if(!sliderBefore)return;const before=sliderBefore;sliderBefore=null;if(JSON.stringify(before)!==JSON.stringify(state))remember();sync();}
  async function enter(){
    if(entering)return;entering=true;
    try{
    if(!started){await window.DaijinStory.play();$('enter').disabled=true;$('enter').textContent='正在展开';const saved=validate(await platform.readDraft());started=true;if(saved){state=saved;history=[copy(state)];historyIndex=0;status('已恢复上次创作');const r=recipes.find(r=>r.id===state.recipeId);if(r)$('theme').value=r.theme;}else status('选一套方案 或从主纹开始');$('welcome').hidden=true;$('workbench').hidden=false;$('enter').disabled=false;renderPatterns();sync();await draw();}
    else{$('welcome').hidden=true;$('workbench').hidden=false;schedule();}
    $('workbench').focus();
    if(!window.DaijinExperience.checked){window.DaijinExperience.checked=true;if(!(await platform.readTutorial()))window.DaijinExperience.teach(showTab);}
    }finally{entering=false;$('enter').disabled=false;}
  }
  function openModal(id){lastFocus=document.activeElement;modalId=id;$(id).hidden=false;$(id).querySelector('[data-close]').focus();}
  function closeModal(){if(!modalId)return;$(modalId).hidden=true;modalId=null;if(lastFocus)lastFocus.focus();}
  $('enter').addEventListener('click',enter);
  $('replayTutorial').addEventListener('click',()=>window.DaijinExperience.teach(showTab));
  $('backHome').addEventListener('click',()=>{finishSlider();$('workbench').hidden=true;$('welcome').hidden=false;$('enter').textContent='继续设计';$('enter').focus();});
  all('[data-guide]').forEach(b=>b.addEventListener('click',()=>openModal('guide')));
  all('[data-close]').forEach(b=>b.addEventListener('click',()=>{const wasWelcome=!$('welcome').hidden;const begin=b.classList.contains('guide-done');closeModal();if(begin&&wasWelcome)enter();}));
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented)return;
    if(!modalId)return;if(event.key==='Escape'){closeModal();return;}
    if(event.key==='Tab'){const focus=Array.from($(modalId).querySelectorAll('button:not([disabled]),a,input,select,[tabindex="0"]'));const first=focus[0],last=focus[focus.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
  });
  $('workbench').addEventListener('click',event=>{
    const b=event.target.closest('button');if(!b)return;
    if(b.dataset.form)commit({form:b.dataset.form},true);
    if(b.dataset.tab)showTab(b.dataset.tab);
    if(b.dataset.slot){slot=b.dataset.slot;sync();}
    if(b.dataset.pattern){const patch={};patch[slot]=b.dataset.pattern;commit(patch);renderPatterns();}
    if(b.dataset.layout)commit({layout:b.dataset.layout});
    if(b.dataset.ground)commit({ground:b.dataset.ground},true);
    if(b.dataset.recipe)applyRecipe(b.dataset.recipe);
  });
  all('[data-tab]').forEach(b=>b.addEventListener('keydown',event=>{const keys=['ArrowRight','ArrowLeft','Home','End'];if(keys.indexOf(event.key)<0)return;event.preventDefault();const tabs=all('[data-tab]'),i=tabs.indexOf(b);const next=event.key==='Home'?0:event.key==='End'?3:(i+(event.key==='ArrowRight'?1:3))%4;showTab(tabs[next].dataset.tab);tabs[next].focus();}));
  $('category').addEventListener('change',()=>{page=0;renderPatterns();});$('color').addEventListener('change',()=>{page=0;renderPatterns();});
  $('clearFilters').addEventListener('click',()=>{$('category').value='all';$('color').value='all';page=0;renderPatterns();});
  $('prevPatterns').addEventListener('click',()=>{page--;renderPatterns();$('toolScroll').scrollTop=0;});$('nextPatterns').addEventListener('click',()=>{page++;renderPatterns();$('toolScroll').scrollTop=0;});
  $('theme').addEventListener('change',()=>{recipePage=0;renderRecipes();});$('prevRecipes').addEventListener('click',()=>{recipePage--;renderRecipes();});$('nextRecipes').addEventListener('click',()=>{recipePage++;renderRecipes();});
  [['density','density'],['spacing','gap']].forEach(pair=>{const el=$(pair[0]),key=pair[1];el.addEventListener('input',()=>{if(!sliderBefore)sliderBefore=copy(state);state[key]=+el.value;state.recipeId=null;state.name='自由搭配';if(key==='density')state.turns={};sync();schedule();});el.addEventListener('change',finishSlider);el.addEventListener('blur',finishSlider);});
  $('border').addEventListener('click',()=>commit({border:!state.border},true));$('rotate').addEventListener('click',()=>commit({rotation:(state.rotation+90)%360},true));
  $('undo').addEventListener('click',()=>{finishSlider();if(historyIndex>0){state=copy(history[--historyIndex]);sync();renderPatterns();schedule();persist();}});
  $('inspire').addEventListener('click',()=>{const i=recipes.findIndex(r=>r.id===state.recipeId);applyRecipe(recipes[(i+1)%recipes.length].id);});
  canvas.addEventListener('click',event=>{if(exporting)return;if(!loaded){draw();return;}finishSlider();const r=canvas.getBoundingClientRect(),x=(event.clientX-r.left)/r.width*canvas.width,y=(event.clientY-r.top)/r.height*canvas.height,c=cells.find(c=>x>=c.x&&x<c.x+c.size&&y>=c.y&&y<c.y+c.size);if(!c)return;state.turns[c.key]=((state.turns[c.key]||0)+90)%360;state.recipeId=null;state.name='自由搭配';remember();sync();schedule();});
  canvas.addEventListener('keydown',event=>{if(exporting)return;if(event.key==='Enter'||event.key===' '){event.preventDefault();commit({rotation:(state.rotation+90)%360},true);}});
  $('renderStatus').addEventListener('click',draw);
  $('export').addEventListener('click',async()=>{
    if(!loaded||exporting)return;finishSlider();exporting=true;const controls=all('#workbench button,#workbench select,#workbench input').map(el=>({el:el,disabled:el.disabled}));controls.forEach(c=>c.el.disabled=true);$('export').textContent='正在生成';
    try{await draw();if(!loaded)return;const woven=window.DaijinExperience.weave(canvas);const framed=await renderer.export(canvas);await woven;cardData=framed;mockData=null;try{mockData=window.DaijinMockup.render(canvas,state.form);}catch(error){window.DaijinLastError={stage:'mockup',name:error.name,message:error.message};}selectResult(mockData?'mockup':'card');openModal('result');lastFocus=$('export');}
    catch(error){window.DaijinLastError={stage:'result',name:error.name,message:error.message};status('成品生成未完成 '+(error.message||'请重试'));}
    finally{window.DaijinExperience.stopWeave();exporting=false;controls.forEach(c=>c.el.disabled=c.disabled);$('export').disabled=!loaded;$('export').textContent='织成作品';}
  });
  function selectResult(mode){
    if(mode==='mockup'&&!mockData)mode='card';exportData=mode==='mockup'?mockData:cardData;resultVersion++;
    const preview=$('resultImage');preview.width=exportData.width;preview.height=exportData.height;preview.getContext('2d').drawImage(exportData,0,0);preview.setAttribute('aria-label',mode==='mockup'?'当前纹样的使用效果示意':'带品牌边框与时间的平面作品卡');$('viewMockup').disabled=!mockData;
    $('viewMockup').setAttribute('aria-pressed',String(mode==='mockup'));$('viewCard').setAttribute('aria-pressed',String(mode==='card'));
    $('saveStatus').textContent=saving?'上一张图片正在保存':mode==='mockup'?'使用效果示意 可保存当前图片':'已加入品牌边框与时间';
    $('saveAlbum').disabled=saving;$('saveAlbum').textContent='保存到相册';
  }
  $('viewMockup').addEventListener('click',()=>selectResult('mockup'));
  $('viewCard').addEventListener('click',()=>selectResult('card'));
  $('saveAlbum').addEventListener('click',async()=>{
    if(!exportData||saving)return;saving=true;const token=resultVersion,data=exportData;$('saveAlbum').disabled=true;$('saveStatus').textContent='正在保存';
    try{const encoded=data.toDataURL('image/png');if(!encoded||encoded==='data:,')throw new Error('图片编码未完成 请重试');await platform.saveImage(encoded);if(token===resultVersion){$('saveStatus').textContent='已保存到相册';$('saveAlbum').textContent='已保存';}}
    catch(error){if(token===resultVersion){$('saveStatus').textContent=error&&error.name==='SecurityError'?'当前预览环境限制图片保存 请在小红书小工具内保存':error && error.message?error.message:'保存未完成 请检查相册权限后重试';$('saveAlbum').disabled=false;}}
    finally{saving=false;if(token!==resultVersion){$('saveStatus').textContent='作品已生成 可保存到相册';$('saveAlbum').disabled=false;}}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishSlider();});
  window.DaijinMini={getState:()=>copy(state),patternCount:patterns.length,recipeCount:recipes.length};
})();
