# 傣锦信息可视化 · 图表案例与动态海报参考

两张展板回答的问题不同。第一张讲一幅傣锦如何织成，读者沿工序带对照材料、工具与经纬组织。第二张讲纹样之间有什么关系，读者从一个题材出发，观察它常用的配色，再查有记录的地域案例和寓意。下表列出可供两张展板借鉴的原作。

## 复合图表案例

| 作品与作者 | 图表类型 | 在傣锦展板上的用法 | 作品出处 |
| --- | --- | --- | --- |
| ![织谱编辑器预览](chart-previews/weave.jpg)<br>**AdaCAD Draft Editor** · Unstable Design Lab | 穿综图、系综图、踏序图与织物组织图 | 第一张可把经纬组织局部放在开口引纬节点旁，帮助读者理解一次穿梭怎样形成一行织纹。 | [AdaCAD 编辑器文档](https://docs.adacad.org/docs/reference/interface/draft_editor/) |
| ![色轮与藏品排列预览](chart-previews/dive.jpg)<br>**Dive into Color** · Olivia Vane，Cooper Hewitt | 色轮与藏品缩略图时间轴 | 第二张可从色相跳到相应纹样原图。项目样本的逐图年代尚缺，缩略图可先按题材分组。 | [作者作品页](https://www.oliviavane.co.uk/dive-into-color) · [博物馆设计记录](https://labs.cooperhewitt.org/2018/making-dive-into-color/) |
| ![通信地图和时间轴预览](chart-previews/letters.jpg)<br>**Mapping the Republic of Letters · RPLVIZ** · 斯坦福大学项目组 | 地理连线图、时间图与通信对象条形图 | 两张展板可用同一事件编号连接时间轴、地点和文献；地点不详的事件保留在时间轴上。 | [项目组报告，附录 B 第 40 页图 1](https://www.neh.gov/sites/default/files/2018-06/stanford_university_data-driven_tools_for_analyzing_relationships_across_time.pdf#page=40) |
| ![藏品阵列和时间轴预览](chart-previews/past-visions.jpg)<br>**Past Visions** · Marian Dörk、Katrin Glinka、Christopher Pietsch，UCLAB | 藏品缩略图阵列与历史时间轴 | 第二张可按年份排列有出处的传习事件，每个节点关联活动图片、村寨和传承人。 | [UCLAB 项目页](https://uclab.fh-potsdam.de/projects/past-visions/) |
| ![集合交集与条形统计预览](chart-previews/upset.jpg)<br>**UpSet / UpSetR** · Alexander Lex 等提出 UpSet；UpSetR 由 Jake R. Conway、Alexander Lex 和 Nils Gehlenborg 开发 | 集合交集点阵、交集数量柱与集合规模条形图 | 第二张可把每幅纹样记录为一组色系，既能看哪几种颜色共同出现，也能比较各色出现的样本数。 | [UpSet 项目与论文](https://upset.app/) |
| ![可框选的散点与条形图预览](chart-previews/seattle.jpg)<br>**Seattle Weather Exploration** · Jake VanderPlas，Vega-Lite | 气泡散点图与联动分类条形图 | 第二张可将样本映射到明度与饱和度坐标，框选一个区间后显示该区间内各类纹样的数量。 | [Vega-Lite 交互原作](https://vega.github.io/vega-lite/examples/interactive_seattle_weather.html) |

## 动态海报参考

| 作品与作者 | 动态形式 | 对应的展板动作 | 原作 |
| --- | --- | --- | --- |
| ![DEMO 车站数字屏](poster-previews/breen-demo-display.jpg)<br>**DEMO Festival** · Fionn Breen | 模块字形沿网格移动，阅读顺序取决于片段出现的位置。 | 第一张的工序带可随梭子逐格展开，在每个节点留出阅读材料、工具和工序说明的时间。 | [作者作品页及影片](https://www.fionnbreen.com/project/demo-festival) · [网格字形局部](poster-previews/breen-demo-grid.jpg) |
| ![Archipel 海报展示](poster-previews/archipel-poster-display.jpg)<br>**Festival Archipel 2020** · We Play Design，Sophie Rubin、Cédric Rossel | 条纹沿形体折转，平面海报与动态影像共享同一组视觉元素。 | 第二张可保持图例和标题位置固定，依次点亮题材、色彩、地域与寓意，便于读者跟随同一样本。 | [工作室作品页及动态展示](https://weplaydesign.ch/works/festival-archipel-2020/) · [动画预览静帧](poster-previews/archipel-motion-preview.jpg) |

## 《傣锦纹录》可沿用的图表

| 原网站图表 | 数据或图形在展板中的位置 | 页面与素材 |
| --- | --- | --- |
| 市县案例点位图 | 第二张展板右上角呈现 5 个市县代表点，可关联有出处的村寨活动。代表点描述案例所在地。 | [原站截图](site/map.png) · [地域溯源](https://daijinwenlu.wang-jingjing.com/#region) |
| 经纬交织结构示意图 | 第一张展板在织机旁放大经纬交错的局部，与穿线、引纬和打纬的器物图相呼应。 | [原站截图](site/loom.png) · [经纬工艺](https://daijinwenlu.wang-jingjing.com/#craft) |
| 题材与主色桑基图 | 第二张展板外环沿用题材与主色两个字段。左上方的配色共现图需要统计同一幅图出现的多种颜色。 | [原站截图](site/sankey.png) · [网站矢量图](../../../website/charts/exports/sankey.svg) · [纹样关系](https://daijinwenlu.wang-jingjing.com/#relations) |

两张原始灰度布局分别画出了工序带与历史时间轴，以及纹样与地域的同心半环。经纬穿梭动图用 13 × 10 个格子表示图谱中的 130 幅纹样，每格对应一个样本，按五类题材着色。[工艺与历史草图](../sketches/草图一_织造工艺与历史沿革.png) · [纹样与地域草图](../sketches/草图二_纹样色彩与地域人文.png) · [经纬穿梭 GIF](../motion/经纬穿梭_纹样题材分布.gif) · [八章图表实例](../../chart-examples/)
