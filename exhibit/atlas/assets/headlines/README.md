# 傣锦织谱标题字

[主标题 SVG](hero.svg) · [透明底 PNG（2904 × 648）](hero.png)

主标题和 11 个单字章标以白色像素组成。横向色线从字形左右穿出，竖向色线扣住上、下笔画，右下的朱红方块标记经纬交叉。主标题的下半部分逐行疏开，形成网格。[顶部导航和目录题字](wordmark.svg)加粗了线头，便于在手机上辨识。10 个章节标题与 13 个图表标题沿横竖笔画嵌入五段短色线。

## 取色记录

五种点缀色取自项目的[纹样图像档案](../archive/patterns/)。坐标以原始 PNG 左上角为起点（0, 0），横向向右、纵向向下。色值采用该像素的原始 RGB 值，作为网页配色，和织物的实物测色分开记录。

| 位置 | 颜色 | 纹样档案 | 像素坐标（x, y） |
| --- | --- | --- | --- |
| 右下方块 | 朱红 `#F24F4D` | [DJ-GEO-015](../archive/patterns/DJ-GEO-015.png) | 235, 48 |
| 右侧横线 | 亮蓝 `#47B4F9` | [DJ-GEO-007](../archive/patterns/DJ-GEO-007.png) | 407, 213 |
| 左侧横线 | 橙 `#FE8141` | [DJ-GEO-002](../archive/patterns/DJ-GEO-002.png) | 2, 201 |
| 下缘竖线 | 浅紫 `#B090E3` | [DJ-GEO-034](../archive/patterns/DJ-GEO-034.png) | 184, 225 |
| 上缘竖线 | 桃粉 `#F256A7` | [DJ-GEO-017](../archive/patterns/DJ-GEO-017.png) | 316, 44 |

## 字形与制作

[生成脚本](../../../scripts/loom-titles.py)读取项目随附的 [Fusion Pixel Font 12px 简体中文字体](../type/fusion-pixel-12px-proportional-zh_hans.otf.woff2)，在 11 × 11 方格中提取笔画，并为不同字号调整粗细和字距。SVG 均使用路径，浏览器无需额外安装字体。

在仓库根目录重新生成全部标题和章标。

```sh
python -m pip install "fonttools[woff]" resvg-py
python scripts/loom-titles.py
```

字形源自 [Fusion Pixel Font](https://github.com/TakWolf/fusion-pixel-font)，Copyright (c) 2022, TakWolf。字体使用 [SIL Open Font License 1.1](OFL.txt)，另附[上游字体许可](../type/LICENSES/)。
