# 傣锦织谱 · 织影版三联展板

王晶晶、张斯琪　信息可视化设计

[下载 Figma 原生文件](https://github.com/2568383756/daijinwenlu/raw/refs/heads/main/coursework/exhibition-boards/panorama-v3/Daijin-Zhiying.fig)　原生文件包含历次设计，最右列自上而下为织影版《成锦》《识纹》《用锦》。只需本版时，可使用下方的分层导入包。

[展板全览](overview.png)　[三页打印稿](Daijin-Panorama.pdf)　[成锦](01-weaving.png)　[识纹](02-motifs.png)　[用锦](03-uses.png)　[Figma 分层导入包](Figma-Import.zip)　[前版](../panorama-v2/)

![傣锦织谱三联展板](overview.png)

三张横幅均为 3120 × 1200 设计单位。打印稿按每页 520 × 200 毫米排版，使用 6240 × 2400 像素的高清图，约 305 ppi，未加出血。Figma 导入包包含本版的文字、图表及图像图层。

## 色彩与图形

[取色表](palette.csv)逐项列出色值、图像编号、像素坐标与 HSL 数值。样本来自[傣锦纹样档案](../../../exhibit/assets/archive/patterns/)、[德宏织锦](../../../exhibit/assets/collection/museum-213.png)和[勐海傣族织锦](https://artsandculture.google.com/asset/jin-fabric-of-dai-people-in-menghai-yunnan/jAHv_SCnuwhwww?hl=zh-cn)。坐标以各图左上角为原点，从零开始。勐海一项取自馆藏页 512 × 341 像素的缩略图。

按图像中的像素色筛选出七种图表用色与两种中性色。为协调视觉层次，图底、题签与圆形衬底使用混合色和透明度，工艺插图在原始图层上调节饱和度。取样记录反映数字图像的显示色，实物色彩受材质、光照与拍摄条件影响。背景暗纹来自[卷钩菱形纹带](../../../exhibit/assets/specimen/51.svg)。

## 成锦 · 织造工艺与历史沿革

备线与染线、设计图样、制作纹版、配置经纬、织作成锦沿起伏的五色纬线展开。右侧以经纬组织、材料与花本、织作细节说明技术要点。下方[双轨年表](../../history-timeline/)以八个时期对照云南织造和傣锦相关史料，年代分段等距。石寨山织造群像属于两汉云南织造背景。

[工艺图组](../panorama-v2/illustrations/)　[制图说明](../panorama-v2/illustrations/prompts.md)

## 识纹 · 纹样题材与色彩结构

[纹样图谱](../motif-index.csv)依次排列建筑、植物、几何、动物与文字五类题材。扇区为图像和标签预留空间，样本数量以各区标注为准。外层短柱表示色系数，每列彩格对应一幅纹样，圆片展示代表图样。内层连线从各幅纹样延伸到对应主色。

[主色统计](motifs-by-color.csv)中，120 幅主色明确的纹样里，57 幅以红为主，32 幅以蓝为主，二者合计占 74.2%。左侧弦图表示不同色系在同一幅纹样中的共现次数。[明暗散点图](lightness.csv)横轴为平均明度 L*，纵轴为明度标准差。每点对应一幅图像，部分点位相互重叠。[图像分析方法](../../second-report/data/00-图像分析方法.json)

## 用锦 · 织锦用途与技艺传承

主图由随身服饰、家用织物和仪式用锦三个类别展开。色带经过制品名称后延伸至相应记载来源，床单对应叶娟档案、玉儿甩档案与非遗公开课。图中的连线体现文献中的对应关系。

[制品与出处](objects-by-source.csv)　[用途汇总](uses-by-source.csv)　[资料索引](../../../exhibit/assets/uses/records.js)

双层地图以[云南省内的织造案例](locations.csv)为基础。上层柱高表示各州市收录的区县数，下层菱形点标识区县行政中心。柱脚位置依据同一州市所收录区县坐标的平均值确定。省界沿用项目展陈的云南省界数据。

[传习关系图](transmission.csv)中，圆点为人物，菱形为培训活动，方形为组织方。箭头从授艺者指向学艺者。日期和人数对应培训活动，勐罕、勐养两期合并标示。表内同一活动的多条关系共享该活动的参训人数。[人物与传习档案](../../../exhibit/assets/archive/transmission.js)

### 馆藏纹样

六件实物按相同比例的矩形画框展示织物局部。完整实物、藏品名称及馆藏单位见下表。

| 展板顺序 | 名称与馆藏页 | 馆藏单位 |
| --- | --- | --- |
| 01 | [勐海傣族织锦](https://artsandculture.google.com/asset/jin-fabric-of-dai-people-in-menghai-yunnan/jAHv_SCnuwhwww?hl=zh-cn) | 云南省博物馆 |
| 02 | [孟连傣族五彩条纹织锦筒裙](https://artsandculture.google.com/asset/jin-silk-barrel-skirt-with-multi-color-stripes-of-dai-people-in-menglian-yunnan/5wFu8wpYO-YUVA?hl=zh-cn) | 云南省博物馆 |
| 03 | [西双版纳傣族金丝线织锦筒裙](https://artsandculture.google.com/asset/jin-fabric-barrel-skirt-decorated-with-gold-threads-of-dai-people-in-xishuangbanna-yunnan/bwFNeRv-Zqbl3A?hl=zh-cn) | 云南省博物馆 |
| 04 | [德宏织锦](https://www.ynnmuseum.cn/collection-6/show-213.html) | 云南民族博物馆 |
| 05 | [耿马织锦被面](https://www.ynnmuseum.cn/collection-6/show-214.html) | 云南民族博物馆 |
| 06 | [卍字菱形纹织锦](https://artsandculture.google.com/asset/brocade-with-swastika-and-diamond-shaped-designs/8gHCxVlt-CGHyA?hl=zh-cn) | 中央民族大学民族博物馆 |

## 在 Figma 中编辑

解压 [Figma-Import.zip](Figma-Import.zip)。在 Figma 桌面版的设计文件中，打开 Plugins → Development → Import plugin from manifest，选择解压目录中的 manifest.json。运行「傣锦织谱 · 长幅三联展板」，插件会在当前页的空白位置新增三个 3120 × 1200 的画板，并选中它们。重复运行会再次新增一组。标题为像素图像，文字、图表、图例和实物图分层放置。字体优先使用 Noto Sans SC 和 IBM Plex Mono。
