(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const tutorial=$('tutorial'),sheet=$('lessonSheet'),focus=$('lessonFocus');
  const steps=[
    {target:'.form-tabs',title:'先选一方锦面',copy:'方巾适合铺陈 书签适合纵向延展 长卷适合连续纹样 选好形式后再慢慢搭配',tab:'patterns'},
    {target:'.pick-head',title:'为锦面配上花纹',copy:'先选主纹 再选配纹 下方可按类型和颜色寻找纹样 配纹会用于锦边或拼锦',tab:'patterns'},
    {target:'.tool-tabs',title:'让花纹有自己的节奏',copy:'在构图中调整排列与疏密 在配色中选择底色 也可以从方案里选一组喜欢的搭配',tab:'layout'},
    {target:'#export',title:'织成你的第一件作品',copy:'轻点锦面可以旋转单格 满意后点织成作品 看经纬交织 再将作品卡保存到相册',tab:'patterns'}
  ];
  let index=0,tab=null,returnFocus=null,active=false,finishWeave=null;
  function position(){
    if(!active)return;
    const target=document.querySelector(steps[index].target),r=target.getBoundingClientRect();
    focus.style.left=(r.left-3)+'px';focus.style.top=(r.top-3)+'px';focus.style.width=(r.width+6)+'px';focus.style.height=(r.height+6)+'px';
    const top=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--menu-top'))||0;
    const bottom=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-bottom'))||0;
    const h=window.innerHeight,s=sheet.offsetHeight;
    const below=r.bottom+18;
    let y=below+s<h-bottom-12?below:r.top-s-18;
    y=Math.max(top+12,Math.min(y,h-s-bottom-12));sheet.style.top=y+'px';
  }
  function renderLesson(){
    const s=steps[index];tab(s.tab);
    $('lessonCount').textContent='织锦入门 / 0'+(index+1)+' — 04';
    $('lessonTitle').textContent=s.title;$('lessonCopy').textContent=s.copy;
    $('previousLesson').hidden=index===0;$('nextLesson').textContent=index===3?'开始织锦':'下一步';
    position();$('nextLesson').focus();
  }
  function finishLesson(){
    if(!active)return;active=false;tutorial.hidden=true;
    $('workbench').removeAttribute('aria-hidden');window.DaijinPlatform.writeTutorial();
    tab('patterns');if(returnFocus&&!returnFocus.disabled)returnFocus.focus();
  }
  function teach(showTab){
    if(active)return;tab=showTab;index=0;returnFocus=document.activeElement;active=true;
    tutorial.hidden=false;$('workbench').setAttribute('aria-hidden','true');renderLesson();
  }
  $('nextLesson').addEventListener('click',()=>{if(index===3)finishLesson();else{index++;renderLesson();}});
  $('previousLesson').addEventListener('click',()=>{if(index>0){index--;renderLesson();}});
  $('skipLesson').addEventListener('click',finishLesson);
  window.addEventListener('resize',position);
  function trap(event,container){
    if(event.key!=='Tab')return;
    const buttons=Array.from(container.querySelectorAll('button')).filter(b=>!b.hidden&&!b.disabled);
    const first=buttons[0],last=buttons[buttons.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
  document.addEventListener('keydown',event=>{
    if(active){if(event.key==='Escape'){event.preventDefault();finishLesson();}else trap(event,tutorial);}
    if(finishWeave){if(event.key==='Escape'){event.preventDefault();finishWeave();}else trap(event,$('weaving'));}
  });
  // One snapshot supplies both the weaving preview and the final artwork.
  function weave(source){
    if(finishWeave)finishWeave();
    const snapshot=document.createElement('canvas');snapshot.width=source.width;snapshot.height=source.height;snapshot.getContext('2d').drawImage(source,0,0);
    const overlay=$('weaving'),canvas=$('loom'),ctx=canvas.getContext('2d'),stage=$('loomStage');
    if(!ctx||!window.DaijinLoom)return Promise.resolve();
    overlay.hidden=false;$('workbench').setAttribute('aria-hidden','true');$('skipWeave').focus();
    const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration=reduced?0:5000,hold=reduced?120:350;
    let elapsed=0,last=0,raf=0,done=false,phase=-1;
    function fit(){
      const width=Math.max(1,Math.min(stage.clientWidth,stage.clientHeight*600/760));
      canvas.style.width=width+'px';canvas.style.height=(width*760/600)+'px';
    }
    function paint(p){
      window.DaijinLoom.paint(ctx,snapshot,p,reduced?0:elapsed);
      $('weaveProgress').style.width=Math.round(p*100)+'%';
      const next=p<.18?0:p<.65?1:p<1?2:3;
      if(next!==phase){phase=next;$('weavePhase').textContent=['牵经引线','木梭往返','打纬成锦','锦色已成'][phase];}
    }
    return new Promise(resolve=>{
      function finish(){
        if(done)return;done=true;cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange',visibility);window.removeEventListener('resize',fit);
        overlay.hidden=true;$('workbench').removeAttribute('aria-hidden');finishWeave=null;resolve();
      }
      function tick(t){
        if(done)return;
        if(last)elapsed+=Math.min(100,t-last);last=t;
        const p=duration?Math.min(1,elapsed/duration):1;
        try{paint(p);}catch(error){window.DaijinLastError={stage:'weave',name:error.name,message:error.message};finish();return;}
        if(elapsed>=duration+hold)finish();else raf=requestAnimationFrame(tick);
      }
      function visibility(){cancelAnimationFrame(raf);last=0;if(!document.hidden&&!done)raf=requestAnimationFrame(tick);}
      finishWeave=finish;document.addEventListener('visibilitychange',visibility);window.addEventListener('resize',fit);
      fit();
      try{paint(reduced?1:0);}catch(error){window.DaijinLastError={stage:'weave',name:error.name,message:error.message};finish();return;}
      if(!document.hidden)raf=requestAnimationFrame(tick);
    });
  }
  $('skipWeave').addEventListener('click',()=>{if(finishWeave)finishWeave();});
  window.DaijinExperience={checked:false,teach:teach,weave:weave,stopWeave:()=>{if(finishWeave)finishWeave();}};
})();
