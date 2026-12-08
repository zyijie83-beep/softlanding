# SoftLanding 安落 · Swiss Minimalist

这是 SoftLanding 安落新版中英双语静态官网，依据最新商业计划书整理，采用纯 `HTML / CSS / JavaScript`，无需安装依赖或构建工具。旧版网站仍保留在同级的 `softlanding-info-secretary` 文件夹中。

## 发布到 GitHub Pages

建议为新版单独创建一个 GitHub 仓库，例如 `softlanding-swiss`，这样旧版网站可以继续独立保留。

1. 将本文件夹中的全部内容上传到新仓库根目录，保留 `assets-img` 和 `brand` 文件夹。`brand/dove` 内含浅色背景与深色背景用的英文完整标志。
2. 打开仓库的 **Settings → Pages**。
3. 在 **Build and deployment** 中选择 **Deploy from a branch**，选择发布分支和 **/(root)**。
4. 保存后等待 GitHub Pages 完成发布，地址会显示在 Pages 设置中。

仓库根目录需要保留 `index.html`、`styles.css`、`script.js` 和 `.nojekyll`。不要将这些文件覆盖到旧站所在仓库的根目录；如需共用仓库，应先将新版放入 `docs/` 并将 Pages 发布目录设置为 `/docs`。

## 本地预览

可以用任意静态文件服务器打开 `index.html`。直接双击文件也能查看页面，但浏览器可能限制本地脚本或资源请求。

页面内容仍处于深圳试点筹备阶段，服务、隐私条款和价格均按 BP 标注为计划或试点参考，不代表当前可购买服务。示范月报中的项目与金额均为虚构；家庭座位为后续规划。网页使用的 Unsplash 图片保存在 `assets-img/digital-life-unsplash.jpg`，来源链接保留在页脚。

## 欢迎页与交互

打开首页会先显示全屏品牌欢迎页。点击“探索安落”进入原有官网，点击“先看一份月报”进入示范报告；页脚可重新打开欢迎页。分享带章节锚点的链接（如 `#family` 或 `#report`）可直接进入对应内容。欢迎页与官网共用中英文切换。

动态背景可暂停，并适配系统的“减少动态效果”设置。导航、按钮和月报加入局部毛玻璃效果；不支持背景模糊的浏览器显示实色背景。所有效果均使用本地 CSS、JavaScript 与 SVG，无需额外安装依赖；禁用 JavaScript 时仍可直接阅读官网内容。
