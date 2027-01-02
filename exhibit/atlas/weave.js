const isDay=()=>document.documentElement.dataset.theme==='light';
// Draw the two yarn directions independently. At every other pick the warp
// rises above the weft, with a fine glint along the raised thread.
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>t*t*(3-2*t);
const motif=new Image();
motif.src='./assets/specimen/55.svg';

function surface(w,h){
  const el=document.createElement('canvas');
  el.width=Math.ceil(w);el.height=Math.ceil(h);
  return el;
}

function cloth(width,height,pitch){
  const step=pitch*2;
  const texture=surface(step,step);
  const g=texture.getContext('2d');
  for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    g.save();
    g.translate(i*pitch,j*pitch);
    if(i===j){g.translate(pitch,0);g.rotate(Math.PI/2);}
    g.fillStyle='#0004';g.fillRect(0,0,pitch,pitch);
    g.fillStyle='#000a';g.fillRect(0,0,pitch,1);
    g.fillStyle=i===j?'#ffffff27':'#ffffff12';
    g.fillRect(0,1,pitch,1);
    g.fillStyle='#0004';g.fillRect(pitch-1,0,1,pitch);
    g.restore();
  }
  const fabric=surface(width,height);
  const c=fabric.getContext('2d');
  c.fillStyle=(isDay()?'#eadac4':'#171717');c.fillRect(0,0,width,height);
  return {fabric,c,finish(){
    c.fillStyle=c.createPattern(texture,'repeat');
    c.fillRect(0,0,width,height);
    return fabric;
  }};
}

function border(c,y,w,h,alpha){
  c.save();
  c.globalAlpha=alpha;
  c.fillStyle='#9b2528';
  for(const side of [y,y+h])c.fillRect(0,side,w,2);
  if(motif.naturalWidth){
    // DJ-GEO-055 repeats at columns 6–104 of the 112-column drawing.
    const tile=surface(112*8,56*8);
    tile.getContext('2d').drawImage(motif,0,0,tile.width,tile.height);
    const n=Math.max(1,Math.round(w/(h*1.84))), unit=w/n;
    c.imageSmoothingEnabled=false;
    for(let j=0;j<n;j++) c.drawImage(tile,6*8,0,99*8,tile.height,Math.round(unit*j),y,Math.round(unit*(j+1))-Math.round(unit*j),h);
  }
  c.restore();
}

function shuttle(c,x,y,len){
  const h=Math.max(5,len*.102);
  c.save();c.translate(x,y);c.scale(len,h);
  c.beginPath();
  c.moveTo(-.5,0);c.lineTo(-.26,-.55);c.lineTo(.25,-.55);c.lineTo(.5,0);
  c.lineTo(.25,.55);c.lineTo(-.26,.55);c.closePath();
  c.fillStyle='#e8dfce';c.fill();
  c.fillStyle='#14100f';c.fillRect(-.25,-.34,.5,.68);
  c.fillStyle='#d53f37';c.fillRect(-.16,-.25,.32,.5);
  c.restore();
}

function threads(c,w,h,unit,reach,beat,opacity){
  c.save();
  c.globalAlpha=opacity;
  for(let x=0,i=0;x<w;x+=unit,i++){
    const length=clamp(reach*1.23-.23*Math.pow(Math.cos(i*.19),2))*h;
    const lift=(i%2?1:-1)*beat;
    c.fillStyle=i%8===0?'#932825':lift>0?(isDay()?'#dbc39f':'#615d57'):(isDay()?'#aa8460':'#33312e');
    c.fillRect(x,0,Math.max(1,unit*.38+lift*.6),length);
    c.fillStyle='#ffffff38';c.fillRect(x,0,1,length);
  }
  c.restore();
}

// A moving shed, one pass of the shuttle and a short beat-up per group of rows.
function weave(c,material,w,h,unit,t,rows){
  const position=clamp(t)*rows;
  const row=Math.floor(position), part=position-row;
  const step=h/rows, y=row*step;
  const travel=ease(clamp(part/.81));
  const end=w*travel;
  const beat=ease(clamp((part-.81)/.19));
  const tip=row%2?w-end:end;
  const edge=y+step;
  c.save();
  if(y>0)c.drawImage(material,0,0,w,Math.ceil(y),0,0,w,Math.ceil(y));
  if(t<1){
    const offset=(1-beat)*Math.min(9,step*.36);
    const from=row%2?tip:0;
    // Each pass lays several very fine picks. Stagger the ends so the
    // advancing edge follows the shuttle instead of revealing a hard rectangle.
    const trailing=(1-travel)*travel*Math.min(w*.4,step*6);
    c.beginPath();
    for(let v=0;v<step+offset;v+=unit){
      const span=end+trailing*(1-v/(step+offset));
      c.rect(row%2?w-span:0,y+v,span,Math.min(unit,step+offset-v));
    }
    c.clip();
    c.drawImage(material,0,offset);
    interlace(c,from,edge+offset-1,end,unit,row);
  }
  c.restore();
  if(t<1)shuttle(c,tip,edge+(1-beat)*Math.min(9,step*.36)-1,Math.min(w*.16,118));
}

// The shuttle pulls the coloured weft alternately over and under the warp.
function interlace(c,x,y,length,unit,row){
  const height=Math.max(2,unit*.8), warp=Math.max(1,unit*.46);
  c.fillStyle='#9e2422';c.fillRect(x,y-height/2,length,height);
  c.fillStyle='#ff7060';c.fillRect(x,y-height/2,length,1);
  const first=Math.ceil((x/unit-(row%2))/2)*2+row%2;
  for(let i=first;i*unit<x+length;i+=2){
    c.fillStyle=i%8===0?'#a94335':(isDay()?'#b79569':'#8f8980');
    c.fillRect(i*unit,y-height/2-1,warp,height+2);
    c.fillStyle='#eee1cd';c.fillRect(i*unit,y-height/2,1,height);
  }
}

let frame,layer;
function clear(){
  cancelAnimationFrame(frame);layer?.remove();layer=null;
}

export function playOpening(container){
  if(reduce.matches)return;
  const wrapper=document.createElement('div');
  wrapper.className='opening-loom';
  wrapper.innerHTML='<canvas aria-hidden="true"></canvas><button type="button">跳过开场　→</button>';
  container.append(wrapper);
  const canvas=wrapper.firstElementChild;
  const title=container.querySelector('.cover-copy img');
  const skip=wrapper.querySelector('button');
  const cover=container.querySelector('.cover-launch');
  cover.inert=true;
  let animation;
  function stop(){
    clearTimeout(timeout);
    cover.inert=false;
    cancelAnimationFrame(animation);
    wrapper.remove();
    window.removeEventListener('hashchange',stop);
    window.removeEventListener('resize',stop);
    document.removeEventListener('keydown',key);
    reduce.removeEventListener('change',stop);
  }
  function key(e){if(e.key==='Escape')stop();}
  skip.onclick=stop;
  window.addEventListener('hashchange',stop);
  window.addEventListener('resize',stop);
  document.addEventListener('keydown',key);
  reduce.addEventListener('change',stop);
  const timeout=setTimeout(stop,5500);
  const start=()=>{
    if(!wrapper.isConnected)return;
    clearTimeout(timeout);
    const box=title.getBoundingClientRect();
    const scale=Math.min(devicePixelRatio,1.6,1800/innerWidth);
    const w=canvas.width=Math.round(innerWidth*scale),h=canvas.height=Math.round(innerHeight*scale);
    const c=canvas.getContext('2d');
    const spacing=Math.max(3,Math.round(Math.max(w/288,scale*3)));
    const band=Math.min(.105*h,.134*w);
    const extent=box.height*scale+band*3.4;
    const y=Math.round(box.top*scale-band*1.7);
    const clothHeight=Math.ceil(extent);
    const piece=cloth(w,clothHeight,spacing);
    border(piece.c,2,w,band,.74);border(piece.c,clothHeight-band-4,w,band,.74);
    piece.c.drawImage(title,box.left*scale,box.top*scale-y,box.width*scale,box.height*scale);
    const material=piece.finish();
    let since;
    function tick(now){
      if(!wrapper.isConnected)return;
      since??=now;
      const t=(now-since)/1000;
      const woven=clamp((t-.38)/2.8);
      c.clearRect(0,0,w,h);
      threads(c,w,h,spacing,ease(clamp(t/.55)),Math.sin(woven*14*Math.PI),.8);
      if(t>=.38){
        c.save();c.translate(0,y);
        weave(c,material,w,clothHeight,spacing,woven,14);
        c.restore();
      }
      wrapper.style.opacity=1-ease(clamp((t-3.38)/.57));
      if(t<3.95)animation=requestAnimationFrame(tick);
      else stop();
    }
    animation=requestAnimationFrame(tick);
  };
  Promise.all([title.decode(),motif.decode().catch(()=>{})]).then(start,stop);
}

// Chapter changes use a shorter pass over the whole viewport. Swap DOM only
// while the woven layer is opaque so previous and new labels never overlap.
export function changeChapter(direction,swap){
  clear();
  if(reduce.matches||document.hidden){swap();return;}
  const scale=Math.min(1,1536/innerWidth);
  const w=Math.round(innerWidth*scale),h=Math.round(innerHeight*scale);
  const unit=Math.max(4,Math.round(w/205));
  const canvas=layer=surface(w,h);
  canvas.className='chapter-loom';
  canvas.setAttribute('aria-hidden','true');
  document.body.append(canvas);
  const c=canvas.getContext('2d');
  const piece=cloth(w,h,unit);
  const band=Math.min(h*.205,w*.18);
  border(piece.c,(h-band)/2,w,band,.81);
  const material=piece.finish();
  if(direction<0){c.translate(0,h);c.scale(1,-1);}
  let since,swapped=false;
  function step(now){
    since??=now;
    const t=(now-since)/990;
    if(!swapped&&t>=.50){swapped=true;swap();}
    if(t>=1||reduce.matches){if(!swapped)swap();clear();return;}
    c.clearRect(0,0,w,h);
    const progress=t<.5?t*2:(1-t)*2;
    threads(c,w,h,unit,clamp(progress*3),Math.sin(progress*8*Math.PI),clamp(progress*4));
    const p=clamp((progress-.09)/.87);
    if(p>0){
      // Many simultaneous picks close like bands of brocade across the stage.
      const zone=Math.ceil(h/10);
      for(let i=0;i<10;i++){
        const y=i*zone;
        const q=ease(clamp((p-.2*y/h)/.8));
        const length=Math.ceil(q*w);
        const x=i%2?w-length:0;
        if(length>0)c.drawImage(material,x,y,length,zone,x,y,length,zone);
        if(q>0&&q<1){
          const tip=i%2?x:length;
          interlace(c,x,y+zone-unit,length,unit,i);
          shuttle(c,tip,y+zone-unit,Math.min(w*.06,70));
        }
      }
    }
    frame=requestAnimationFrame(step);
  }
  frame=requestAnimationFrame(step);
}
