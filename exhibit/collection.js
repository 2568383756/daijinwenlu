const measured=[
  {code:213, name:'德宏织锦', location:'德宏', length:135,width:28,material:'棉织',note:'深色纵带与朱红细条相间，白色小花分布在条带上。馆方记载，这类织锦过去常用来制作被面。'},
  {code:214, name:'耿马织锦被面',location:'耿马', length:153,width:62,material:'棉、丝交织',note:'白地上以深蓝、灰蓝等色织出菱形回纹，花纹层层相套。这件被面兼具家用与陪嫁的用途。'}
];
const catalogue=[["勐海傣族织锦", "https://artsandculture.google.com/asset/jin-fabric-of-dai-people-in-menghai-yunnan/jAHv_SCnuwhwww?hl=zh-cn", "云南省博物馆"], ["孟连傣族五彩条纹织锦筒裙", "https://artsandculture.google.com/asset/jin-silk-barrel-skirt-with-multi-color-stripes-of-dai-people-in-menglian-yunnan/5wFu8wpYO-YUVA?hl=zh-cn", "云南省博物馆"], ["西双版纳傣族金丝线织锦筒裙", "https://artsandculture.google.com/asset/jin-fabric-barrel-skirt-decorated-with-gold-threads-of-dai-people-in-xishuangbanna-yunnan/bwFNeRv-Zqbl3A?hl=zh-cn", "云南省博物馆"], ["德宏织锦", "https://www.ynnmuseum.cn/collection-6/show-213.html", "云南民族博物馆"], ["耿马织锦被面", "https://www.ynnmuseum.cn/collection-6/show-214.html", "云南民族博物馆"], ["卍字菱形纹织锦", "https://artsandculture.google.com/asset/brocade-with-swastika-and-diamond-shaped-designs/8gHCxVlt-CGHyA?hl=zh-cn", "中央民族大学民族博物馆"]];
const additions={
  0:{location:'勐海',short:'勐海织锦',note:'白色流苏旁，成排的动物纹与几何纹交替排列。沿着红色的折线看，两侧的蓝、绿纹带各有不同的重复节奏。'},
  1:{location:'孟连',short:'五彩条纹筒裙',note:'青色素面与多彩条纹相接。深紫色宽带隔开细密的红、蓝、白条纹，裙身的疏密随之变化。'},
  2:{location:'西双版纳',short:'金丝线筒裙',note:'浅色裙身上排列着细密的紫色条纹。深紫色拼接处，一列浅色三角纹沿着边缘展开。'},
  5:{location:'',short:'卍字菱形纹织锦',note:'菱形单元错行排列，中心的卍字纹随底色变化。沿一条斜线看，可以对照红、紫、绿底上的同一组纹样。'}
};
export const objects=catalogue.map(([name,museumUrl,museum],i)=>{
  const record=measured[i-3];
  return {name,museumUrl,museum,short:name,material:'',length:'',width:'',
    ...record||additions[i],image:'./assets/collection/'+(record?'museum-'+record.code+'.png':'board-'+i+'.jpeg')};
});
export function renderCollection(root){
  root.innerHTML=`<article class="museum">
    <header class="museum-head"><section class="chapter-sign"><span class="sign-mark" aria-hidden="true">藏</span><div><small>COLLECTIONS</small><h1>馆藏织物</h1></div></section><div>3 家博物馆　/　6 件藏品</div></header>
    <section class="museum-objects" aria-label="选择一件藏品">
      ${objects.map((item,i)=>`<button data-object="${i}" aria-pressed="${!i}"><img src="${item.image}" data-fabric="${i}" alt=""><span>${item.short}</span><small>${String(i+1).padStart(2,"0")}</small></button>`).join('')}
    </section>
    <figure class="museum-figure">
      <button class="museum-zoom" aria-label="放大藏品图像"><img alt=""><span>放大藏品图 ↗</span></button>
      <figcaption></figcaption>
    </figure>
    <section class="museum-notes" aria-live="polite"></section>
    <section class="museum-diagram"><div class="measured"><header><h2>长宽实尺对照</h2><span>同一比例　/　厘米</span></header>
      ${measured.map((o,i)=>`<button class="size-band" data-object="${i+3}" aria-pressed="${!i}"><span>${o.location}</span><i style="--l:${o.length/153*100}%;--ratio:${o.length}/${o.width}"></i><small>${o.length} × ${o.width}</small></button>`).join('')}
      <p>耿马这件被面比德宏这件织锦宽 <b>34</b> 厘米。</p></div><div class="fabric-details"></div>
    </section>
    <dialog class="museum-view"><button type="button" aria-label="关闭大图">关闭 ×</button><img alt=""><p></p></dialog>
  </article>`;
  const host=root.querySelector('.museum'),dialog=host.querySelector('dialog');
  function pick(index){
    const item=objects[index];
    host.querySelectorAll('[data-object]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.object)===index)));
    const img=host.querySelector('.museum-figure img');
    img.src=item.image;
    img.dataset.fabric=index;
    img.alt=item.museum+'藏 · '+item.name;
    host.querySelector('figcaption').textContent='图像来源　'+item.museum;
    host.querySelector('.measured').hidden=!item.length;
    const details=host.querySelector('.fabric-details');
    details.hidden=!!item.length;
    if(!item.length){
      const other=[5,2,1,4,3,0][index];
      details.innerHTML=`<header><h2>纹样局部对照</h2></header>${[index,other].map(k=>`<button data-compare="${k}" aria-pressed="${index===k}"><img src="./assets/collection/detail-${k}.png" alt=""><span>${objects[k].short}</span></button>`).join('')}`;
      details.querySelectorAll('button').forEach(b=>b.onclick=()=>pick(Number(b.dataset.compare)));
    }
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) img.animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:340});
    host.querySelector('.museum-notes').innerHTML=`<h2>${item.name}</h2>${item.length?`<p class="museum-spec">${item.material}　·　${item.length} × ${item.width} 厘米</p>`:''}<p>${item.note}</p><a href="${item.museumUrl}" target="_blank" rel="noopener">馆方藏品档案 ↗</a>`;
    dialog.querySelector('img').src=img.src;dialog.querySelector('img').alt=img.alt;
    dialog.querySelector('p').textContent=img.alt;
  }
  host.querySelectorAll('[data-object]').forEach(button=>button.onclick=()=>pick(Number(button.dataset.object)));
  host.querySelector('.museum-zoom').onclick=()=>dialog.showModal();
  dialog.onclick=e=>{if(e.target===dialog||e.target.closest('button'))dialog.close();};
  pick(0);
}
