# PPT Cite

Copy short references for research slides from papers, arXiv, GitHub and websites. The popup uses Chinese labels and remembers your last citation format.

**[Download PPT-Cite.zip](https://github.com/hn-yu/ppt-cite/raw/refs/heads/main/PPT-Cite.zip)** · Version 1.2.1

## Install in Brave or Chrome

1. Download and extract the ZIP. Keep the extracted folder on your computer.
2. Open `brave://extensions/` or `chrome://extensions/` and enable Developer mode.
3. Choose **Load unpacked** and select the folder containing `manifest.json`. If you cloned this repository, select `extension/`.
4. Pin PPT Cite. Click it on a page, then paste into your slides.

## 使用方法

下载并解压，打开浏览器扩展管理页，开启开发者模式，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的文件夹。

点击插件图标即可复制引用。选择「简洁引用」或「完整网址」后，插件会记住你的选择。可在弹窗里修改文字，再点击「复制」。

## Data and limitations

PPT Cite reads metadata from the active page on demand and writes the citation to your clipboard. It stores the format preference locally. When an arXiv page or PDF lacks author metadata, the extension may request the corresponding abstract from arxiv.org. Full URLs include query parameters and fragments. Check them before sharing.

Citation quality depends on page metadata. Paste with formatting to retain links in supported applications. To update, replace the extracted files and reload the extension.
