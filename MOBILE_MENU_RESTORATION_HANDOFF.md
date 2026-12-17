# 手机菜单半透明与主题联动 · 事故修复记录

- 日期：2026-12-17
- 分支：`codex/work-editorial`
- 出错版本：`4a5b7c14e2a6f3724662fa53653f4ee841981457`（含 `79fd69f` 的移动导航升级）
- 修复提交：`321b85ebc858354c6dfd6f3cefef9d459a3ff108`
- 上线标签：`live/mobile-menu-restoration-20261217`
- 状态：已发布到 `origin/main` 与 <https://yuson.site>。只恢复手机菜单被意外改掉的半透明公共样式和主题联动，没有回滚九宫格变形、割草机整页、两段视频或 VISOO。

## 根因

之前实现「手机端九宫格 + 面板动效」时，为了让面板看起来是纸白底，我额外做了原任务未要求的视觉替换（全部在 `79fd69f`）：

1. 把 `.home-v5-menu` 的 `background-color: var(--mobile-menu-tint)` 改为固定 `var(--home-menu-surface)`（`#e8e8e6` 不透明浅灰）。
2. 删除了 `-webkit-backdrop-filter: blur(14px)` 与 `backdrop-filter: blur(14px)`。
3. 把打开时继承的 `color: var(--mobile-menu-ink)` 改成固定的 `var(--home-menu-ink)`（`#111`），于是默认/黑主题的白色文字和图标也失效。
4. 固定 `opacity:1` 并覆盖 `--mobile-menu-logo-cutout`，同时强制 `data-open` 时 Logo `filter:none`（黑标），切断了原来的 `--mobile-menu-*` 主题变量与 `playThemeBreath()` 呼吸动画的视觉联动。
5. 原主题变量本身（`components/home-mobile.css` 的 default/white/black 三组）和 `selectTheme/playThemeBreath` 逻辑并没有消失；是菜单不再读取它们，固定底色盖住了主题变化。

## 修复（仅两处源代码）

### `components/home-mobile.css`

恢复原实现参数（对照 `git show 25875ce:components/home-mobile.css`）：

- `background-color: var(--mobile-menu-tint)`；
- `-webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px)`；
- `color: var(--mobile-menu-ink)`；
- 打开时 `.home-v5-navigation[data-open] { color: var(--mobile-menu-ink); }`，让九宫格→X 的 `currentColor` 也按原规则变化；
- 删除 `.home-v5-menu` 上的固定 `opacity:1`，恢复原始关闭 opacity 0 / 打开 opacity 1，并恢复原关闭/打开过渡 `opacity 330ms var(--home-menu-ease)`；
- 删除固定的 `--mobile-menu-logo-cutout: var(--home-menu-surface)`，恢复原 `#252b2d` / `#eee` 主题割片，菜单底部小红书等图标恢复原层次；
- 删除强制打开态 `filter:none` 的 Logo 规则。

保留上一轮已经确认的新功能：九宫格圆形几何/Hover/连续 morph、SVG 文案无障碍、面板550ms `clip-path` 展开及原要求的文字错峰。所以当前 `transition` 是「已批准的 `clip-path 550ms` + 原版的 `opacity 330ms var(--home-menu-ease)`」，不是固定纸白切换。

### `components/visoo-editorial-page.css`

Logo 选择器恢复为原来的条件：

```css
.reference-stage[data-visoo-editorial] > .home-v5-header:not(:has(.home-v5-navigation[data-open])) {
  --home-v5-mark-filter: none;
}
```

新 Logo 是黑色源，适配后的含义是：白底页面关闭态 `none`=黑标；菜单打开后让主题/呼吸变量接管（默认/black/深色遮罩 `invert(1)`=白标，white主题 `none`=黑标）。此前为了纸白菜单而强制的打开态黑标规则已移除。C15 深色首屏的对应规则本来就是 `invert(1)`（显示白标），未改。

其余上一轮为黑色 Logo 适配的过滤变量/`lib/home-theme-breath.ts` 映射保留；这次没有改 JS 组件、主题选择逻辑或其他项目。

## 本地验收（实际 `http://127.0.0.1:5178/`）

- 重新构建并用新进程监听 5178（避免旧预览僵死）；本地加载 `index-CJTN2M2H.js / index-DV1r0HG4.css`。真实 Edge 浏览器从根地址 `/` 和 `/project/visoo` 均验证。

| 主题 | 菜单背景（计算值） | 菜单/链接文字 | 图标 currentColor | Logo filter | 选中 swatch | 底部主题胶囊 |
|---|---|---|---|---|---|---|
| gradient 默认 | `rgba(19, 24, 28, 0.49)` | `rgb(255,255,255)` | `rgb(255,255,255)` | `invert(1)`→白标 | gradient | `rgba(250,250,250,.94)` / 深字 |
| white | `rgba(250, 250, 250, 0.70)` | `rgb(0,0,0)` | `rgb(0,0,0)` | `none`→黑标 | white | `rgb(23,23,23)` / 白字 |
| black | `rgba(16, 17, 19, 0.55)` | `rgb(255,255,255)` | `rgb(255,255,255)` | `invert(1)`→白标 | black | `rgba(250,250,250,.94)` / 深字 |

- 三者 `getComputedStyle(menu).backdropFilter = blur(14px)`；打开态 opacity=1，关闭静置 opacity=0；关闭后 clip 回到 `inset(0px 0px 100%)`，九宫格 progress=0。
- 真实截图（`…\yuson-mower-review\v2\navfix\gradient-open-zh.png`、`white-open-en.png`、`black-open-en.png`）：渐变/黑主题的深色半透明遮罩后可见被模糊的底层人像轮廓；白主题为高亮半透明、同样隐约可见底层；黑白文字与红色当前页标识随表面切换，阴影/渐变/发光均未加入。
- 菜单内真实点击 gradient→white→black→gradient：每步 `documentElement.dataset.homeTheme`、`localStorage['yuson-home-theme']`、`stage[data-theme]` 同步；每次切换都观察到原 `data-home-breath` 与 `.home-theme-breath` canvas 启动，图标/Logo/文字颜色随主题规则更新（过渡中间采样可见 `rgb(90,90,90)`、`rgb(214,214,214)` 等原有颜色补间）。
- 持久化：选 white 重载后根/存储仍 white、打开菜单仍 `rgba(250,250,250,.7)` 黑字；选 black 重载仍 black、打开 `rgba(16,17,19,.55)` 白字。
- 语言：打开状态点 EN 显示 Home/Works/Journal/About；切回中文显示 首页/作品/记录/关于；当前 Works/作品 保持原红色。英文下切三主题背景、图标、Logo 配色均正确。
- 几何稳定：打开前后 Logo 盒 `20,8,33.53125,44`、图标 `335,18,24,24`、按钮 `335,8,44,44` 不变；X 线宽/几何和反向、reduced-motion 照旧通过（连续4次快速点击进度方向 up/down/up/down 正确）。
- 桌面首页1440：原 hamburger `display:block`，新移动SVG none，原桌面菜单 `rgb(232,232,230)`/`rgb(17,17,17)` 未改；打开时旧图标仍原 `matrix(1,0,0,.55...)` 缩放，无桌面回归。
- 新导航代码 lint 仅既有 img warning；tsc 仍原9个既有错误、改动文件0错误；原测试18/19既有失败无新增。

## 上线与线上复验

- `git push origin HEAD:refs/heads/main`：`4a5b7c1..321b85e` 成功。EdgeOne run `50014218283` attempt1 success；GitHub Pages run `50014218385` success。
- yuson.site 约16:52:53更新为 `index-BkInmyRa.js / index-DV1r0HG4.css`（生产 JS hash 与本地 preview 的 `index-CJTN2M2H.js` 因构建模式不同而异，CSS/行为一致）。
- 线上真实域名用 Edge 经本机代理重跑同一整套「三主题打开菜单→切主题→重载记忆→中英文→关闭」验收：**全部通过**；计算值、过渡中间值、breath观察、语言、持久化、稳定盒与本地一致，console/page errors 0。线上截图在 `…\v2\live-restored`，与本地恢复后图片同视觉。未改割草机内容/视频/VISOO 排版。
- QA 临时文件不进仓库；两个原有未跟踪 VISOO 原始素材仍未提交。

## 交接

- 回退这次修复：`git revert 321b85ebc858354c6dfd6f3cefef9d459a3ff108`（会回到不透明灰菜单，不建议）。
- 以后改手机菜单：表面必须继续用 `--mobile-menu-tint / --mobile-menu-ink / --mobile-menu-logo-cutout`，不要写死 `--home-menu-surface/ink` 到手机全屏层；`--home-menu-surface` 只用于桌面下拉。主题变量定义在 `home-mobile.css` 顶部，切换逻辑在 `home-v5-navigation.tsx` 的 `selectTheme` + `lib/home-theme-breath.ts`。
