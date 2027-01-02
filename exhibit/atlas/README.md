# 傣锦织谱 · 经纬版数字展陈

[织锦开场](https://2568383756.github.io/daijinwenlu/atlas/)　[浅色总览](https://2568383756.github.io/daijinwenlu/atlas/?theme=light#home)　[深色总览](https://2568383756.github.io/daijinwenlu/atlas/?theme=dark#home)　[原版网页](https://2568383756.github.io/daijinwenlu/#home)

新版采用[协作者的五章结构](https://github.com/2568383756/daijinwenlu/tree/dde5990dc9750116414f4138661b16ee1f113161/exhibit)，位于单独的 `exhibit/atlas/` 目录。原站、原分支和原有下载文件继续保留。

在封面或页头选择「浅色」或「深色」，无需重新加载。首次访问使用棉白底、赤陶色页眉和青绿色标记，浅色织造页与 A3 展板共用[彩色工序插图](assets/stages/process-color.png)。暗色保留黑底与白色人物。选择记录在当前浏览器本地，禁用站点存储时仅对本次浏览有效。带 `?theme=light` 或 `?theme=dark` 的链接可指定打开时的外观。选取另一外观会移除指定参数，保留当前章节及筛选条件。

## 五章展陈

| 篇章 | 可以查看的内容 |
| --- | --- |
| [寻锦](https://2568383756.github.io/daijinwenlu/atlas/#place) | 云南双层地图、8 个区县案例及历史沿革 |
| [成锦](https://2568383756.github.io/daijinwenlu/atlas/#craft) | 五道工序、[工具与材料](https://2568383756.github.io/daijinwenlu/atlas/#craft?chart=03)、[织机演示](https://2568383756.github.io/daijinwenlu/atlas/#tool-5) |
| [识纹](https://2568383756.github.io/daijinwenlu/atlas/#pattern) | 色系共现弦图、[红与橙金同现的 27 幅纹样](https://2568383756.github.io/daijinwenlu/atlas/#pattern?index=1&pair=red%2Forange_gold)、[七色几何纹](https://2568383756.github.io/daijinwenlu/atlas/#pattern?id=DJ-GEO-016) |
| [用锦](https://2568383756.github.io/daijinwenlu/atlas/#uses) | 16 种织锦制品的文献出处与[六件馆藏](https://2568383756.github.io/daijinwenlu/atlas/#collection) |
| [传锦](https://2568383756.github.io/daijinwenlu/atlas/#people) | 传习人物、培训纪事、[玉儿甩的档案](https://2568383756.github.io/daijinwenlu/atlas/#people?node=person-yuershuai) |

点击左上角的「傣锦织谱」进入目录。滚轮上下切章，左右方向键浏览章内内容。文字与控件会随视口调整。可在系统中开启减弱动态效果，跳过开场织造动画。

## 资料与实现

使用原有[图像档案](assets/archive/)、[工艺材料](assets/craft/)、[地域与传习记录](assets/region/)和[馆藏图像](assets/collection/)。七个色系反映样本图像的显示色，实物的染料和纱线颜色另需测量。标题采用经纬点阵字，浅色版只切换界面、图例和示意图的颜色，原始档案扫描与馆藏照片保持原色。

项目为原生 ES 模块。可在仓库根目录运行 `python -m http.server 8090 --directory exhibit`，打开 `http://127.0.0.1:8090/atlas/#home`。外观状态在 `appearance.js` 中切换，主配色、示意图配色与导航样式分别在 `linen.css` 和 `appearance.css` 中维护。
