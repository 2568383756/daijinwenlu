import { patterns } from './assets/archive/records.js';
import { nodes, links, sources } from './assets/archive/transmission.js';
import { places, events } from './assets/region/records.js';
import { readings, reference } from './assets/craft/readings.js';
import { objects } from './collection.js?v=cutout';

const names={red:'红',orange_gold:'橙金',yellow_green:'黄绿',teal:'青',blue:'蓝',purple:'紫',magenta:'品红',no_stable_color:'未归类'};
const colors=Object.keys(patterns[0].colorShares);
const labels=new Map(nodes.map(n=>[n.id,n.label]));
const urls=new Map(sources.map(s=>[s.id,s.url]));
const pct=x=>Number((x*100).toFixed(4));

export function downloads(root){
  const datasets=[
    ['纹样色彩',['编号','题材','主色系','彩色像素占比(%)','平均明度 L*',...colors.map(c=>names[c]+'占彩色像素(%)')],
     patterns.map(p=>[p.id,p.category,names[p.dominant],pct(p.chromaticPixelRatio),p.meanLightness,...colors.map(c=>pct(p.colorShares[c]))])],
    ['地域案例',['州市','区县','地点','指标','数值','单位','区县代表经度','区县代表纬度','案例','报道来源'],
     places.map(p=>[p.prefecture,p.label,p.site,p.metric[2],p.metric[0],p.metric[1],p.lon,p.lat,p.note,p.evidence.map(s=>s.url).join(' | ')])],
    ['保护与传习',['日期','类型','事件','摘要','发布者','文献','链接'],
     events.map(e=>[e.date,e.kind,e.title,e.summary,e.publisher,e.sourceTitle,e.url])],
    ['传习关系',['节点一','节点二','关系','说明','来源'],
     links.map(e=>[labels.get(e.s),labels.get(e.t),e.label,e.summary,e.sourceIds.map(k=>urls.get(k)).join(' | ')])],
    ['织物实测',['地点','纹样','用途','幅宽(cm)','总经(根)','经密(根/10 cm)','纬密(根/10 cm)','文献','出处'],
     readings.map(r=>[r.place,r.design,r.purpose,r.width,r.ends,r.warp,r.weft,'龙博等《云南傣族织锦技艺的调查》表1，《丝绸》2011年第12期',reference])],
    ['馆藏织物',['名称','地区','材质','长(cm)','宽(cm)','收藏单位','馆藏档案'],
     objects.map(o=>[o.name,o.location,o.material,o.length,o.width,o.museum,o.museumUrl])]
  ];
  const csvCell=value=>'"'+String(value).replaceAll('"','""')+'"';
  datasets.forEach(([title,columns,rows])=>{
    const a=document.createElement('a');
    a.textContent=title+'  ↓';
    a.setAttribute('aria-label','下载'+title+'，'+rows.length+' 条，CSV');
    a.download='傣锦织谱_'+title+'.csv';
    const csv=[columns,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n');
    a.href='data:text/csv;charset=utf-8,'+encodeURIComponent('\ufeff'+csv);
    root.append(a);
  });
  for (const [file,title] of [['archive-order','A1 展板图序'],['color-counts','七色共现']]) {
    const a=document.createElement('a');
    a.textContent=title+'  ↓';
    a.href=new URL('./assets/archive/boards/'+file+'.csv',import.meta.url).href;
    a.download='傣锦织谱_'+title+'.csv';
    root.append(a);
  }
}
