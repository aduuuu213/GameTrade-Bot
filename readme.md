# GameTrade Bot v2.0 官方网站

GameTrade Bot（`www.gd-bot.com`）静态官方网站，部署于 **Cloudflare Pages**，无需任何构建步骤。

## 视觉规范

采用新版 v2.0 自适应界面设计色盘：
- 暖白主画布 `#F6F6F2` + 纯白卡片 `#FFFFFF` + 暖灰描边 `#E3E4DE`
- 主操作亮橙底 `#FF692E` + 墨色字 `#1C1F1C`（白底文字链接与价签使用深橙 `#A33907`）
- 局部焦点区（首屏宣传片剧场、黑金礼遇卡与页脚）使用炭黑 `#1C201F` 与桌面壳深青 `#182D3A`

## 目录结构

```text
├── index.html                 # 官网单页（响应式 PC / 手机自适应）
├── 404.html                   # 新版暖白风格 404 引导页
├── poster.html                # 1080×1920 竖版宣传海报源文件（不收录 SEO）
├── _redirects                 # Cloudflare Pages apex 域名与历史路径重定向规则
├── baidu_verify_*.html        # 百度站长验证文件（配合 functions/ 同名 Pages Function）
├── functions/                 # Cloudflare Pages Functions（百度站长验证响应）
├── css/styles.css             # 零外部框架依赖的原生现代 CSS
├── js/site.js                 # 自适应导航、视频剧场、实时价格计算器与微信号复制
├── images/
│   ├── promo-v2-poster.jpg    # 首屏 16:9 宣传片高清封面
│   └── wechat.png             # 客服微信二维码
├── mp4/
│   └── promo-v2-16x9.mp4      # CF Pages 轻量化 16:9 宣传片（720p30 + faststart）
├── favicon.svg / favicon.png  # 站点图标
├── robots.txt                 # 搜索引擎抓取规则
└── sitemap.xml                # 站点地图
```

## 本地预览与部署

- **本地预览**：任意静态文件服务即可（如 `npx serve .` 或 `python -m http.server 8080`）。
- **线上部署**：推送至绑定 Cloudflare Pages 的 Git 分支自动发布（输出目录设为 `/`、无构建命令）。
