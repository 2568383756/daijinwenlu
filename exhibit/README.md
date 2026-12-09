# 傣锦织谱数字展陈

[打开展陈总览](https://2568383756.github.io/daijinwenlu/#home) · [织造工艺](https://2568383756.github.io/daijinwenlu/#craft) · [下载完整工艺插图 PNG](assets/stages/process.png)

王晶晶、张斯琪的动态可视化设计课程项目。由[逐页策划](https://github.com/2568383756/daijinwenlu/blob/daijin-project-handoff/阶段同步/新网页筹备/傣锦织谱-网页逐页设计策划.md)与[最终数据包](https://github.com/2568383756/daijinwenlu/tree/daijin-project-handoff/阶段同步/数据采集/最终数据包)制作。

| 页面 | 内容 |
| --- | --- |
| 入口、总览 | 几何锦纹转绘、130 幅档案的五类题材、两组共 13 幅可放大的图表 |
| 域、源 | 云南五处地域案例与 2008—2024 年七项保护传习事件 |
| 艺、织机详解 | 五个展示阶段、八项操作，器物和材料筛选，开口、引纬、打纬的结构与动态演示 |
| 纹、承 | 130 幅原图，题材与配色色对筛选，十个节点和十条有出处的传习关系 |
| 关于 | 项目署名、数据口径及资料入口 |

## 插图与字体

[工序插画总图](assets/stages/process.png)包含五幅操作场景和一幅成品。五个场景可在[插图目录](assets/stages/)逐张取用。人物与工具以黑白灰绘制，每一步的动作焦点使用朱红。这组教学示意使用内置图像生成工具绘制。[创作提示](assets/stages/prompt.txt)

大标题以思源宋体 Heavy 转绘，上半部保留完整笔锋，下半部渐变为方格，主标题内嵌三点朱红。[标题 SVG](assets/headlines/hero.svg) · [透明 PNG](assets/headlines/hero.png) · [各章标题与字体许可](assets/headlines/)

导航与数据标题使用开源字体 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)，字体与许可保存在 [assets/type](assets/type/)。

## 本地运行

在本目录运行 `python -m http.server 8000`，在浏览器打开 `http://localhost:8000/#home`。所有页面和图表都由本目录静态文件提供。推送本目录更新到 main 后，GitHub Actions 发布到 GitHub Pages。
