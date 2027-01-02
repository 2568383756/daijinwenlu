// Bespoke 32 × 32 weave diagrams, in the same order as the sixteen product names.
// An unbroken edge, a stepped diamond and a row of tassels share one module.
const patch=(x,y,w,h,paint='currentColor')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+paint+'"/>';
const ink='var(--linen-cotton, #090909)';
const cut=(x,y,w,h)=>patch(x,y,w,h,ink);
const tab=(x,y,n)=>Array.from({length:n},(_,k)=>patch(x+3*k,y,1,k%2?2:3)).join('');
const cloth=(x,y,w,h)=>patch(x,y,w,h,'url(#use-repeat)');
const band=(x,y,w)=>cut(x,y,w,1)+cloth(x,y+1,w,6)+cut(x,y+7,w,1);
const path=d=>'<path d="'+d+'"/>';
const seam=d=>'<path d="'+d+'" fill="'+ink+'"/>';
const lozenge=(x,y)=>'<g transform="translate('+x+' '+y+')">'+seam('M-1-6H1V-4H3V-2H5V0H7V2H5V4H3V6H1V8H-1V6H-3V4H-5V2H-7V0H-5V-2H-3V-4H-1Z')+path('M-1-3H1V-1H3V0H4V2H3V3H1V5H-1V3H-3V2H-4V0H-3V-1H-1Z')+cut(-1,0,2,2)+'</g>';
export const textileDefs='<svg height="0" width="0" aria-hidden="true" style="position:absolute"><defs><pattern id="use-repeat" width="6" height="6" patternUnits="userSpaceOnUse">'+seam('M2 0H4V1H5V2H6V4H5V5H4V6H2V5H1V4H0V2H1V1H2ZM2 2V4H4V2Z').replace('<path ','<path fill-rule="evenodd" ')+'</pattern></defs></svg>';

const glyphs=[
  // 挎包
  path('M9 1H23V3H25V5H27V26H25V28H23V30H9V28H7V26H5V5H7V3H9Z')+
    seam('M11 3H21V5H23V11H21V13H11V11H9V5H11Z')+band(5,17,22)+cut(8,26,16,1),
  // 手帕
  patch(4,4,24,24)+cut(6,6,20,20)+patch(7,7,18,18)+lozenge(16,15)+cut(9,9,2,2)+cut(21,9,2,2)+cut(9,21,2,2)+cut(21,21,2,2),
  // 围巾
  patch(6,6,20,7)+patch(8,13,8,14)+patch(18,13,7,10)+cut(8,8,16,1)+cut(8,11,16,1)+band(8,17,8)+band(18,14,7)+tab(8,27,3)+tab(18,23,3),
  // 新娘盖头
  path('M11 3H21V5H24V8H26V12H27V18H29V26H3V18H5V12H6V8H8V5H11Z')+lozenge(16,10)+band(5,18,22)+tab(4,26,9),
  // 披肩
  path('M3 6H29V22H26V20H24V18H22V20H20V22H18V24H16V26H14V24H12V22H10V20H8V18H6V20H3Z')+
    cut(4,9,24,1)+cloth(4,11,24,6)+tab(3,21,2)+tab(25,22,2)+tab(14,26,2),
  // 头巾
  path('M5 9H8V7H12V5H20V7H24V9H26V20H23V27H19V20H17V24H14V20H5Z')+
    band(5,10,21)+cut(20,24,2,1)+cut(12,7,6,1),
  // 裙带子
  patch(3,7,26,9)+band(3,7,26)+patch(16,16,5,9)+patch(22,16,5,11)+cut(16,19,5,1)+cut(22,23,5,1)+tab(16,25,2)+tab(22,27,2),
  // 挂包
  patch(6,11,20,16)+path('M7 11V8H9V6H11V4H13V2H19V4H21V6H23V8H25V11H23V9H21V7H19V5H13V7H11V9H9V11Z')+
    cut(6,13,20,1)+lozenge(16,19)+tab(6,27,7),
  // 床单
  patch(3,5,26,22)+cloth(4,6,24,4)+cut(3,11,26,1)+cut(3,21,26,1)+cloth(4,23,24,3)+cut(15,15,2,3)+cut(9,15,2,3)+cut(21,15,2,3),
  // 垫褥
  patch(3,9,26,14)+path('M5 7H27V25H5Z')+cut(3,16,26,1)+cut(3,20,26,1)+cloth(6,8,20,7)+cut(6,22,20,1),
  // 枕头
  path('M3 8H6V10H8V9H24V10H26V8H29V12H27V20H29V24H26V22H24V23H8V22H6V24H3V20H5V12H3Z')+
    cut(8,9,1,14)+cut(23,9,1,14)+cloth(10,11,12,10),
  // 门帘
  patch(2,3,28,2)+patch(4,6,11,20)+patch(17,6,11,20)+band(4,14,11)+band(17,14,11)+cut(7,6,1,8)+cut(24,6,1,8)+tab(4,26,4)+tab(17,26,4),
  // 被面
  patch(5,2,22,27)+cut(7,4,18,23)+patch(8,5,16,21)+lozenge(16,14)+cloth(9,6,14,2)+cloth(9,23,14,2),
  // 桌布
  patch(3,11,26,13)+patch(5,9,22,2)+patch(7,7,18,2)+patch(9,5,14,2)+band(3,12,26)+cut(5,22,22,1)+tab(3,24,9),
  // 被单头
  patch(3,8,26,16)+cut(3,10,26,1)+cut(3,21,26,1)+cloth(4,12,24,8)+tab(3,24,9),
  // 佛幡
  patch(5,4,22,2)+patch(14,1,4,3)+patch(10,6,12,21)+cut(10,8,12,1)+cut(10,24,12,1)+cloth(11,10,10,13)+tab(11,27,4)+patch(6,6,1,13)+patch(25,6,1,13)
];
// Two woven details per silhouette: a short weft stripe and a small square knot.
// The selection color is kept on the body of the glyph and on the flow lines.
const details=[
  [5,14,8,21,25], [7,7,7,15,15], [6,9,7,19,21], [5,15,8,15,10],
  [3,7,8,15,21], [8,8,7,19,18], [3,13,7,23,20], [6,11,7,15,19],
  [16,12,10,8,18], [6,17,10,22,21], [9,9,7,23,19], [4,11,7,20,22],
  [8,5,8,15,14], [17,10,8,6,20], [5,8,10,22,21], [5,4,8,15,22]
];
const wefts=['blue','orange','violet','pink'];
export function glyph(index) {
  const [x,y,length,kx,ky]=details[index];
  const thread=offset=>'var(--thread-'+wefts[(index+offset)%wefts.length]+')';
  const inlay=patch(x,y,length,2,thread(0))+patch(kx,ky,3,3,thread(1));
  return '<svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor" shape-rendering="crispEdges">'+glyphs[index]+inlay+'</svg>';
}
