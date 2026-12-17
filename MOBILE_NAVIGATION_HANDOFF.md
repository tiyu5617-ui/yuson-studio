# 移动端精密导航 · 上线记录

- 日期：2026-12-17
- 仓库：`C:\Users\PC\.codex\worktrees\yuson-phase-optimization\github-release`
- 分支：`codex/work-editorial`
- 修改前生产提交：`25875cef68603921106ee853e10b759799c4c95f`
- 本次实现提交：`79fd69f68477fa36040a76999f400f8994e707ad`
- 上线标签：`live/mobile-precision-navigation-20261217`
- 状态：**已推送到 `origin/main`、已上线 <https://yuson.site>；本次未改域名、服务器或部署配置。**

> **后续修复（2026-12-17）**：本文第 3 节记录的固定纸白不透明菜单是本次回归的来源，已由 `321b85e` 恢复为原 `--mobile-menu-tint` 半透明 + `blur(14px)` + 主题联动。当前行为、原因与复验以 [MOBILE_MENU_RESTORATION_HANDOFF.md](MOBILE_MENU_RESTORATION_HANDOFF.md) 为准；九宫格几何/Hover/morph 与文字 stagger 保留不变。

## 范围（按用户后续澄清）

- **桌面端只替换品牌 Logo**。原 hamburger（两条 1px 线）/ Menu 黑胶囊、桌面菜单颜色与动画全部保留；桌面不显示新的九宫格 SVG。实测桌面胶囊仍为 `x585/y16/270×39`，旧菜单图标仍为 `block`（13×9，x603/y31），新移动 SVG 为 `display:none`。
- **手机端**替换右上角“+”、实现九宫格→X 的连续形状变形，并升级手机菜单面板的遮罩展开与文字错峰。
- 改动限定在共享页头、Logo 与移动菜单样式/动效；作品布局、内容、字体、卡片、视频与后端未改。C15、VISOO 中只调整了页头 Logo 在明暗表面的色值变量，避免新黑色 Logo 被旧白色字标的滤镜反向。
- 两个旧的未跟踪 VISOO 原始素材仍未纳入任何提交。

## 1. 品牌 Logo

- 用户上传的原始品牌标归一化副本为 1721×2434 RGBA，纯黑 RGB、带抗锯齿透明边缘；非透明外框（alpha bbox）为 `x610…1141, y1106…1508`，其余 408 万像素均为透明留白。
- 仅按原始 alpha 精确裁掉留白，得到 **531×402 RGBA PNG**：`public/media/yuson-brand-mark.png`，14,327 字节，sha256 `82028e4ee16e397ecf4c126272b29cace85d4ca1dd3b9ee1f95a67922ae3cea7`。没有描摹、缩放重绘、变形或改比例；图形仍是原素材的纯黑像素和原始透明边缘。
- 显示处两处均指向新资产：`components/reference-chrome.tsx` 的共享 `.home-v5-mark` 与非首页 `.reference-header > .reference-mark`。替代旧 `/media/yuson-wordmark.png` 手写签名的使用点；`site-entry` 入场用的旧素材未动（不在顶部导航内）。
- 桌面：`47px` 宽、约 `35.58px` 高，左边 `x=26`、顶 `y=19`（旧字标 91×约32，顶22）。手机：`inline-size: clamp(30px, 8.6vw, 36px)`，位于 `x=20` 的 44px 触摸行内垂直居中。390px 实测图片为 `x20/y17.3125/33.53125×25.375`，宽高比 1.3209 = 531/402；320/430 分别为 30×22.70、36×27.25，均不变形。
- 新素材是**黑色**，旧字标源是白色，因此 `home-v5.css`、`home-mobile.css`、`visoo-editorial-page.css`、`c15-editorial-story.css`、`reference-portfolio.css` 与 `lib/home-theme-breath.ts` 的 Logo 明暗处理已按新素材反转：浅色表面保持原始黑色，深色背景显示反相的白色，双色仍是严格黑白。White 主题、gradient/black 主题、C15 深色首屏、VISOO/C15 白底页头与主题呼吸过渡均已核对。
- 手机纸白菜单打开时，Logo 固定为黑色且尺寸/位置不参与菜单动画；C15 深色首屏关闭时为白、菜单纸白覆盖后转黑，仅颜色随背景对比切换，`x/y/width/height` 不变。

## 2. 九宫格矢量图标（仅手机）

- 参考图九点实测（1254×1254 PNG）：9 个连通域，点直径约 140–145px、中心距横向约193px/纵向约198px；为略受栅格影响的实心圆。网站中用精确等距、等径矢量重建：`viewBox 0 0 24 24`，默认中心 `(4.6|12|19.4, 4.6|12|19.4)`，间距 `7.4`，半径 `2.74`、直径 `5.48`，整体外框宽高20.28；点径/整体≈0.270、间距/点径≈1.35，与参考图实测比例吻合。颜色用 `currentColor` 保持全站纯黑白，而不是参考图的深蓝灰。
- 手机菜单按钮仍是原来 `x=335/y=8/44×44`（390px），SVG 24×24 位于 `x335/y18`；可见圆点的光学中心仍为 `(347,30)`，和旧“+”占位完全一致。
- SVG 由 **5 个 `<circle>` + 4 个圆角 `<rect>`** 构成，全部是同一套可连续变形的矢量；没有用 PNG/GIF 切图，也没有两个静态图标互换。
- 动效 progress 0→1 由 `requestAnimationFrame` 驱动，总时长约400ms；同一常量 `cubic-bezier(0.22,1,0.36,1)` 在 JS 中按 x 反解参数后计算：
  1. **0–100ms 收拢**：全部九点间距由7.4缩到6.66（−10%），点径不变。
  2. **100–400ms 重组（300ms）**：上下左右四个轴心点逐渐缩半径到0；四角点从收拢网格沿各自对角线滑到中间五点的 X 构图；随后四角圆点由圆连续变为沿±45°的圆角胶囊——宽从5.48拉伸到13.081、高从5.48压细到1.3、圆角半径=高/2，同时中心向交叉点靠近；中心点逐渐缩为0。对角胶囊跨过中心重叠，最终融合为两条纤细完整的 X 线（`stroke` 为1.3单位厚，端点圆滑），没有跳帧或替换。
- **Hover**：仅 `(hover:hover) and (pointer:fine)` 生效；九个方向分别沿径向位移 `7.4×0.15=1.11` 单位，中心距7.4→8.51（+15%），单点直径不变；`transform` 过渡200ms，精确缓动。离开自动恢复；菜单打开/过渡中不叠加 hover，回到完整九宫格后才重新响应。
- **连续点击/反向**：每次点击都从当前进度出发，剩余距离决定时长，清除上一次 rAF；在188.9/338.9/572.2ms 连续第二次、第三次、第四次点击的确定性采样中，进度依次从峰值0.333→降至0.125、由0.083→回升至0.541、由0.583→回到0，方向逐次正确反转且无回跳；最终静置0。
- **prefers-reduced-motion: reduce**：JS 的 matchMedia 直接把 progress 置终值（0或1），CSS 下菜单/文字/图元时长为0，hover 规则不生效；实测点击70ms内已到 `p=1.000`、X已是最终两线，关闭立即回0，无补间。

## 3. 手机菜单面板

- 在 `@media (max-width:760px)` 及既有横屏触控规则内，原深色毛玻璃/模糊层已改为现有设计变量的**纯色纸白面** `--home-menu-surface: #e8e8e6`、墨色 `#111`，无 `backdrop-filter`、无阴影/渐变/发光。现有桌面菜单表面本来就是同一色值。
- 默认关闭：`clip-path: inset(0 0 100% 0)`，`opacity` 始终为 **1**，不加透明度切换。打开以550ms遮罩从顶部向下露出，实测 clip bottom inset由100%→0约557ms；背景全时段为rgb(232,232,230)，opacity全时段为字符串1。关闭从当前裁切量反向回100%，约550ms完成。
- 导航文字：关闭态 `opacity:0; translateY(12px)`；打开过渡240ms透明度、300ms位移，均用同一缓动，延迟依次 **80/140/200/260ms**（严格60ms间隔），轻微上移进入。关闭时无错峰延迟，随着面板向上裁切快速退场，图标同时反向恢复圆点。
- 面板打开期间 Logo 盒、菜单按钮盒、SVG盒的坐标/尺寸均与关闭态相同；没有 reflow/jump。Escape 关闭后焦点回到按钮（已验证 `document.activeElement` 为 `.home-v5-menu-toggle`）。
- 菜单内原有“切换背景”、EN/中文切换、社交链接、当前页标识均保留；打开时切换 EN 菜单显示 Home/Works/Journal/About，切换 white 主题后菜单仍开启、Logo仍黑且纸白面保持；无 console/page error。

## 4. 修改文件

- `components/home-v5-navigation.tsx`：纯几何 SVG 组件、rAF 连续状态机、reduced-motion、链接索引延迟；未改链接/路由/菜单 focus trap 业务。
- `components/home-mobile.css`：仅手机新图标显示/旧图标隐藏、hover、纸白裁切面、文字错峰、reduced-motion。
- `components/home-v5.css`、`components/home-mobile.css`、`components/visoo-editorial-page.css`、`components/c15-editorial-story.css`、`lib/home-theme-breath.ts`：新黑色 Logo 的尺寸与明暗色值适配；桌面菜单样式未改。
- `components/reference-chrome.tsx`、`components/reference-portfolio.css`：两处品牌标替换及桌面/非首页尺寸。
- `public/media/yuson-brand-mark.png`：从原素材 alpha 裁切的新 Logo。

## 验证与发布

- `node scripts/build-preview.mjs`：成功；`node scripts/build-pages.mjs --edgeone`：成功，生产产物包含新 Logo 14,327字节、`film-product.mp4` 1,020,674字节与 `film-docking.mp4` 11,855,707字节。产物指纹：`index-wYP5i0Fa.js` / `index-Bmo6sRtw.css`。
- 浏览器实测使用 Microsoft Edge（Chromium，系统 Chrome 后台实例在长会话中连接本地预览不稳定，仅测试工具切换，不影响成品）：手机320/360/390/430，旧图标均隐藏、新SVG 24×24显示、无横向溢出、Logo自然尺寸531×402且无变形；桌面1024/1440/1920旧菜单图标仍显示、新SVG隐藏、胶囊几何不变。
- 真实上线：`git push origin HEAD:refs/heads/main` `25875ce..79fd69f` 成功。EdgeOne run `50009760249` attempt 1 **success**；GitHub Pages run `50009760304` **success**。约16:27线上更新为新指纹 `index-wYP5i0Fa.js / index-Bmo6sRtw.css`，`/media/yuson-brand-mark.png` HTTP200。
- 线上真实域名验收（Edge经代理，直接访问 `https://yuson.site/project/eufy-c15`、`/project/visoo`）：新资源指纹正确；手机Logo `currentSrc=https://yuson.site/media/yuson-brand-mark.png`、natural531×402、closed filter invert(1)白标、纸白菜单打开后黑色；旧图标none/新SVGblock；面板550ms、无backdrop filter、opacity1、底色rgb232；点击后进度从中间0.375到1，链接延迟0.08/0.14/0.2/0.26s；无console error/失败请求。桌面Logo531×402显示、filter none、旧hamburger block新glyph none；VISOO手机closed为黑Logo+九点。两段影片仍在线并 `paused=false,muted=true,loop=true,autoplay=true`，进度前进。
- 本地 `tsc --noEmit`：仍为9个既有错误，均未改文件；本次相关文件0错误。ESLint 新导航逻辑无新增 error（原有 `reference-chrome.tsx` `<a>` 规则与站点既有 inline img warning 保留）；`node --test tests/*.test.mjs` 仍18通过/1既有失败（extensionless `lib/carebene-story` 导入，与本次无关）。
- 细节报告/截图：DSH 临时目录 `…\yuson-mower-review\v2\nav`（含 `morph-contact-sheet.png` 实际捕获的15帧放大检查图、`motion-report.json`、`regression-report.json`）与 `…\v2\live-nav`。均为QA资料，不进仓库。

## 回滚 / 交接

- 仅回退本次移动导航：`git revert 79fd69f68477fa36040a76999f400f8994e707ad`，或从上一生产提交 `25875ce` 新建回退分支；上线前版本仍有完整 C15 整页与两段视频。回滚生产前请先与用户确认；回滚后需重新部署。
- 调色点：新 Logo 为黑图；`home-v5.css` 的默认 filter fallback 是 invert(1)，white主题为none，Visio/C15白底 none，C15深色顶 invert(1)，移动菜单打开时统一 none。以后改主题对标记颜色时先检查这些变量，不要恢复旧白字标的 invert 逻辑。
- 动画调参：`glyph` 常量控制间距/收缩量/线宽/线重/总时长；`precisionEase` 必须保持与 CSS `--home-mobile-precision-ease` 一致。改 SVG 几何后至少复测 p=.25/.375/.5/.625/.875/1 与 reduced-motion、连续点击。
