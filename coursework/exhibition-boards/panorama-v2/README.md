# 傣锦织谱 · 黑底彩线三联展板

王晶晶、张斯琪　信息可视化设计

[下载本版 Figma 原生文件](https://github.com/2568383756/daijinwenlu/raw/refs/heads/main/coursework/exhibition-boards/panorama-v2/Daijin-Caixian.fig)　文件中保留了早期草图和长幅版本，黑底彩线版位于最右列。[查看后续织影版](../panorama-v3/)

[三页打印稿](Daijin-Panorama.pdf)　[成锦](01-weaving.png)　[识纹](02-motifs.png)　[用锦](03-uses.png)　[Figma 分层导入包](Figma-Import.zip)　[前版长幅](../panorama/)

![成锦、识纹、用锦三张展板](overview.png)

每张 PNG 为 6240 × 2400 像素。PDF 按每页 520 × 200 毫米嵌入高清图，约 305 ppi，未加出血。三张展板共用纯黑底和米白文字，蓝、橙、紫、青、粉五色沿着织造步骤延伸。纹样样本和织物照片沿用档案配色。

## 成锦 · 织造工艺与历史沿革

从备线染线到织作成锦，五道工序沿彩色纬线依次展开。右边平纹示意图中，竖向棉白条是经线，五种颜色的横条表示相邻的五次引纬。[双轨年表](../../history-timeline/)按八个时期对读云南织造与傣锦史料，间距为版面分段。两汉石寨山织造群像提供云南早期织造的背景，唐宋五色衣一项来自服饰文献。

配套插图可单独取用　[工序人物](illustrations/process.png)　[工具和材料](illustrations/tools.png)　[动作细节](illustrations/actions.png)　[插图制作说明与提示词](illustrations/prompts.md)

## 识纹 · 题材与色彩

[130 幅纹样索引](../motif-index.csv)按建筑、植物、几何、动物、文字从左到右排列。每列记录一幅纹样，题材分区按图样的排版需要分配空间。各类数量以幅数标注为准。

- 外缘短柱给出这幅纹样的色系数。彩格从外向内依次对应红、橙金、黄绿、青、蓝、紫、品红。圆片为该类代表纹样。
- 内侧每根线从一幅纹样连到对应主色。可确定主色的 120 幅中，红 57 幅，蓝 32 幅，合计 74.2%。另有 10 幅未定主色。[五类题材与主色统计](motifs-by-color.csv)
- [明暗散点图](lightness.csv)横轴为每幅图的平均明度 L*，纵轴为明度的标准差。该值越大，图像内的明暗反差越大。每个方点代表一幅图，部分点相互重叠。
- 左侧弦图按同一幅纹样中两种色系的共现次数绘制。色系由[图像显示色](../../second-report/data/00-图像分析方法.json)统计，对应[档案图像](../../../exhibit/assets/archive/patterns/)。

## 用锦 · 生活器用与村寨传习

服饰与随身用品、家用织物、仪式用锦共 16 种。制品在一份资料中出现计一条，共 21 条。每条色带从用途类别经过制品名称，连至记载它的资料。地图标出项目记录的 8 个区县。

[16 种制品对照表](objects-by-source.csv)　[用途汇总](uses-by-source.csv)　[文献摘录与资料索引](../../../exhibit/assets/uses/records.js)　[村寨传习](../../../exhibit/assets/archive/transmission.js)

四份资料分别为[昌宁县卡斯镇织锦记录](https://www.yncn.gov.cn/info/3730/8613550.htm)、[叶娟档案](https://www.ihchina.cn/art/detail/id/3113.html)、[玉儿甩档案](https://www.ynich.cn/men/630.html)和[云南非遗公开课](https://www.ynich.cn/live/view/3491.html)。

### 馆藏图录

| 展板顺序 | 名称与馆藏页 | 馆藏单位 |
| --- | --- | --- |
| 01 | [勐海傣族织锦](https://artsandculture.google.com/asset/jin-fabric-of-dai-people-in-menghai-yunnan/jAHv_SCnuwhwww?hl=zh-cn) | 云南省博物馆 |
| 02 | [孟连傣族五彩条纹织锦筒裙](https://artsandculture.google.com/asset/jin-silk-barrel-skirt-with-multi-color-stripes-of-dai-people-in-menglian-yunnan/5wFu8wpYO-YUVA?hl=zh-cn) | 云南省博物馆 |
| 03 | [西双版纳傣族金丝线织锦筒裙](https://artsandculture.google.com/asset/jin-fabric-barrel-skirt-decorated-with-gold-threads-of-dai-people-in-xishuangbanna-yunnan/bwFNeRv-Zqbl3A?hl=zh-cn) | 云南省博物馆 |
| 04 | [德宏织锦](https://www.ynnmuseum.cn/collection-6/show-213.html) | 云南民族博物馆 |
| 05 | [耿马织锦被面](https://www.ynnmuseum.cn/collection-6/show-214.html) | 云南民族博物馆 |
| 06 | [卍字菱形纹织锦](https://artsandculture.google.com/asset/brocade-with-swastika-and-diamond-shaped-designs/8gHCxVlt-CGHyA?hl=zh-cn) | 中央民族大学民族博物馆 |

馆藏图像用于课程展板的图录对照，部分为织物局部。完整实物与图像出处见各馆的藏品页。

## 在 Figma 中编辑

解压 [Figma-Import.zip](Figma-Import.zip)。在 Figma 桌面版的设计文件中，打开 Plugins → Development → Import plugin from manifest，选择解压目录中的 manifest.json。运行「傣锦织谱 · 长幅三联展板」，插件会在当前页的空白位置新增三个 3120 × 1200 的画板，并选中它们。重复运行会再次新增一组。标题为像素图像，文字、图表、图例和实物图分层放置。字体优先使用 Noto Sans SC 和 IBM Plex Mono。
