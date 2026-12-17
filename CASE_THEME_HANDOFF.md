# 全站案例详情页主题联动

## 范围

案例详情页全部继承现有 `useHomeTheme()` 的 `gradient / white / black` 三态与 `localStorage.yuson-home-theme`，包括：

- 整页编辑型：VISOO、eufy C15、NAVOS 20
- 读者窗口型：DAISCH MOCA、Qinliy、iGame Origo、MOVA Fresh 20、HyperPet、Carebene

没有建立第二套主题状态；主题仍由 `components/home-v5-navigation.tsx` 的既有 `useHomeTheme / selectTheme / playThemeBreath` 驱动。

## 统一规范

- `components/portfolio-system.tsx`：仅在有当前项目详情时把实时主题写到 `.reference-stage[data-case-theme]`。共享 Header、首页/作品/记录/关于、旧导航逻辑均未改写。
- `components/case-theme.css`：唯一新增的案例主题层，只定义语义色与表面变量，以及针对旧硬编码颜色的覆盖。
  - **默认渐变**：整页型用首页原有 `--home-default-gradient` 作固定底图，案例纸面为半透明冷白玻璃层；读者窗口型用同一渐变色调作柔和背景、外壳和内容纸面半透明磨砂，与背后的模糊页景融合。标题/正文使用深墨绿层级 `#172528 / #40575a`。
  - **白色**：保留原有的白纸、浅卡片、深色文字和灰色辅助字，现有布局/排版不变。
  - **黑色**：纸面 `#101112`，读者窗口 `#111314/#141617`，标题 `#ededed/#f0f0ee`，辅助 `#a6adaa/#aab1ae`，分割线、控件和焦点环为低对比半透明中性色/浅薄荷色。窗口标题栏、缩略图索引、语言按钮、页内脚注与链接均适配。
- `components/case-viewer.tsx` + `components/home-v5-navigation.tsx`：导出并复用 `ThemeSwatches`（原有 `selectTheme`、`themes`、`readTheme`），给读者窗口标题栏同一套主题状态入口。`HomePreferences` 原有首页导航实现未改。
  - 桌面：标题栏右侧与语言按钮并列显示三枚色点。
  - 手机：标题栏自动增一行放三枚触控色点，不挤压标题/语言与现有窗口按钮。
- 内容图片、渲染、视频未设任何新滤镜、混合模式、反色或色调处理。原本是作品自身影棚背景的 heroes（VISOO/C15/MOVA/HyperPet/Carebene/Qinliy/Origo 等）保持原背景；暗色舞台与视频自身的黑底保持。MOVA 的 multiply 仅原有实现为保留产品图背景，未改。
- 仅 VISOO 的文本渲染补了语义类 `visoo-copy-run / is-muted`，NAVOS 给既有 credit 小字补 `nvxa-body` 类，用于在主题中正确区分主/辅文字；不改布局和文案。

## 关键细节

- 编辑器类（VISOO/C15/NAVOS）去掉的是纯页面底色，不是图片底色；原有图片/视频构图、尺寸、字体大小、行高、边距、顺序不变。
- 读者窗口的暗/亮表面通过 `--case-paper / --case-reader-*` 等语义变量切换，保留每篇专题原有专属底色（如 MOVA 牙刷的 #f4f4f3 背景和 multiply、Qinliy 米灰、Origo 深灰、HyperPet 灰米、Carebene 浅灰），避免破坏原本的抠像/混合效果。
- 主题按钮使用 `aria-label / title / aria-pressed`；白/黑/渐变芯片与现有首页同源。手机窗口新控件可键盘聚焦并跟随主题过渡；`prefers-reduced-motion` 下案例主题过渡取消。

## 验证（本地 5178）

- 108 个组合：9 个案例 × desktop1440/mobile390 × gradient/white/black × zh/en。全部：主题属性与 localStorage 同步、无控制台错误、无横向溢出、图片/视频无新增 filter、工具栏当前主题选中。0 失败。
- 对九个案例逐页截图检查：首页型三篇全页+多种实际滚动位置的视口，六个窗口型在三主题下从顶部到 25%/50%/75%/100% 的内部滚动位置，手机端逐篇多位置。黑底主/辅文字对比良好；亮色图片保留、只改变周围页面表面。
- 真实交互：MOCA 白→黑点击实时切换并保留同一 dialog/滚动内容；英文切换后仍为黑色；MOCA→Qinliy→返回仍黑色；C15 切黑→NAVOS→MOCA 继承黑色；手机 MOCA 渐变→黑→英文保持；手机 C15 既有菜单半透明白色主题模糊正常、菜单内切黑和切英文保持。全部通过。
- TypeScript：本次修改无新增错误（仅仓库既有 9 个）。现有构建成功。
