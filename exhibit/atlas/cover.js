import {playOpening} from './weave.js';

export function renderCover(root, opening) {
  root.innerHTML=`<section class="atlas-cover">
    <button class="cover-launch" aria-label="进入傣锦织谱展陈">
      <canvas aria-hidden="true"></canvas>
      <span class="cover-copy"><span class="cover-en">Dai Brocade Atlas</span>
        <img src="./assets/headlines/hero.svg?v=dot" alt="傣锦织谱">
        <span class="cover-subject">从织造结构到社会生活</span>
      </span>
      <span class="cover-enter"><i></i>进入展陈 <span aria-hidden="true">→</span></span>
    </button></section>`;
  const button=root.querySelector('.cover-launch');
  button.onclick=()=>{location.hash='home';};
  const canvas=button.querySelector('canvas'),ctx=canvas.getContext('2d');
  const motif=new Image(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, observer;
  // Sample one full repeat of the archived diamond band in consistent canvas units.
  const tileImage=document.createElement('canvas');
  tileImage.width=112*8; tileImage.height=56*8;
  function draw(at) {
    const w=canvas.width,h=canvas.height;
    if(!w||!h)return;
    ctx.fillStyle=document.documentElement.dataset.theme === 'light' ? '#fbf7ee' : '#080808';
    ctx.fillRect(0,0,w,h);
    const margin=w>h ? .315 : .24;
    const band=h*margin;
    const repeat=w>h ? Math.min(.43*w,band*1.6) : band*1.96;
    const tile=2*Math.PI;
    const phase=at*.00032;
    const dx=Math.max(2,Math.round(w/960));
    for(let side=0;side<2;side++){
      ctx.save();
      if(side){ctx.translate(w,h);ctx.rotate(Math.PI);}
      for(let x=0;x<w;x+=dx){
        const t=x/w;
        const curve=Math.cos(t*4.5+.3+Math.sin(phase)*.12);
        const edge=band*(.73+curve*.45-.34*t);
        // Three 33-column motifs make a seamless horizontal repeat.
        const source=8*(6+((x/repeat+.10+side*.29+Math.sin(phase)*.022)%1)*99);
        ctx.globalAlpha=.34+.45*(1+Math.cos(t*tile*1.3+phase*.26))*.5;
        ctx.drawImage(tileImage,source,0,dx*99*8/repeat,tileImage.height,x,edge-band,dx,band);
        ctx.globalAlpha=.24;
        ctx.fillStyle='#dfd6be';ctx.fillRect(x,edge-band,1,band);
        const fringe=band*(.026+.12*Math.pow(Math.abs(Math.sin((x/dx)*.13)),3)+.02*Math.sin(x*.49));
        ctx.fillStyle=x%(dx*19)===0?'#e15442':'#c0ae94';
        ctx.fillRect(x,edge,1,fringe);
        ctx.globalAlpha=.78;ctx.fillStyle='#b83a33';
        ctx.fillRect(x,edge-2,dx,2);
      }
      ctx.restore();
    }
  }
  function resize(){
    const ratio=Math.min(1.6,window.devicePixelRatio||1);
    canvas.width=Math.round(button.clientWidth*ratio);canvas.height=Math.round(button.clientHeight*ratio);
    draw(0);
  }
  function animate(now){
    if(!canvas.isConnected||reduce.matches)return;
    if(now-lastTime>50&&!button.inert){draw(now);lastTime=now;}
    frame=requestAnimationFrame(animate);
  }
  let lastTime=0;
  const stop=()=>{window.removeEventListener('atlas:appearance',resize);cancelAnimationFrame(frame);observer?.disconnect();};
  window.addEventListener("atlas:appearance",resize);
  motif.onload=()=>{
    if(!canvas.isConnected)return;
    tileImage.getContext('2d').drawImage(motif,0,0,tileImage.width,tileImage.height);
    resize();observer=new ResizeObserver(resize);observer.observe(button);
    frame=requestAnimationFrame(animate);
  };
  motif.src='./assets/specimen/55.svg';
  window.addEventListener('hashchange',stop,{once:true});
  if(opening)playOpening(button.parentElement);
}
