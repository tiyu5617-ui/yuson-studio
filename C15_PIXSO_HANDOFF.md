# eufy C15 · Pixso 编辑式案例集成记录

- 日期：2026-12-17
- 项目：`C:\Users\PC\.codex\worktrees\yuson-phase-optimization\github-release`
- 分支：`codex/work-editorial`
- 修改前基线：`58fb286bdcf082e498c46dad4a8016aafde692b5`
- 回滚标签：`backup/c15-before-pixso-20261217`（指向修改前基线）
- 本次实现提交：`dc67e76886ff375a71569ef91eeda52edbf63e89`
- 本次版本标签：`c15-pixso-editorial-20261217`
- 上线提交：`781ef2b4d85fe6a06aab961fe25ed31b1e7cea82`（合并远端已发布历史；文件树与已测试的 `7d2aaee` 逐字节相同）
- 上线标签：`live/c15-pixso-yuson-site-20261217`
- 首次上线提交：`781ef2b4d85fe6a06aab961fe25ed31b1e7cea82`；后续补充提交：`25875cef68603921106ee853e10b759799c4c95f`（上方产品影片）与 `79fd69f68477fa36040a76999f400f8994e707ad`（移动导航升级，见文末）。
- 状态：**2026-12-17 已按用户授权推送到 `origin/main` 并上线到 <https://yuson.site>；未改域名、服务器或部署配置。**

> **最新修复（2026-12-17）**：后续移动导航改动一度把手机菜单改为不透明浅灰；`321b85e` 已恢复 Git 原实现的半透明模糊层与三主题联动。当前菜单行为见 [MOBILE_MENU_RESTORATION_HANDOFF.md](MOBILE_MENU_RESTORATION_HANDOFF.md)。C15 内容、构图、两段自动播放影片均未回滚。

## 来源与范围

- Pixso 设计源：桌面「割草机」`6:6`（1440×13093）；手机「新手机版」`25:96`（390×7713，含割草机内容的那一张；不是 VISOO 的同名画板 `3:250`）。
- 仅改 eufy C15 页面及其进入整页的共享路由判断；VISOO、其他项目页、项目数据、后台编辑器、服务端 API 均未改。
- 原有两个未跟踪文件 `public/projects/visoo/charging-case-original.webp`、`public/projects/visoo/recording-module-original.webp` 未纳入提交。

## 已实现

### 1. 与 VISOO 相同的沉浸式整页

- `components/c15-editorial-story.tsx` 导出 `C15EditorialPage`，根节点使用 `main#main.visoo-page.c15-page > .visoo-artboard.c15-book`，直接复用 VISOO 的 `.visoo-page`、`.visoo-artboard`、`.visoo-next-link` 基础样式和 `PortfolioHeader` 共享黑色悬浮胶囊。
- `components/portfolio-system.tsx` 新增 `c15Page` / `editorialPage`：C15 与 VISOO 一样不进入 `CaseViewerWindow`，不挂旧 Work 画布、不使用三色窗口按钮/最小化等窗口交互；菜单、主题切换、中文/EN、滚动隐藏并恢复页头、焦点管理仍由原有共享组件处理。
- 从 `/cases` 点击 C15 封面、或从其他站内链接进入，也走整页而非弹窗。
- 移除 `immersive-case.tsx` 中已不可达的旧 C15 窗口分支；MOCA 等其他项目仍进入原窗口。
- C15 项目标题现在是指向 Behance 的 `h1` 链接；页尾沿用 VISOO 的键盘聚焦型 `visoo-next-link`，指向 `NAVOS FX20`。旧窗口内的可见页脚/来源列表不再显示，以保持 VISOO 的页面收尾方式。
- `index.html`、`app/layout.tsx` 的首屏白底 boot 判断包含 `/project/eufy-c15` 与 `/cases/eufy-c15`，避免进入整页前闪黑。

### 2. 与 VISOO 对齐的栅格与字级（1440 / 390 基准）

- 桌面整体以视觉稿 1440 宽等比缩放（`--c15-u: calc(100cqw / 1440)`），与 VISOO 桌面画板的缩放方式一致。
- 桌面宽内容基准：`x=195`、宽 `1040`（即 `x195…1235`）；文字基准与 VISOO 实测一致：标题 `x=340`，导语/正文 `x=720`，四列信息起点 `340 / 589 / 808 / 1057`。
- 桌面排版：项目标题 25px / 900 / 28px；导语 16px / 500 / 20px / `#191b1a`；正文 10px / 400 / 20px / `#646866`；信息标签 12px / 500 / 黑色，信息值 10px / 400 / `#646866`。均沿用站内 OPPO Sans 变量，无新增字体。
- 手机断点沿用 VISOO 的 `max-width: 760px`；手机版是独立构图，不是桌面等比缩小。内容边距为 `48/390` 比例，正文宽 `291/390`；标题 16px / 900 / 1.4，正文 `clamp(15px,4.1cqw,17px)` / 400 / 1.6 / `#646866`，细节 `clamp(13px,3.35cqw,14px)` / 1.55，字号均使用 VISOO 的手机变量范围。
- 手机版信息用 VISOO 的双列网格：客户（左）/设计师（右），年份（左）/贡献（右）；右列文字右对齐。导语式大写标题仅保留在桌面版，手机版直接从项目名进入正文，和 VISOO 移动端的信息层级一致。
- `c15-editorial-story.css` 全部改为 C15 专属规则，复用 `.visoo-*` 公共类与站内字体/颜色，不新增全局设计系统；没有改 `visoo-editorial-page.*` 或任何共享导航 CSS。
- 手机首屏是 Pixso 的深色视觉模组特写，所以在 C15 内用 `data-c15-dark-header` 仅在「手机 + 页面顶部 ≈ 首屏深色区域」把共享页头的品牌标识/菜单加号切为浅色；离开首屏后恢复 VISOO 的黑色 ink。组件、位置、尺寸、点击行为未变，VISOO 页面也不受影响。

### 3. 双语内容

- `lib/c15-original-copy.ts` 新增 `c15EditorialCopy.zh / .en`，覆盖桌面端全部文案；英文是针对现有排版重新整理的对应表达。
- Pixso 中的误植未原样照搬：桌面的 VISOO 标题「打破智能眼镜的形态与续航限制」和手机中的 VISOO 项目名、VISOO 简介/贡献残留均替换为 C15 内容。新的编辑导语为「在约束中，找到更低、更亲和的姿态。」/ “A lower, more approachable stance.”，由现有 C15 项目说明提炼。
- 事实冲突以现有 `lib/c15-original-copy.ts` 中标注来自 Behance 的原始资料为准：年份沿用 **2025**（Pixso 写 2024）；设计团队沿用 **袁健燊、潘柏元、袁永聪、谢梓洋 / Yuan Jianshen, Pan Boyuan, Yuan Yongcong, Xie Ziyang**（Pixso 桌面漏列 Pan Boyuan，手机端为错名）；客户为概念设计；贡献采用原稿的概念开发、工业设计、用户体验、制造量产。
- 中文长段用不可见的 word joiner 保护少量易被拆开的词组，居中短说明用 `text-wrap: balance`，左对齐正文用 `text-wrap: pretty`；英文独立断行，不照搬中文坐标。

### 4. 素材与自动充电视频

- 新素材全部放在 `public/projects/c15/pixso/`，不覆盖旧图，共 20 个高清 WebP + 2 个原始 MP4，约 15.3 MB：
  - `hero-side.webp` ← 6:9；`hero-mobile.webp` ← 25:160
  - `film-product.webp` ← 8:27（poster）；`film-product.mp4` ← 同一层引用的原始动画；`vision-studio.webp` ← 8:25；`research-positioning.webp` ← 8:5
  - `reference-language.webp` ← 8:6；`reference-moodboard.webp` ← 8:7；`sketches-desktop.webp` ← 8:24；`sketches-mobile.webp` ← 25:181；`structure-studies.webp` ← 8:16；`form-studio.webp` ← 6:29
  - `detail-controls.webp` ← 8:26；`detail-vision.webp` ← 25:93；`station-cover.webp` ← 8:31；`station-base.webp` ← 8:32；`station-docked.webp` ← 8:33
  - `field-main.webp` ← 8:45；`field-detail-control.webp` ← 8:43；`field-detail-wheel.webp` ← 8:44
  - 结尾产品肖像改用项目原有的高清 `public/projects/c15-display/eufy-11-13.webp`（与 8:28 相同画面），避免使用 Pixso 导出产生的锯齿；`closing-portrait.webp` 已从新素材目录移除。
- **自动充电是真实视频，不是静帧。** Pixso 的 `25:94` 是「eufy-C15-回桩充电」视频层（桌面/手机引用同一个原始视频），MCP 只能导出截图；从 Pixso 本机缓存取回它引用的原始文件，已核对为 3840×1874、8.55 秒、与节点素材尺寸一致。原始 MP4 原样保存为 `film-docking.mp4`（未重编码），`film-docking.webp` 仅作 poster。
- 原始录制文件含左右黑边、底部录屏控件/Y logo，Pixso 自己的裁剪把有效画面映射为原视频的 `x=319, y=0, w=3248, h=1694`。页面用外层 `figure` 的 `overflow:hidden`、`aspect-ratio:1371/715` 和内层视频 `width:118.2266%; left:-9.82143%; top:0` 完成同样裁切，黑边/水印不进入成品；桌面展示宽 1040，手机 291，均与 VISOO 的内容列一致。
- `<video>` 使用 `autoPlay muted loop playsInline preload="metadata" disablePictureInPicture`，无可见原生控件、无黑边。浏览器实测同源 5178 的 MP4 返回 200 `video/mp4`；桌面/手机自动播放 `paused=false`，1.4 秒内进度正常前进并循环回绕。
- **上方「产品影片」也是真实视频。** 用户指出后重新核对 Pixso DSL：桌面 `8:27` 与手机 `25:169` 为同一个 `VIDEO` 层，引用原片 `60adcac48c6d3f439d086e24ba61d7e6.mp4`（Pixso hash `3a0f2b4e…`，1280×720，5.061995 秒，`originalImageWidth:1280 / originalImageHeight:720`，`imageScaleMode:FILL`）。从 Pixso 本机缓存 `Cache_Data/f_0016fc` 取回完整原始 MP4（1,020,674 字节，sha256 `319A05C9D46E5CD93A46D5E297D6799108BE90E39CF05ACAB7DC59B2BC6EE66B`），原样保存为 `film-product.mp4`。这是独立的第二段视频，不是下方回充视频。逐帧核对为暗色影棚中 C15 的连续运镜：前视→俯视→STOP 按键特写→回到前视，画面干净无录屏 UI/黑边。
- `film-product` 现为 16:9 的 `<video autoPlay muted loop playsInline preload="metadata" poster="…/film-product.webp">`，沿用同一 VISOO 主栏：桌面 `x195/w1040/h585`，手机 `w291/h163.7`；5.06 秒循环。两段影片同时进入视口后均自动播放；浏览器实测均 `paused=false`、进度前进，上方影片跨过 5.06 秒边界回绕，下方跨 8.55 秒边界回绕。
- 追加修正后的全页 QA：桌面/手机 × zh/en 均无 console/page error、无缺失或变形图片（17/15 张静态图全加载）、无文字越界；两段影片均 `muted=true, loop=true, autoplay=true, playsInline=true`。上方产品影片原生尺寸 1280×720，下方回充影片原始尺寸 3840×1874；首版时曾将上方误留为静帧，现已纠正。
- **2026-12-17 16:01** 推送 `25875ce` 后 GitHub Pages run `50005671647` 与 EdgeOne run `50005671664`（attempt 1）均成功；线上更新为 `index-BJifCSh7.js / index-CHGKXqZo.css`，EdgeOne 实际验证两段影片均自动播放。后续 `79fd69f` 的移动导航发布继续保留并复验了这两段视频。

## 验证记录

- 构建：`node scripts/build-preview.mjs` 成功，更新 `dist/client`；5178 返回新的 `index-C0YFymyH.js`（最终构建）与 `index-CAGhxTZr.css`，新素材 URL 均 200。`node scripts/build-pages.mjs` 生产静态构建也成功。仅有既有的大 chunk 提示。
- 浏览器 QA（Chromium，1440×900 / 390×844，zh / en，共 4 组）：无 console/page error、无缺失/未加载图片、无变形、无文字越界；视频 4 组均 `paused=false`、`muted=true`、`loop=true`、`autoplay=true`。截图与原始 metrics 在 DSH 临时目录 `…\yuson-mower-review\v2`，未放入仓库。
- 多宽度：1920、1600、1440、1280、1024、900、844×390、768、760、430、390、360、320；所有被检查的可见文字/图像均无越界、无缺图、无变形，文档无横向滚动。>760 与 VISOO 一样按桌面图版缩放；≤760 用手机图版。实际坐标示例：1440 时标题 x340、导语 x720、宽图 x195/1040；390 时标题 x48、正文 x48、宽图宽291；1920 时按 1.333 倍得到标题 x453.3、宽图 x260/1386.7，与 VISOO 的缩放测量一致。
- 首版时 VISOO 顶部截图修改前后逐字节一致（sha256 前 12 位分别 `d7301b4e715a`、`c11eb075e273`、`b93d94e6b573`、`08f4f5d69373`）；这是 C15 内容上线时的回归记录。之后按新需求更换了全站品牌 Logo 与移动导航，见 [MOBILE_NAVIGATION_HANDOFF.md](MOBILE_NAVIGATION_HANDOFF.md)。
- 首版交互回归通过：桌面共享黑色胶囊（270×39，x585/y16，rgb(11,12,13)）；菜单打开/关闭；主题 gradient→white→gradient；中文→EN→中文及 localStorage；页头滚动隐藏/恢复；手机顶部浅色页头、滚动到白底恢复黑色、回顶恢复浅色；手机旧版菜单玻璃遮罩与 Escape；Work 封面点击进入 C15 整页；MOCA 仍打开旧窗口。手机菜单现已按后续需求更新为无模糊的纸白裁切动画，旧版毛玻璃不再使用。
- `eslint` 只检查本次相关 TSX/TS：0 error，1 个既有 `@next/next/no-img-element` warning（站点本来就原生 img + WebP）。全文件 `portfolio-system.tsx` 等仍有既有 hooks 规则 error，不在本次新增逻辑。
- `tsc --noEmit`：9 个既有错误，全部在未改文件 `components/kobo-study.tsx`、`lib/home-entrance.ts`、`lib/site-content.ts`、`vite.config.ts`；本次改动文件 0 个 TS 错误（构建也通过）。
- `node --test tests/*.test.mjs`：19 项中 18 通过、1 个既有 `portfolio-contract.test.mjs` 失败（Node 原生类型剥离无法解析 `lib/projects.ts` 的无扩展名 `./carebene-story` 导入），与本次改动无关。

## 回滚 / 交接

- 快速恢复到修改前版本：从 `backup/c15-before-pixso-20261217` 新建分支/检出，例如 `git switch -c rollback/c15 backup/c15-before-pixso-20261217`。若当前分支之后已有新提交，优先使用 `git revert --no-edit backup/c15-before-pixso-20261217..c15-pixso-editorial-20261217`，保留历史。
- 代码入口：`components/c15-editorial-story.tsx` → `C15EditorialPage`；样式 `components/c15-editorial-story.css`；内容 `lib/c15-original-copy.ts`；整页分流 `components/portfolio-system.tsx` 的 `c15Page / editorialPage`。
- 后续改 C15 卡片/旧通用内容覆盖时注意：当前 C15 整页正文来自 `c15EditorialCopy`，不走旧的 `editableCasePage` 窗口覆盖；旧 SiteEditor 的 C15 字段不一定影响新页。
- 上线使用仓库原有 `.github/workflows/edgeone.yml`（push main）与 `pages.yml`；没有修改域名、服务器或部署配置。

## 上线记录 · 2026-12-17 15:35（Asia/Shanghai）

- 用户授权上线 `yuson.site` 后，先抓取远端：实际 `origin/main` 为 `bf224df2ebf4ae0424d812c95efbcc34085942a8`，与本地修改前基线 `58fb286` 的文件树完全相同（`315111658b…`），但历史哈希不同。以 `781ef2b` 合并远端历史，用已测试的本地发布树解决重叠冲突；`781ef2b^{tree}` 与 `7d2aaee^{tree}` 相同，`git diff 7d2aaee 781ef2b` 为空。未 force push。
- `git push origin HEAD:refs/heads/main` 成功：远端 `main` `bf224df..781ef2b`。随后再次 fetch 核对 `refs/heads/main = 781ef2b4d85fe6a06aab961fe25ed31b1e7cea82`。
- GitHub Pages：run `50000847955` 成功。
- EdgeOne Makers：run `50000848157` 第一次 attempt 的安装和静态构建均成功，`Trigger production deployment` 对部署钩子的 POST 收到暂时性 `HTTP 522`，工作流标红；站点随后自动更新。15:34 手动重跑同一工作流，attempt 2 于 15:35:35 完成，`Trigger production deployment` 成功。最终线上静态资源：`index-DF_uB3hn.js`、`index-CAGhxTZr.css`。
- 线上真实浏览器验收（Chrome，经系统代理直连 `https://yuson.site/project/eufy-c15`，service worker 禁用）：桌面/手机 × 中文/英文 4 组均 HTTP 200；桌面标题 `x340/y731/25px/900`、宽图 `x195/w1040`；手机标题 `x48/y531/16px/900`、正文 `x48/y604/15.99px`、宽图 `x50/w291`，与本地验收一致。18/16 张可见图片全部成功、无控制台/页面错误、无请求失败、无横向溢出。MP4 请求为 HTTP 206、`video/mp4`、`11855707` 字节；真实域名上为 3840×1874、8.55 秒、`paused=false`、`muted=true`、`loop=true`，桌面进度 `0→3.96s`、手机 `0→2.65s`（不同时间采样）。线上截图中黑边、录屏控件及水印均未进入裁切画面。
- 线上其它路由回归：`/` HTTP 200 进入首页；`/project/visoo` 最终加载 `.visoo-page`、标题 `VISOO — YUSON`、无控制台错误（首次检查仅等待 2.6 秒时资源尚在加载；延长等待至加载完成复核通过）；`/project/moca` 与 `/project/navos-fx20` 仍分别进入原有窗口。
- 上一版生产提交为 `bf224df2ebf4ae0424d812c95efbcc34085942a8`。本次未改部署密钥、未输出任何凭据；访问 GitHub 时仅对当前命令临时设置已存在的本机代理 `127.0.0.1:6234`，未写入 Git 配置。
