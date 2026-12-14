export const objects=[
  {code:213, name:'德宏织锦', location:'德宏', length:135,width:28,material:'棉织',note:'深色纵带与朱红细条相间，白色小花分布在条带上。馆方记载，这类织锦过去常用来制作被面。'},
  {code:214, name:'耿马织锦被面',location:'耿马', length:153,width:62,material:'棉、丝交织',note:'白地上以深蓝、灰蓝等色织出菱形回纹，花纹层层相套。这件被面兼具家用与陪嫁的用途。'}
];
export function renderCollection(root){
  root.innerHTML=`<article class="museum">
    <header class="museum-head"><section class="chapter-sign"><span class="sign-mark" aria-hidden="true">藏</span><div><small>COLLECTIONS</small><h1>馆藏织物</h1></div></section><div>云南民族博物馆藏　/　通经断纬织花</div></header>
    <section class="museum-objects" aria-label="选择一件藏品">
      ${objects.map((item,i)=>`<button data-object="${i}" aria-pressed="${!i}"><span>${item.name}</span><small>${item.length} × ${item.width} cm</small></button>`).join('')}
    </section>
    <figure class="museum-figure">
      <button class="museum-zoom" aria-label="放大藏品图像"><img alt=""><span>放大藏品图 ↗</span></button>
      <figcaption>图像来源　云南民族博物馆</figcaption>
    </figure>
    <section class="museum-notes" aria-live="polite"></section>
    <section class="museum-diagram"><header><h2>长宽实尺对照</h2><span>同一比例　/　厘米</span></header>
      ${objects.map((o,i)=>`<button class="size-band" data-object="${i}" aria-pressed="${!i}"><span>${o.location}</span><i style="--l:${o.length/153*100}%;--ratio:${o.length}/${o.width}"></i><small>${o.length} × ${o.width}</small></button>`).join('')}
      <p>耿马这件被面比德宏这件织锦宽 <b>34</b> 厘米。</p>
    </section>
    <dialog class="museum-view"><button type="button" aria-label="关闭大图">关闭 ×</button><img alt=""><p></p></dialog>
  </article>`;
  const host=root.querySelector('.museum'),dialog=host.querySelector('dialog');
  function pick(index){
    const item=objects[index];
    host.querySelectorAll('[data-object]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.object)===index)));
    const img=host.querySelector('.museum-figure img');
    img.src='./assets/collection/museum-'+item.code+'.png';
    img.alt='云南民族博物馆藏 · '+item.name;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) img.animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:340});
    host.querySelector('.museum-notes').innerHTML=`<h2>${item.name}</h2><p class="museum-spec">${item.material}　·　${item.length} × ${item.width} 厘米</p><p>${item.note}</p><a href="https://www.ynnmuseum.cn/collection-6/show-${item.code}.html" target="_blank" rel="noopener">馆方藏品档案 ↗</a>`;
    dialog.querySelector('img').src=img.src;dialog.querySelector('img').alt=img.alt;
    dialog.querySelector('p').textContent=img.alt;
  }
  host.querySelectorAll('[data-object]').forEach(button=>button.onclick=()=>pick(Number(button.dataset.object)));
  host.querySelector('.museum-zoom').onclick=()=>dialog.showModal();
  dialog.onclick=e=>{if(e.target===dialog||e.target.closest('button'))dialog.close();};
  pick(0);
}
