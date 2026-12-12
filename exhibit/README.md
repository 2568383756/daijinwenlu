# 傣锦织谱数字展陈

[打开全屏地域图](https://2568383756.github.io/daijinwenlu/#place) · [展陈总览](https://2568383756.github.io/daijinwenlu/#home) · [十三幅图集](https://2568383756.github.io/daijinwenlu/#fig-01) · [下载完整工艺插图 PNG](assets/stages/process.png)

王晶晶、张斯琪的动态可视化设计课程项目。由[逐页策划](https://github.com/2568383756/daijinwenlu/blob/daijin-project-handoff/阶段同步/新网页筹备/傣锦织谱-网页逐页设计策划.md)与[最终数据包](https://github.com/2568383756/daijinwenlu/tree/daijin-project-handoff/阶段同步/数据采集/最终数据包)制作。

| 页面 | 内容 |
| --- | --- |
| 入口、总览 | 从 DJ-GEO-055 的连续菱纹进入 130 幅纹样总览。径线长度表示彩色像素占比，线端标记主色，点击后锁定纹样。 |
| 全屏图集 | 从 `#fig-01` 至 `#fig-13` 单独分享每幅图。目录可跳图，方向键或左右滑动可翻页，手机竖屏采用纵向图版或上下排列图形与图例。 |
| 域、源 | 云南 5 个州市、8 个区县的案例和 2008 至 2026 年的 15 条文献记录。区县与相关事件可以相互跳转。 |
| 艺、织机详解 | 五个阶段、八项操作，实物照片与器材筛选。可拖动和暂停织机演示，对照六件织物的经纬密度、幅宽和总经根数。 |
| 纹、承 | 130 幅纹样原图可以按题材、色系与配色组合筛选。传习图关联 13 位人物、4 个组织方和 4 组培训记录，共 21 条关系。 |
| 织造沿革 | 从两汉到当代的八个时期，按上、下轨分别阅读云南织造背景和傣锦与傣族服饰的记载。 |
| 馆藏织物 | 放大两件织物照片，按同一比例比较长度和幅宽。 |
| 关于 | 项目署名、数据口径及六张 CSV 表的下载入口。 |

## 数据与图像来源

- [织造沿革](https://2568383756.github.io/daijinwenlu/#history)沿用小组的[历史双时间轴](../coursework/history-timeline/)，八个时期按顺序等距排列。早期区域纺织史料列在云南织造轨道。
- [地域案例](https://2568383756.github.io/daijinwenlu/#place)按收录的区县计数。坐标为区县代表点，点击「文献记录」可查原文与坐标来源。实例包括[腾冲帕连织机复用](https://news.sina.cn/2020-09-18/detail-iivhvpwy7349402.d.html)与[昌宁大泺部织户](https://www.yncn.gov.cn/info/3730/8613550.htm)。
- [传习关系](https://2568383756.github.io/daijinwenlu/#people)中，[勐罕、勐养两期培训](https://www.ynich.cn/news/new/1244.html)按合并报道保留“100 余人”，与[大渡岗](https://www.ynich.cn/news/new/1239.html)、[曼洪村](https://www.ynich.cn/news/new/1108.html)等场次分列。
- 实测值见龙博、赵丰、吴子婴、彭婕《云南傣族织锦技艺的调查》，《丝绸》2011 年第 12 期表 1。[中国丝绸博物馆成果目录第 147 条](https://www.chinasilkmuseum.com/xscg/info_28.aspx?itemid=4326) · [论文](https://www.academia.edu/36209356/Investigate_on_the_technique_and_artistry_of_Dai_brocade_in_Yunnan_province)。
- 馆藏图像与尺寸来自云南民族博物馆藏品档案，[德宏织锦](https://www.ynnmuseum.cn/collection-6/show-213.html)和[耿马织锦被面](https://www.ynnmuseum.cn/collection-6/show-214.html)。织造现场照片沿用原站资料。

## 插图与字体

[工序插画总图](assets/stages/process.png)包含五幅操作场景和一幅成品。五个场景可在[插图目录](assets/stages/)逐张取用。人物与工具以黑白灰绘制，每一步的动作焦点使用朱红。这组教学示意使用内置图像生成工具绘制。[创作提示](assets/stages/prompt.txt)

大标题以思源宋体 Heavy 转绘，上半部保留完整笔锋，下半部渐变为方格，主标题内嵌三点朱红。[标题 SVG](assets/headlines/hero.svg) · [透明 PNG](assets/headlines/hero.png) · [各章标题与字体许可](assets/headlines/)

导航与数据标题使用开源字体 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)，字体与许可保存在 [assets/type](assets/type/)。

## 本地运行

在本目录运行 `python -m http.server 8000`，在浏览器打开 `http://localhost:8000/#home`。所有页面和图表都由本目录静态文件提供。推送本目录更新到 main 后，GitHub Actions 发布到 GitHub Pages。
