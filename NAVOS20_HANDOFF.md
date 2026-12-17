# NAVOS 20 · 新画板上线记录

- 日期：2026-12-17
- 起点：`39bcc07`（手机菜单恢复上线后）
- 范围：把 Pixso「飞行摇杆」桌面稿与「新手机版 摇杆」的 NAVOS 20 内容做成 NAVOS 的整页案例；不改割草机、VISOO、其他项目排版。

## 实现

- 新增 `components/navos-editorial-page.tsx` / `.css`：NAVOS 使用与 VISOO/C15 同族的整页 `visoo-page` 容器、全宽暗色影棚首屏、双语标题/导语/项目信息、编辑式图片章节、桌面 `1040` 内容栏和手机 `291` 内容列的自适应排版。
- `components/portfolio-system.tsx` 将 `navos-fx20` 纳入 `editorialPage`：访问 `/project/navos-fx20` 直接是整页而非旧窗口；从列表点击也走整页，下一项目链接为 DAISCH MOCA。`components/immersive-case.tsx` 移除已不可达的旧 NavosImageStory 分支（旧文件保留）。
- 内容采用项目中已核实的 NAVOS/PXN 飞行外设资料和现有高分辨率素材：暗色双控制器、竞品与设计语言、草图、原型过程、机械细节、握持场景等 16 张编辑图片，全部使用原有已优化 WebP/PNG，不修改旧 NAVOS 文件。
- 暗色首屏上使用 `data-navos-dark-header` 与专用样式让共享 Logo/菜单图标显示为浅色；打开白色主题菜单时恢复主题变量控制，桌面与手机均可用。

## 真实影片

- 用户提供的原始视频 `E:\零感库.library\images\MQ...`（PXN NAVOS FX20 上市影片）与项目已有 `public/projects/navos-fx20/navos-fx20-launch.mp4` **SHA-256 完全一致**：`445C358186DC35AB852CFF3368AE424911666474B93F06D0ECADB7B7E2BD742A`，7,711,986 字节，1280×720，54.984 秒。因此无需重编码或复制第二份。
- 黑色区块不是静态背景：桌面与手机排版均在片头介绍后的主影片位与页面收尾的宽幅影片位嵌入该 MP4；`autoPlay muted loop playsInline preload="metadata"`，使用已有 `editorial/desk.webp` 作 poster。原视频/旧 `navos-image-story.tsx` 仍保留。

## 验证

- `node scripts/build-preview.mjs`、`node scripts/build-pages.mjs --edgeone` 成功；TypeScript 新文件0错误（项目仍仅原有9个错误）。
- 本地 `http://127.0.0.1:5178/project/navos-fx20`，Edge 实测桌面1440与手机390 × 中英文：无旧窗口、无横向溢出、16张图全部加载、两处视频均 `paused=false, muted=true, loop=true, autoplay=true`、时长54.98秒且进度前进；console/page errors 0。
- 本记录为发布前本地验收；最终上线状态以仓库 main 提交及 CI 为准。
