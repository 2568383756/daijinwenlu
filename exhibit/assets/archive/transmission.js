import { nodes as baseNodes, links as baseLinks, sources as baseSources } from './records.js';

export const sources = [
  ...baseSources,
  {id:'T01', title:'西双版纳州文化馆 · 勐罕、勐养两期培训', url:'https://www.ynich.cn/news/new/1244.html'},
  {id:'T02', title:'西双版纳州文化馆 · 大渡岗第三期培训', url:'https://www.ynich.cn/news/new/1239.html'},
  {id:'T03', title:'中国青年报 · 被艺术改变的乡村', url:'https://news.sina.cn/2020-09-18/detail-iivhvpwy7349402.d.html'},
  {id:'T04', title:'腾冲市人民政府 · 五合乡联盟社区', url:'https://www.tengchong.gov.cn/info/23021/5343763.htm'},
  {id:'T05', title:'腾冲市人民政府 · 县级代表性传承人名单', url:'https://www.tengchong.gov.cn/info/25671/5684443.htm'}
];

const revised = {
  'person-yejuan': {summary:'叶娟十一岁随母亲玉腊学织锦，十三岁已能独立完成工序。2009 年成为国家级代表性传承人。2012 年，她受聘为勐罕、勐养两期培训班的学员示范。'},
  'person-mime': {summary:'咪么十岁帮母亲米坎为采棉、搓线，十三岁开始学习纺线、染线与织锦。她能织四十多种床单图案，后来又把技艺教给咪香再。'},
  'org-xishuangbanna-cultural-center': {summary:'2012 年在景洪举办前三期织锦培训，次年与勐遮镇政府在曼洪村联合办班。'},
  'event-manhong-training-2013': {label:'曼洪村培训', date:'2013.03.11—15', attendance:'70', region:'勐海县勐遮镇曼洪村', summary:'玉儿甩带着织锦制品到村里授课。来自各自然村的七十位学员，在七十台织机上练习了五天。'}
};
const nameList = [
  ['person-yuwan','玉晚','景洪市勐罕镇、勐养镇','T01','民间织锦艺人。2012 年 2 至 3 月，参与两期传承人培训的现场示范和操作辅导。'],
  ['person-yudun','玉吨','景洪市勐罕镇、勐养镇','T01','民间织锦艺人。2012 年与叶娟、玉晚等人受邀为前两期培训班学员做织锦示范。'],
  ['person-yuanjian','元尖','景洪市大渡岗乡','T02','2012 年 3 月受聘为第三期培训班授课。她与娥岁、玉温从轧棉开始，带学员练习七道工序。'],
  ['person-esui','娥岁','景洪市大渡岗乡','T02','2012 年 3 月，与元尖、玉温向参加第三期培训的织手示范棉花处理和织造。'],
  ['person-yuwen','玉温','景洪市大渡岗乡','T02','2012 年 3 月参加大渡岗乡的织锦教学。学员中既有姐妹和母女，也有祖孙三代。']
];
export const nodes = [
  ...baseNodes.map(n=>({...n,...revised[n.id]})),
  ...nameList.map(([id,label,region,source,summary])=>({id,label,region,type:'person',sourceIds:[source],summary})),
  {id:'person-baixingxiu',label:'白兴秀',region:'腾冲市五合乡帕连',type:'person',sourceIds:['T03','T05'],summary:'2019 年 11 月，白兴秀受聘为帕连的织锦培训班授课。2025 年 2 月，她入选腾冲第四批县级非遗代表性传承人。'},
  {id:'org-dadugang',label:'大渡岗乡文化广播电视服务中心',type:'organization',summary:'承办 2012 年 3 月在景洪市大渡岗乡举办的第三期传承人培训班。'},
  {id:'org-wuhe',label:'五合乡',type:'organization',summary:'2019 年 11 月，在腾冲帕连组织首期傣族织锦传承培训。',sourceIds:['T03','T04']},
  {id:'event-menghan',label:'勐罕、勐养两期培训',type:'training_event',date:'2012.02.15—03.03',attendance:'100余',region:'景洪市勐罕镇傣族园、勐养镇',summary:'前两期合计一百余人参加，年龄从 26 岁到 84 岁。报道列出的授课者为叶娟、玉腊、玉晚和玉吨。'},
  {id:'event-dadugang',label:'大渡岗第三期培训',type:'training_event',date:'2012.03.06—09',attendance:'30余',region:'景洪市大渡岗乡',summary:'三十余位学员年龄从 17 岁到 77 岁。元尖、娥岁和玉温从轧棉到上机织锦，逐一示范七道工序。'},
  {id:'event-palian',label:'帕连织锦培训',type:'training_event',date:'2019.11',attendance:'15',region:'腾冲市五合乡帕连',sourceIds:['T03','T04'],summary:'白兴秀带十五位当地妇女学织锦。此后，村中七户人家重新用上了闲置多年的十二台织机。'}
];

function instruction(teacher,event,source,summary){
  return {s:teacher,t:event,type:'workshop_teaching',label:'授课示范',summary,sourceIds:[source]};
}
function host(organizer,event,source,label,summary){
  return {s:organizer,t:event,type:'co_organizing',label,summary,sourceIds:[source]};
}
const stateCenter='org-xishuangbanna-cultural-center';
export const links = [
  ...baseLinks,
  ...['person-yula','person-yejuan','person-yuwan','person-yudun'].map(id=>instruction(id,'event-menghan','T01','2012 年景洪前两期织锦培训。')),
  host(stateCenter,'event-menghan','T01','主办','在勐罕、勐养两镇组织教学。'),
  ...['person-yuanjian','person-esui','person-yuwen'].map(id=>instruction(id,'event-dadugang','T02','第三期培训的七道工序示范。')),
  host(stateCenter,'event-dadugang','T02','主办','举办第三期织锦培训。'),
  host('org-dadugang','event-dadugang','T02','承办','负责大渡岗乡的培训组织。'),
  instruction('person-baixingxiu','event-palian','T03','带十五位傣族妇女学习织锦。'),
  host('org-wuhe','event-palian','T03','组织','在帕连组织织锦传承培训。')
];
