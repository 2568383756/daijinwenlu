(function(){
  'use strict';
  const $=id=>document.getElementById(id),root=$('introStory');
  const scenes=[
    ['一缕线的起点','傣锦是傣族世代相传的织锦技艺\n从整理手中的丝线开始','p01-yarn-preparation.webp','c01-stilt-house.webp','线材准备情境插图'],
    ['把锦色染进线里','纱线浸染 晾干\n为经纬交织备下色彩','p02-yarn-dyeing.webp','c03-foliage.webp','染线情境插图'],
    ['经线铺开 纬线将至','排经上机 理顺线序\n在纵横之间建立织造的秩序','p03-warp-preparation.webp','c04-shuttle-yarn.webp','上机排经情境插图'],
    ['一梭一纬 织出纹样','花纹随着双手渐渐显现\n织锦的经验也在教与学中延续','p04-weaving.webp','c02-elephant.webp','织造情境插图'],
    ['从一方傣锦 到你的锦色','认识经纬与纹样\n现在试着搭配自己的作品','p05-textile-review.webp','c03-foliage.webp','检视成锦情境插图']
  ];
  let running=false,index=0,elapsed=0,last=0,raf=0,paused=false,resolvePlay=null;
  const tracks=Array.from($('storyTracks').children),duration=3600;
  function reduced(){return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function render(){
    const s=scenes[index];root.classList.remove('story-arrive');
    $('storyArt').src='./assets/story/'+s[2];$('storyArt').alt=s[4];$('storyDetail').src='./assets/story/'+s[3];
    $('storyNumber').textContent='0'+(index+1)+' / 经纬成锦';$('storyTitle').textContent=s[0];$('storyText').textContent=s[1];
    $('storyNext').textContent=index===4?'开始搭配':'下一幕';
    tracks.forEach((t,i)=>{t.className=i<index?'complete':i===index?'current':'';t.style.backgroundSize=i<index?'100% 100%':'0% 100%';});
    // Restart the scene's entrance without an extra timer or animation loop.
    void root.offsetWidth;root.classList.add('story-arrive');
  }
  function finish(){
    if(!running)return;running=false;cancelAnimationFrame(raf);root.hidden=true;root.classList.remove('story-arrive');$('welcome').removeAttribute('aria-hidden');
    const done=resolvePlay;resolvePlay=null;if(done)done();
  }
  function next(){if(!running)return;if(index===4){finish();return;}index++;elapsed=0;last=0;render();}
  function tick(now){
    if(!running)return;
    if(last&&!paused)elapsed+=Math.min(100,now-last);last=now;
    if(!paused){tracks[index].style.backgroundSize=Math.min(100,elapsed/duration*100)+'% 100%';if(elapsed>=duration)next();}
    if(running&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  function resumeLoop(){cancelAnimationFrame(raf);last=0;if(running&&!paused&&!document.hidden)raf=requestAnimationFrame(tick);}
  $('storyPause').addEventListener('click',()=>{paused=!paused;$('storyPause').textContent=paused?'继续播放':'暂停阅读';root.classList.toggle('story-paused',paused);resumeLoop();});
  $('storyNext').addEventListener('click',next);$('storySkip').addEventListener('click',finish);
  document.addEventListener('visibilitychange',resumeLoop);
  root.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();finish();}
    if(event.key==='Tab'){
      if(event.shiftKey&&document.activeElement===$('storyPause')){event.preventDefault();$('storySkip').focus();}
      else if(!event.shiftKey&&document.activeElement===$('storySkip')){event.preventDefault();$('storyPause').focus();}
    }
  });
  window.DaijinStory={play:()=>{
    if(running)return Promise.resolve();running=true;index=0;elapsed=0;last=0;paused=!!reduced();root.hidden=false;$('welcome').setAttribute('aria-hidden','true');
    $('storyPause').textContent=paused?'继续播放':'暂停阅读';root.classList.toggle('story-paused',paused);render();$('storyNext').focus();
    return new Promise(resolve=>{resolvePlay=resolve;resumeLoop();});
  }};
})();
