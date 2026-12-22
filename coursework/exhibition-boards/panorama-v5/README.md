# 傣锦织谱 · 锦心版三联展板

王晶晶、张斯琪　信息可视化设计

[展板全览](overview.png)　[三页打印稿](Daijin-Panorama.pdf)　[成锦](01-weaving.png)　[识纹](02-motifs.png)　[用锦](03-uses.png)　[Figma 分层导入包](Figma-Import.zip)　[四款矢量纹样](motifpack/)　[上版 · 纹序版](../panorama-v4/)

![傣锦织谱锦心版三联展板](overview.png)

三张画板均为 3120 × 1200 设计单位，高清图为 6240 × 2400 像素。PDF 每页 520 × 200 毫米，约 305 ppi，未加出血。

## 色彩与图形

八瓣花与双鸟纹分列《识纹》的半圆两侧，卷钩菱纹置于圆心，连续菱纹贯穿三张展板的边缘。[纹样素材](motifpack/)保留四种图案的档案编号和可单独改色的 SVG 路径。背景暗纹取自[卷钩菱形纹带](../../../exhibit/assets/specimen/51.svg)。

[取色表](palette.csv)逐项列出色值、图像编号、像素坐标与 HSL 数值。样本来自[傣锦纹样档案](../../../exhibit/assets/archive/patterns/)、[德宏织锦](../../../exhibit/assets/collection/museum-213.png)和[勐海傣族织锦](https://artsandculture.google.com/asset/jin-fabric-of-dai-people-in-menghai-yunnan/jAHv_SCnuwhwww?hl=zh-cn)。坐标以各图左上角为原点，从零开始。勐海一项取自馆藏页 512 × 341 像素的缩略图。

锦心版沿用纹序版的图像采样值，依据深色底调整明度和饱和度。章节序号和地图重点使用织锦红 `#D66D65`，几何纹样扇区采用同色系渐变。下表列出七个色系在图表中的基准色。

| 红 | 橙金 | 黄绿 | 青 | 蓝 | 紫 | 品红 |
| --- | --- | --- | --- | --- | --- | --- |
| `#DC786F` | `#E4A671` | `#C2C96E` | `#60BDB3` | `#6DAEDA` | `#AF90D6` | `#D9799E` |

## 成锦 · 织造工艺与历史沿革

五道工序从备线与染线开始，依次经过设计图样、制作纹版、配置经纬和织作成锦。上方器具的编号与右侧材料下方的色格均对应工序。下方[双轨年表](../../history-timeline/)分八个时期对照云南织造与傣锦相关史料，各时期等距排列。石寨山织造群像用来说明两汉云南织造背景。

[工艺图组](../panorama-v2/illustrations/)　[制图说明](../panorama-v2/illustrations/prompts.md)

## 识纹 · 纹样题材与色彩结构

[纹样图谱](../motif-index.csv)收录 130 幅纹样。沿半圆从左向右，依次为建筑、植物、几何、动物和文字。每列彩格对应一幅纹样，外圈柱高表示色系数，内圈连线指向主色。14 个圆片等比裁切，展示纹样局部。各扇区按排版需要分配角度，数量见区内标注。

- [题材与主色矩阵](motifs-by-color.csv)按行比较五类题材。小方点表示 0 幅。120 幅纹样主色明确，另有 10 幅列入“未定”。右下方柱状图仅统计主色明确的纹样，柱下按一至七色依次列出对应样本。
- 左侧弦图表示两种色系在同一幅纹样中共同出现的次数。红与橙金在 27 幅纹样中同时出现。
- [明暗散点图](lightness.csv)以平均明度 L* 为横轴、明度标准差为纵轴。每点代表一幅纹样。[图像分析方法](../../second-report/data/00-图像分析方法.json)

## 用锦 · 织锦用途与技艺传承

上方每格代表一种制品，共有随身服饰 8 种、家用织物 7 种、仪式用锦 1 种。桑基图的每条带连接一种制品与一处记载。例如床单见于叶娟档案、玉儿甩档案与非遗公开课。

[制品与出处](objects-by-source.csv)　[用途汇总](uses-by-source.csv)　[资料索引](../../../exhibit/assets/uses/records.js)

双层地图以[云南省内的织造案例](locations.csv)为基础。上层柱高表示各州市收录的区县数，下层菱形点标识区县行政中心。柱脚位置依据同一州市所收录区县坐标的平均值确定。省界沿用项目展陈的云南省界数据。地点标记 A、B、C 分别对应景洪市、勐海县、腾冲市，可与下方传习图对照。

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

解压 [Figma-Import.zip](Figma-Import.zip)，在 Figma 桌面版中打开设计文件，选择 Plugins → Development → Import plugin from manifest，指定解压目录下的 manifest.json。运行「傣锦织谱 · 长幅三联展板」，即可在当前页新增三张画板。同页已有同名画板时，插件会停止导入。

大标题和小标题由[像素字体](../../../exhibit/assets/type/OFL.txt)转换为矢量字形，可编辑节点和填色。正文、图表、图例与实物图分层放置，正文字体优先使用 Noto Sans SC 和 IBM Plex Mono。
