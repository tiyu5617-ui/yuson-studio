# YUSON 案例编辑与回退记录

发布前基线为 `9fa57e0ccb671a6333f2e931dde0ff57076801d0`。需要单独撤销本批更新时，在最新 main 上对本次提交执行 git revert，复核差异后推送，由现有 EdgeOne 流程重新部署。保留基线中的 NAVOS 和公共页脚。

## 维护方式

- Pixso 当前文件里按以下画板名称或节点 ID 定位。Desktop 为 1440 宽，Mobile 为 390 宽。两版均为中文浅色主题，正文和来源为独立文本，视频为封面及播放标记，页脚使用共用组件。导航由网页公共组件负责。
- 网页文案、署名、出处、顺序、媒体和焦点位于 `lib/remaining-case-editions.ts`。文案数组依次为中、英。结构和响应式规则分别在 `components/case-edition.tsx` 与 `components/case-edition.css`。修改设计时用表中节点对应章节，更新两种语言和相应的 ratio、mobileRatio、position、mobilePosition、fit。保留网页原图，避免把画板或其预裁切图当作网页素材。
- 以下节点顺序与每组 DOM 的 img、video、h1、h2、p、a 对应。媒体路径相对于 public，视频附实际播放地址。Pixso 改动需按此映射同步代码并复核双端，表格本身不会自动发布。
- 复核命令为 `node scripts/build-pages.mjs --edgeone`。检查 /project/ 下各路由的直达、语言、视频、返回和页脚，使用现有 GitHub main 工作流发布。动画变量位于 reference-portfolio.css，图片和段落共用 visoo-scroll-reveal.ts，视频可见性逻辑在 use-viewport-video.ts。

## 资料边界

Origo 的项目共同发布者身份与个人设计分工分开记录。早期上盖图取自项目二维方案。MOVA 仅把 NEO 团队署名归入个人经历，Vision AI 为同系列对照。刷头图来自原渲染。HyperPet 只保留工作室署名，结合开盖与取盆渲染叙述。Carebene 结合 2024 年需求、草图、模型和实拍，未认领机构发明或单项个人分工。各项外部依据见下表来源链接和网页署名。

## iGame M16 Origo / Desktop · 74:894

`/project/origo/` · 1440 × 5698.2

| Pixso 章节 | 子图层 | 媒体与来源 |
| --- | --- | --- |
| 74:895 首图 | 74:896 | 74:896 `/projects/origo/hero-banner.webp` |
| 74:897 项目介绍 | 74:898 · 74:899 · 74:900 · 74:901 |  |
| 74:902 Origo 产品影片 | 74:903 · 74:904 | 74:903 `/projects/origo/film-poster.webp` / `/projects/origo/colorful-laptop-video-h264.mp4` |
| 74:906 合上以后也能辨认 | 74:907 · 74:908 · 74:909 | 74:907 `/projects/origo/lid-orbit.webp` |
| 74:910 早期二维提案中的上盖、显示面与键盘 | 74:911 | 74:911 `/projects/origo/early-orbit-study.webp` |
| 74:912 把复杂的细节留在后缘 | 74:913 · 74:914 · 74:915 · 74:916 | 74:913 `/projects/origo/rear-architecture.webp`<br>74:914 `/projects/origo/light-bar-film-still.webp` |
| 74:917 转轴及侧边倒角特写 / 键盘灯光方案 | 74:918 · 74:919 | 74:918 `/projects/origo/hinge-detail.webp`<br>74:919 `/projects/origo/keyboard-backlight-study.webp` |
| 74:920 项目署名与来源 | 74:921 · 74:922 · 74:923 | [74:922](https://www.behance.net/gallery/228306747/iGame-Origogaming-laptop)<br>[74:923](https://www.colorful.cn/home/new?id=0096c0cf-9662-4ca0-9292-d551b7298d96) |
| 74:924 收尾画面 | 74:925 | 74:925 `/projects/origo/silver-black-lineup.webp` |
| 74:926 公共页脚 | 73:1 | CaseSiteFooter |

## MOVA Fresh 20 / Desktop · 74:974

`/project/mova-fresh-20/` · 1440 × 5154.7

| Pixso 章节 | 子图层 | 媒体与来源 |
| --- | --- | --- |
| 74:975 首图 | 74:976 | 74:976 `/projects/mova-display/neo-handle-angle.webp` |
| 74:977 项目介绍 | 74:978 · 74:979 · 74:980 · 74:981 |  |
| 74:982 从握柄上读到刷牙覆盖 | 74:983 · 74:984 · 74:985 | 74:983 `/projects/mova-display/neo-full.webp` |
| 74:986 刷头、正面按键与柄底细节 / 手持 NEO 的比例 | 74:987 · 74:988 | 74:987 `/projects/mova-display/neo-construction.webp`<br>74:988 `/projects/mova-05-neo-handheld.png` |
| 74:989 同一系列，另一种反馈方式 | 74:990 · 74:991 · 74:992 | 74:990 `/projects/mova-display/vision-plaque-detector.webp` |
| 74:993 日常更换刷头 / 原始刷头配色渲染 | 74:994 · 74:995 | 74:994 `/projects/mova-display/head-change.webp`<br>74:995 `/projects/mova-display/brush-head-study.webp` |
| 74:996 项目署名与来源 | 74:997 · 74:998 · 74:999 · 74:1000 | [74:998](https://www.behance.net/gallery/233382627/MOVA-Fresh-20-NEO-Electric-Toothbrush)<br>[74:999](https://www.behance.net/gallery/232499573/MOVA-Fresh-20-Vision-AI-Electric-Toothbrush)<br>[74:1000](https://au.mova.tech/products/fresh-20-neo) |
| 74:1001 收尾画面 | 74:1002 | 74:1002 `/projects/mova-09-travel-kit.png` |
| 74:1003 公共页脚 | 73:1 | CaseSiteFooter |

## HyperPet / Desktop · 74:1051

`/project/hyperpet/` · 1440 × 4265.8

| Pixso 章节 | 子图层 | 媒体与来源 |
| --- | --- | --- |
| 74:1052 首图 | 74:1053 | 74:1053 `/projects/hyperpet/hero-wide.webp` |
| 74:1054 项目介绍 | 74:1055 · 74:1056 · 74:1057 |  |
| 74:1058 把入口带到视线里 | 74:1059 · 74:1060 · 74:1061 · 74:1062 | 74:1059 `/projects/hyperpet/hyperpet-04.webp`<br>74:1060 `/projects/hyperpet/hyperpet-02.webp` |
| 74:1063 内盆可以单独取出 | 74:1064 · 74:1065 · 74:1066 · 74:1067 | 74:1064 `/projects/hyperpet/hyperpet-05.webp`<br>74:1065 `/projects/hyperpet/hyperpet-06.webp` |
| 74:1068 项目署名与来源 | 74:1069 · 74:1070 · 74:1071 | [74:1070](https://www.zcool.com.cn/work/ZNzIxNjY0OTY=.html)<br>[74:1071](https://www.behance.net/gallery/228766415/HyperPet-Cat-Litter-Box) |
| 74:1072 收尾画面 | 74:1073 | 74:1073 `/projects/hyperpet/hyperpet-09.webp` |
| 74:1074 公共页脚 | 73:1 | CaseSiteFooter |

## Carebene Air Rover / Desktop · 74:1122

`/project/carebene/` · 1440 × 4452.8

| Pixso 章节 | 子图层 | 媒体与来源 |
| --- | --- | --- |
| 74:1123 首图 | 74:1124 | 74:1124 `/projects/carebene/hero.webp` |
| 74:1125 项目介绍 | 74:1126 · 74:1127 · 74:1128 |  |
| 74:1129 先推敲车架与座面 | 74:1130 · 74:1131 · 74:1132 | 74:1130 `/projects/carebene/selected-concept.webp` |
| 74:1133 车架和握把方案草图 / 折叠外形推演草图 | 74:1134 · 74:1135 | 74:1134 `/projects/carebene/sketch-frame-variants.webp`<br>74:1135 `/projects/carebene/sketch-folded-studies.webp` |
| 74:1136 展开、收拢、锁住 | 74:1137 · 74:1138 · 74:1139 · 74:1140 · 74:1141 | 74:1137 `/projects/carebene/fold-sequence-opening.webp`<br>74:1138 `/projects/carebene/fold-sequence-closing.webp`<br>74:1139 `/projects/carebene/fold-sequence-closed.webp` |
| 74:1142 把渲染里的比例放回实际使用 | 74:1143 · 74:1144 · 74:1145 · 74:1146 · 74:1147 | 74:1143 `/projects/carebene/prototype-frame-open.webp`<br>74:1144 `/projects/carebene/photo-seated.webp`<br>74:1145 `/projects/carebene/photo-trunk.webp` |
| 74:1148 项目署名与来源 | 74:1149 · 74:1150 · 74:1151 | [74:1150](https://carebene.com/products/air-rover-1-step-fold-ultra-compact-rollator)<br>[74:1151](https://www.core77.com/posts/139170/A-Folding-Rollator-That-Actually-Looks-Designed) |
| 74:1152 收尾画面 | 74:1153 | 74:1153 `/projects/carebene/scene-home.webp` |
| 74:1154 公共页脚 | 73:1 | CaseSiteFooter |

## iGame M16 Origo / Mobile · 74:1202

`/project/origo/` · 390 × 3420.4

| Pixso 章节 | 子图层 | 媒体与来源 |
| --- | --- | --- |
| 74:1203 首图 | 74:1204 | 74:1204 `/projects/origo/hero-banner.webp` |
| 74:1205 项目介绍 | 74:1206 · 74:1207 · 74:1208 · 74:1209 |  |
| 74:1210 Origo 产品影片 | 74:1211 · 74:1212 | 74:1211 `/projects/origo/film-poster.webp` / `/projects/origo/colorful-laptop-video-h264.mp4` |
| 74:1214 合上以后也能辨认 | 74:1215 · 74:1216 · 74:1217 | 74:1215 `/projects/origo/lid-orbit.webp` |
| 74:1218 早期二维提案中的上盖、显示面与键盘 | 74:1219 | 74:1219 `/projects/origo/early-orbit-study.webp` |
| 74:1220 把复杂的细节留在后缘 | 74:1221 · 74:1222 · 74:1223 · 74:1224 | 74:1221 `/projects/origo/rear-architecture.webp`<br>74:1222 `/projects/origo/light-bar-film-still.webp` |
| 74:1225 转轴及侧边倒角特写 / 键盘灯光方案 | 74:1226 · 74:1227 | 74:1226 `/projects/origo/hinge-detail.webp`<br>74:1227 `/projects/origo/keyboard-backlight-study.webp` |
| 74:1228 项目署名与来源 | 74:1229 · 74:1230 · 74:1231 | [74:1230](https://www.behance.net/gallery/228306747/iGame-Origogaming-laptop)<br>[74:1231](https://www.colorful.cn/home/new?id=0096c0cf-9662-4ca0-9292-d551b7298d96) |
| 74:1232 收尾画面 | 74:1233 | 74:1233 `/projects/origo/silver-black-lineup.webp` |
| 74:1234 公共页脚 | 73:7 | CaseSiteFooter |

## MOVA Fresh 20 / Mobile · 74:1283

`/project/mova-fresh-20/` · 390 × 2980.8

| Pixso 章节 | 子图层 | 媒体与来源 |
| --- | --- | --- |
| 74:1284 首图 | 74:1285 | 74:1285 `/projects/mova-display/neo-handle-angle.webp` |
| 74:1286 项目介绍 | 74:1287 · 74:1288 · 74:1289 · 74:1290 |  |
| 74:1291 从握柄上读到刷牙覆盖 | 74:1292 · 74:1293 · 74:1294 | 74:1292 `/projects/mova-display/neo-full.webp` |
| 74:1295 刷头、正面按键与柄底细节 / 手持 NEO 的比例 | 74:1296 · 74:1297 | 74:1296 `/projects/mova-display/neo-construction.webp`<br>74:1297 `/projects/mova-05-neo-handheld.png` |
| 74:1298 同一系列，另一种反馈方式 | 74:1299 · 74:1300 · 74:1301 | 74:1299 `/projects/mova-display/vision-plaque-detector.webp` |
| 74:1302 日常更换刷头 / 原始刷头配色渲染 | 74:1303 · 74:1304 | 74:1303 `/projects/mova-display/head-change.webp`<br>74:1304 `/projects/mova-display/brush-head-study.webp` |
| 74:1305 项目署名与来源 | 74:1306 · 74:1307 · 74:1308 · 74:1309 | [74:1307](https://www.behance.net/gallery/233382627/MOVA-Fresh-20-NEO-Electric-Toothbrush)<br>[74:1308](https://www.behance.net/gallery/232499573/MOVA-Fresh-20-Vision-AI-Electric-Toothbrush)<br>[74:1309](https://au.mova.tech/products/fresh-20-neo) |
| 74:1310 收尾画面 | 74:1311 | 74:1311 `/projects/mova-09-travel-kit.png` |
| 74:1312 公共页脚 | 73:7 | CaseSiteFooter |

## HyperPet / Mobile · 74:1361

`/project/hyperpet/` · 390 × 2701

| Pixso 章节 | 子图层 | 媒体与来源 |
| --- | --- | --- |
| 74:1362 首图 | 74:1363 | 74:1363 `/projects/hyperpet/hero-wide.webp` |
| 74:1364 项目介绍 | 74:1365 · 74:1366 · 74:1367 |  |
| 74:1368 把入口带到视线里 | 74:1369 · 74:1370 · 74:1371 · 74:1372 | 74:1369 `/projects/hyperpet/hyperpet-04.webp`<br>74:1370 `/projects/hyperpet/hyperpet-02.webp` |
| 74:1373 内盆可以单独取出 | 74:1374 · 74:1375 · 74:1376 · 74:1377 | 74:1374 `/projects/hyperpet/hyperpet-05.webp`<br>74:1375 `/projects/hyperpet/hyperpet-06.webp` |
| 74:1378 项目署名与来源 | 74:1379 · 74:1380 · 74:1381 | [74:1380](https://www.zcool.com.cn/work/ZNzIxNjY0OTY=.html)<br>[74:1381](https://www.behance.net/gallery/228766415/HyperPet-Cat-Litter-Box) |
| 74:1382 收尾画面 | 74:1383 | 74:1383 `/projects/hyperpet/hyperpet-09.webp` |
| 74:1384 公共页脚 | 73:7 | CaseSiteFooter |

## Carebene Air Rover / Mobile · 74:1433

`/project/carebene/` · 390 × 3742

| Pixso 章节 | 子图层 | 媒体与来源 |
| --- | --- | --- |
| 74:1434 首图 | 74:1435 | 74:1435 `/projects/carebene/hero.webp` |
| 74:1436 项目介绍 | 74:1437 · 74:1438 · 74:1439 |  |
| 74:1440 先推敲车架与座面 | 74:1441 · 74:1442 · 74:1443 | 74:1441 `/projects/carebene/selected-concept.webp` |
| 74:1444 车架和握把方案草图 / 折叠外形推演草图 | 74:1445 · 74:1446 | 74:1445 `/projects/carebene/sketch-frame-variants.webp`<br>74:1446 `/projects/carebene/sketch-folded-studies.webp` |
| 74:1447 展开、收拢、锁住 | 74:1448 · 74:1449 · 74:1450 · 74:1451 · 74:1452 | 74:1448 `/projects/carebene/fold-sequence-opening.webp`<br>74:1449 `/projects/carebene/fold-sequence-closing.webp`<br>74:1450 `/projects/carebene/fold-sequence-closed.webp` |
| 74:1453 把渲染里的比例放回实际使用 | 74:1454 · 74:1455 · 74:1456 · 74:1457 · 74:1458 | 74:1454 `/projects/carebene/prototype-frame-open.webp`<br>74:1455 `/projects/carebene/photo-seated.webp`<br>74:1456 `/projects/carebene/photo-trunk.webp` |
| 74:1459 项目署名与来源 | 74:1460 · 74:1461 · 74:1462 | [74:1461](https://carebene.com/products/air-rover-1-step-fold-ultra-compact-rollator)<br>[74:1462](https://www.core77.com/posts/139170/A-Folding-Rollator-That-Actually-Looks-Designed) |
| 74:1463 收尾画面 | 74:1464 | 74:1464 `/projects/carebene/scene-home.webp` |
| 74:1465 公共页脚 | 73:7 | CaseSiteFooter |


