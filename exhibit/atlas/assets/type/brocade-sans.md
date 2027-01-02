# 展陈正文字体

Brocade Sans 和 Brocade Sans Extra 由 Noto Sans SC 简体中文可变字体裁切并重新命名，保留 400 至 700 字重轴。原字体及两个子集遵循 [SIL Open Font License 1.1](brocade-sans-OFL.txt)。

- [Brocade Sans](brocade-sans.woff2) 收录展陈代码、数据和图表实际使用的汉字，以及拉丁字母、数字和常用标点。十个阿拉伯数字等宽，方便读者对齐比较。
- [Brocade Sans Extra](brocade-sans-extra.woff2) 补入 GB 2312 一级汉字中主字体尚未收录的部分。将它列在主字体之后，浏览器只在新增用字时按需加载。

## 更新字体

在仓库根目录安装依赖并运行[裁切脚本](../../../scripts/subset-text-fonts.py)。最后一个参数指向原始的 Noto Sans SC 可变 TTF 文件。

```sh
python -m pip install "fonttools[woff]==4.69.1" "brotli==1.2.1"
python scripts/subset-text-fonts.py path/to/NotoSansSC-VF.ttf
```

本次源字体版本为 2.04，SHA-256 为 `763146584cf0710223441356b4395e279021b0806c196614377a7a0174ae074a`。
