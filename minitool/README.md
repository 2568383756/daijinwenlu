# 傣锦纹录织锦坊

由傣锦纹录网站的互动转译功能迭代而来的小红书小工具。以已有傣锦纹样为素材，选择搭配方案或自由设计锦面，通过木质织机动画查看作品成形，再预览使用效果并保存作品。

当前源码对应 **2026-11-02 木质织机版**。

[下载小红书上传 ZIP](../downloads/daijinwenlu-minitool-wooden-loom.zip)

[可继续编辑的原始文件夹](app/)

[核心流程录屏 75 秒](docs/core-flow-75s.mp4)

[开发与调试说明 PPT（历史版本）](docs/archive/development-and-debugging.pptx)

[本次升级与复测记录](docs/iteration.md)

## 场景与功能

主要场景标签：**图像创作**。适用于傣锦纹样科普和轻量设计体验，也可作为休闲玩法使用。这里记录产品定位，未核验创服后台实际选择的标签。

| 环节 | 功能 |
| --- | --- |
| 开屏入口 | 延续网站封面的纹样主视觉 |
| 傣锦简介 | 使用已有工艺插图说明经纬织造 |
| 分步教学 | 首次进入逐步引导，支持跳过和重新查看 |
| 纹样搭配 | 选择主纹与配纹，按类型或颜色筛选 |
| 构图调整 | 满幅和对镜等排列，调节疏密与间隔，切换底色与锦边 |
| 搭配方案 | 应用现有方案，继续自由调整，可撤销 |
| 作品形制 | 方巾和书签以及长卷，保持各自比例 |
| 织造成品 | 木梭往返，当前纹样逐行织出，线轴取色随作品变化 |
| 成品展示 | 切换使用效果与带品牌边框及时间的作品卡 |
| 保存 | 在小红书容器内调用保存相册能力 |

<img src="docs/screenshots/wooden-loom.png" alt="木质织机动画" width="300"> <img src="docs/screenshots/result.png" alt="成品使用效果" width="300">

## 本地运行

这是 HTML / CSS / JavaScript 静态项目，无需安装 npm 依赖。在仓库根目录运行：

```sh
python -m http.server 8081 --bind 127.0.0.1 --directory minitool/app
```

打开 <http://127.0.0.1:8081>。Windows 也可用 `py` 替代 `python`。

浏览器预览可检查布局和创作流程。相册保存与容器安全区等原生能力需要在小红书环境验证。请通过 HTTP 预览，避免本地文件来源限制影响 Canvas 导出。

## 继续编辑

| 文件 | 作用 |
| --- | --- |
| `app/index.html` | 页面结构和脚本顺序 |
| `app/style.css` | 基础布局与手机适配 |
| `app/app.js` | 搭配状态和成品流程 |
| `app/patterns.js` / `app/recipes.js` | 纹样目录与预设方案 |
| `app/renderer.js` | 锦面绘制与作品卡 |
| `app/loom.js` | 共用木质织机绘制 |
| `app/experience.js` / `app/experience.css` | 分步教学和织造动画 |
| `app/story.js` / `app/story.css` | 进入后的傣锦介绍 |
| `app/mockup.js` | 成品使用效果 |
| `app/platform.js` | 小红书原生能力与兼容处理 |
| `app/assets/` | 本地纹样与插图等资源 |

## 重新打包

在仓库根目录执行：

```sh
python minitool/scripts/package.py
```

新包生成在 `minitool/build/daijinwenlu-minitool.zip`，ZIP 根目录直接包含 `index.html`。脚本会检查入口引用和离线资源路径并校验 ZIP 完整性。当前已核验的上传包另保存在 `downloads/`。

修改后的包仍需按当前小红书规范检查，并依次在创服平台模拟器和 Android / iOS 真机验证。已有记录属于浏览器工程检查和静态检查，不等同平台审核通过或真机验收。

## 发布与版本

- 原网站：<https://daijinwenlu.wang-jingjing.com>
- [小红书已发布版本分享链接](docs/published-link.md)：由项目作者提供，不能据此确认当前 ZIP 已替换线上包
- 录屏沿用此前的75秒文件，包含旧版织机外观
- PPT 保留此前开发说明，木质织机更新以[迭代记录](docs/iteration.md)及当前源码为准

纹样与插图属于项目素材，仓库公开不自动赋予商业使用或再授权许可。
