// Geometry, styles and crop assets from the two approved VISOO Pixso artboards.
// Array order follows reading order. z preserves any overlaps authored in Pixso.
type Bounds = readonly [x: number, y: number, width: number, height: number];
type Copy = { zh: string; en: string };
type TextRun = Copy & { size: number; weight: number; color: string };
type Positioned = { at: Bounds; z: number };

export type ArtboardLayer = Positioned & (
  | { kind: 'image'; asset: string; alt: Copy }
  | { kind: 'fill'; color: string }
  | { kind: 'text'; leading: number; enWidth?: number; center?: boolean; title?: boolean; footer?: boolean; runs: TextRun[] }
  | { kind: 'film'; asset: string }
);
export type Artboard = { width: number; height: number; layers: ArtboardLayer[] };

export const desktopBoard: Artboard = { width: 1440, height: 12406, layers: [
  {"at":[-2,-50,1445,726],"z":1,"kind":"image","asset":"layer-3-174.webp","alt":{"zh":"VISOO 眼镜正视图","en":"VISOO eyewear, front view"}},
  {"at":[340,734,89,28],"z":4,"kind":"text","leading":28,"title":true,"runs":[{"zh":"VISOO","en":"VISOO","size":25,"weight":900,"color":"#000000"}]},
  {"at":[720,737,381,122],"z":5,"kind":"text","leading":20,"runs":[{"zh":"打破智能眼镜的形态与续航限制","en":"Break free of the limits of all-in-one smart glasses","size":16,"weight":500,"color":"#191b1a"},{"zh":"\n\n","en":"\n\n","size":20,"weight":400,"color":"#646866"},{"zh":"VISOO 采用分体式空间视频相机设计，将影像模块与眼镜解耦，在缓解续航限制的同时，为眼镜的形态与风格提供更多设计可能。\n通过磁吸结构，相机可在眼镜佩戴与电池盒手持两种模式间灵活切换，满足不同场景下的拍摄需求。","en":"VISOO separates the spatial video camera from the glasses. This eases battery-life constraints and opens up more possibilities for eyewear design.\nThe magnetic mount lets the camera switch between eyewear and handheld use with the battery case.","size":10,"weight":400,"color":"#646866"}]},
  {"at":[340,962,441,61],"z":13,"kind":"text","leading":30,"runs":[{"zh":"客户","en":"Client","size":12,"weight":500,"color":"#000000"},{"zh":"\n","en":"\n","size":20,"weight":400,"color":"#000000"},{"zh":"概念设计","en":"Concept","size":10,"weight":400,"color":"#646866"}]},
  {"at":[589,962,441,61],"z":15,"kind":"text","leading":30,"runs":[{"zh":"年份","en":"Year","size":12,"weight":500,"color":"#000000"},{"zh":"\n","en":"\n","size":20,"weight":400,"color":"#000000"},{"zh":"2024","en":"2024","size":10,"weight":400,"color":"#646866"}]},
  {"at":[808,962,441,57],"z":16,"kind":"text","leading":30,"runs":[{"zh":"设计师","en":"Designers","size":12,"weight":500,"color":"#000000"},{"zh":"\n","en":"\n","size":20,"weight":400,"color":"#000000"}]},
  {"at":[1057,962,44,30],"z":17,"kind":"text","leading":30,"enWidth":125,"runs":[{"zh":"贡献","en":"Contribution","size":12,"weight":500,"color":"#000000"}]},
  {"at":[808,967,44,63],"z":18,"kind":"text","leading":15,"enWidth":125,"runs":[{"zh":"\n","en":"\n","size":20,"weight":400,"color":"#646866"},{"zh":"\n潘柏元\n袁永聪","en":"\nBoyuan Pan\nYongcong Yuan","size":10,"weight":400,"color":"#646866"}]},
  {"at":[1057,967,44,78],"z":19,"kind":"text","leading":15,"enWidth":125,"runs":[{"zh":"\n","en":"\n","size":20,"weight":400,"color":"#646866"},{"zh":"\n概念开发\n工业设计\n用户体验","en":"\nConcept development\nIndustrial design\nUser experience","size":10,"weight":400,"color":"#646866"}]},
  {"at":[660,1063,90,33],"z":20,"kind":"text","leading":15,"runs":[{"zh":"\n","en":"\n","size":20,"weight":400,"color":"#646866"},{"zh":"于所思完成的设计。","en":"Designed at SUOSI.","size":10,"weight":400,"color":"#646866"}]},
  {"at":[340,1118,760,760],"z":28,"kind":"image","asset":"layer-3-222.webp","alt":{"zh":"模特头部佩戴 VISOO 眼镜","en":"VISOO on a mannequin head"}},
  {"at":[340,1977,365,329],"z":22,"kind":"image","asset":"layer-3-198.webp","alt":{"zh":"佩戴式相机结构参考","en":"Wearable camera construction reference"}},
  {"at":[705,1977,389,329],"z":23,"kind":"image","asset":"layer-3-199.webp","alt":{"zh":"镜架集成式相机参考","en":"Integrated camera eyewear reference"}},
  {"at":[340,2293,526,114],"z":6,"kind":"text","leading":15,"runs":[{"zh":"\n\n","en":"\n\n","size":20,"weight":400,"color":"#646866"},{"zh":"一体化设计的局限。\n现有智能眼镜将影像技术集成于镜架之中，却也在续航、款式选择和日常佩戴方面带来了限制","en":"The limits of an integrated design.\nA camera built into the frame limits battery life, eyewear choices and everyday wear.","size":10,"weight":400,"color":"#646866"}]},
  {"at":[340,2465,365,445],"z":24,"kind":"image","asset":"layer-3-27.webp","alt":{"zh":"人物佩戴 VISOO 眼镜","en":"Person wearing VISOO glasses"}},
  {"at":[790,2670,234,114],"z":7,"kind":"text","leading":15,"runs":[{"zh":"\n让眼镜依然是眼镜。\n","en":"\nLet glasses stay glasses.","size":10,"weight":400,"color":"#000000"},{"zh":"\n如果眼镜能够保留原本的日常属性，而影像记录功能只在需要时出现呢？","en":"\n\nWhat if eyewear could stay ordinary, with recording available only when needed?","size":10,"weight":400,"color":"#646866"}]},
  {"at":[-2,3047,1442,816],"z":26,"kind":"image","asset":"layer-3-215.webp","alt":{"zh":"两枚摄像模块与充电盒","en":"Two cameras alongside the charging case"}},
  {"at":[195,3988,318,484],"z":25,"kind":"image","asset":"layer-3-214.webp","alt":{"zh":"分体式耳机与充电盒参考","en":"Earbuds and charging case reference"}},
  {"at":[522,3988,722,484],"z":27,"kind":"image","asset":"layer-3-216.webp","alt":{"zh":"VISOO 的双摄像模块","en":"The two VISOO camera modules"}},
  {"at":[195,4472,510,114],"z":8,"kind":"text","leading":15,"runs":[{"zh":"\n按需记录，自由佩戴。\n受到 AirPods 使用方式的启发，VISOO 将摄像模块与眼镜分离，让用户能够按需安装、拆卸和独立充电。","en":"\nRecord when you want. Wear what you like.\nInspired by AirPods, VISOO separates the cameras from the frame so they can be attached, removed and charged independently.","size":10,"weight":400,"color":"#646866"}]},
  {"at":[638,4711,214,28],"z":12,"kind":"text","leading":15,"runs":[{"zh":"两个摄像模块通过磁吸连接于镜框两侧","en":"Two cameras attach magnetically","size":10,"weight":400,"color":"#646866"}]},
  {"at":[340,4743,760,760],"z":21,"kind":"film","asset":"layer-3-192.webp"},
  {"at":[720,5752,522,522],"z":32,"kind":"image","asset":"layer-3-224.webp","alt":{"zh":"透明镜腿和镜框连接特写","en":"Clear temple and frame joint close-up"}},
  {"at":[195,5752,510,522],"z":34,"kind":"image","asset":"layer-3-226.webp","alt":{"zh":"镜架斜视渲染","en":"Three-quarter view of the frame"}},
  {"at":[195,6293,845,114],"z":33,"kind":"text","leading":15,"runs":[{"zh":"我希望它有一点未来感,但不那么有攻击性。我尝试了几种镜框轮廓,也考虑了它们戴在人脸上的效果。最后我选了更柔和的线条和透明镜腿,因为我希望它看起来更轻盈,也更有趣。","en":"I wanted it to feel a little futuristic and still approachable. After trying several frame shapes and seeing them on faces, I chose softer lines and translucent temples to make it feel lighter and more playful.","size":10,"weight":400,"color":"#646866"}]},
  {"at":[543,6546,349,349],"z":29,"kind":"image","asset":"layer-3-229.webp","alt":{"zh":"三脚架拍摄形态","en":"Tripod configuration"}},
  {"at":[194,6546,338,349],"z":30,"kind":"image","asset":"layer-3-232.webp","alt":{"zh":"充电盒与模块","en":"Charging case and camera modules"}},
  {"at":[903,6546,338,349],"z":31,"kind":"image","asset":"layer-3-233.webp","alt":{"zh":"手持拍摄形态","en":"Handheld configuration"}},
  {"at":[195,6917,845,114],"z":9,"kind":"text","leading":15,"runs":[{"zh":"我希望 VISOO 能够适应更多日常拍摄场景，因此在佩戴式记录之外，进一步探索了手持与固定拍摄的可能性","en":"I wanted VISOO to work in more everyday situations, so I explored handheld and stationary use alongside wearable recording.","size":10,"weight":400,"color":"#646866"}]},
  {"at":[197,7070,73,30],"z":14,"kind":"text","leading":30,"runs":[{"zh":"渲染图展示","en":"Product renders","size":12,"weight":500,"color":"#000000"}]},
  {"at":[196,7104,1048,1048],"z":35,"kind":"image","asset":"layer-3-235.webp","alt":{"zh":"镜腿与摄像模块的磁吸连接","en":"Magnetic joint between camera and temple"}},
  {"at":[633,9521,407,28],"z":38,"kind":"text","leading":15,"runs":[{"zh":"我尝试了不同镜框轮廓与比例","en":"I explored different frame shapes and proportions","size":12,"weight":400,"color":"#646866"}]},
  {"at":[215,9535,1016,816],"z":39,"kind":"image","asset":"layer-3-64.webp","alt":{"zh":"VISOO 镜架与模块设计草图","en":"VISOO frame and module sketches"}},
  {"at":[196,10590,1045,784],"z":36,"kind":"image","asset":"layer-3-237.webp","alt":{"zh":"VISOO 完整系统","en":"Complete VISOO system"}},
  {"at":[197,11393,407,28],"z":10,"kind":"text","leading":15,"runs":[{"zh":"以更灵活的方式记录日常生活","en":"A more flexible way to record everyday life","size":12,"weight":400,"color":"#191b1a"}]},
  {"at":[-5,11712,1445,790],"z":37,"kind":"fill","color":"#ededed"},
  {"at":[127,11712,1157,649],"z":40,"kind":"image","asset":"layer-3-251.webp","alt":{"zh":"VISOO 眼镜俯视图","en":"VISOO eyewear, overhead view"}},
  {"at":[516,11938,407,28],"z":11,"kind":"text","leading":15,"runs":[{"zh":"以更灵活的方式记录日常生活","en":"A more flexible way to record everyday life","size":30,"weight":400,"color":"#191b1a"}]},
  {"at":[527,12186,365,158],"z":41,"kind":"text","leading":15,"runs":[{"zh":"VISOO 始于一个很简单的念头：如果记录日常生活可以变得更自然、更轻松一点呢？在这个过程中，我尝试了不同的可能性，也不断重新审视自己的设计决定，慢慢找到了一个自己喜欢的方向。虽然还有很多值得继续探索和完善的地方，但我很享受把一个最初的想法逐渐变成具体设计的过程。\n有意思的是后面，我们公司恰好迎来了光帆耳机的项目。虽然是两种不同的产品，但在某些设计思考上却有着微妙的联系。从一次自由的概念探索，到后来有机会参与（打个酱油）一个真正走向市场的可穿戴产品，这种巧合也让我觉得挺有意思的。","en":"VISOO began with a simple question. What if recording everyday life felt more natural and effortless? Exploring different approaches made me revisit my decisions and find a direction I liked. There is still more to explore, and I enjoyed watching a small idea become a design.\n\nSoon after, we took on the Halo earbuds project at work. The products are different, but some of the design questions overlap. It was a neat coincidence to move from a free concept study to contributing to a wearable that would actually go to market.","size":9,"weight":400,"color":"#6b6b6b"}]},
  {"at":[662,12383,87,15],"z":42,"kind":"text","leading":15,"footer":true,"runs":[{"zh":"2026 YUSON. 个人展示","en":"2026 YUSON. Portfolio","size":8,"weight":400,"color":"#646866"}]},
] };

export const mobileBoard: Artboard = { width: 390, height: 5882, layers: [
  {"at":[-42,-22,487,487],"z":3,"kind":"image","asset":"layer-3-260.webp","alt":{"zh":"模特头部佩戴 VISOO 眼镜","en":"VISOO on a mannequin head"}},
  {"at":[49,531,57,28],"z":2,"kind":"text","leading":28,"title":true,"runs":[{"zh":"VISOO","en":"VISOO","size":16,"weight":900,"color":"#000000"}]},
  {"at":[49,592,290,147],"z":1,"kind":"text","leading":21,"runs":[{"zh":"\nVISOO 采用分体式空间视频相机设计，将影像模块与眼镜解耦，在缓解续航限制的同时，为眼镜的形态与风格提供更多设计可能。\n\n通过磁吸结构，相机可在眼镜佩戴与电池盒手持两种模式间灵活切换，满足不同场景下的拍摄需求。","en":"\nVISOO separates the spatial video camera from the glasses to ease battery-life constraints and give eyewear more design freedom.\n\nA magnetic mount lets the camera switch between eyewear and handheld use with the battery case.","size":11,"weight":400,"color":"#646866"}]},
  {"at":[49,787,441,61],"z":9,"kind":"text","leading":30,"runs":[{"zh":"客户","en":"Client","size":12,"weight":500,"color":"#000000"},{"zh":"\n","en":"\n","size":20,"weight":400,"color":"#000000"},{"zh":"概念设计","en":"Concept","size":10,"weight":400,"color":"#646866"}]},
  {"at":[302,787,441,57],"z":12,"kind":"text","leading":30,"runs":[{"zh":"设计师","en":"Designers","size":12,"weight":500,"color":"#000000"},{"zh":"\n","en":"\n","size":20,"weight":400,"color":"#000000"}]},
  {"at":[312,793,44,44],"z":11,"kind":"text","leading":11,"enWidth":78,"runs":[{"zh":"\n\n潘柏元\n袁永聪","en":"\n\nBoyuan Pan\nYongcong Yuan","size":9,"weight":400,"color":"#646866"}]},
  {"at":[312,857,44,30],"z":13,"kind":"text","leading":30,"enWidth":75,"runs":[{"zh":"贡献","en":"Contribution","size":12,"weight":500,"color":"#000000"}]},
  {"at":[48,861,441,67],"z":10,"kind":"text","leading":22,"runs":[{"zh":"年份\n","en":"Year","size":12,"weight":500,"color":"#000000"},{"zh":"\n","en":"\n\n","size":20,"weight":400,"color":"#000000"},{"zh":"2024","en":"2024","size":10,"weight":400,"color":"#646866"}]},
  {"at":[302,867,44,55],"z":14,"kind":"text","leading":11,"enWidth":88,"runs":[{"zh":"\n\n概念开发\n工业设计\n用户体验","en":"\n\nConcept dev.\nIndustrial design\nUser experience","size":9,"weight":400,"color":"#646866"}]},
  {"at":[48,982,141,126],"z":7,"kind":"image","asset":"layer-3-273.webp","alt":{"zh":"佩戴式相机结构参考","en":"Wearable camera construction reference"}},
  {"at":[189,982,150,126],"z":8,"kind":"image","asset":"layer-3-274.webp","alt":{"zh":"镜架集成式相机参考","en":"Integrated camera eyewear reference"}},
  {"at":[-73,1089,526,114],"z":6,"kind":"text","leading":15,"center":true,"runs":[{"zh":"\n\n一体化设计的局限。\n现有智能眼镜将影像技术集成于镜架之中，却也在续航、款式选择和日常佩戴方面带来了限制","en":"\n\nThe limits of an integrated design.\nA camera built into the frame limits battery life, style choices and everyday wear.","size":6,"weight":400,"color":"#646866"}]},
  {"at":[48,1216,291,355],"z":15,"kind":"image","asset":"layer-3-290.webp","alt":{"zh":"人物佩戴 VISOO 眼镜","en":"Person wearing VISOO glasses"}},
  {"at":[73,1578,234,114],"z":16,"kind":"text","leading":15,"center":true,"runs":[{"zh":"\n让眼镜依然是眼镜。\n","en":"\nLet glasses stay glasses.","size":10,"weight":400,"color":"#000000"},{"zh":"\n如果眼镜能够保留原本的日常属性，而影像记录功能只在需要时出现呢？","en":"\n\nWhat if recording was only there when needed?","size":10,"weight":400,"color":"#646866"}]},
  {"at":[-120,1715,598,339],"z":17,"kind":"image","asset":"layer-3-293.webp","alt":{"zh":"两枚摄像模块与充电盒","en":"Two cameras alongside the charging case"}},
  {"at":[48,2077,291,114],"z":20,"kind":"text","leading":15,"runs":[{"zh":"\n让眼镜依然是眼镜。\n","en":"\nLet glasses stay glasses.","size":10,"weight":400,"color":"#000000"},{"zh":"\n如果眼镜能够保留原本的日常属性，而影像记录功能只在需要时出现呢？","en":"\n\nWhat if eyewear could stay ordinary, with recording available only when needed?","size":10,"weight":400,"color":"#646866"}]},
  {"at":[48,2162,126,190],"z":18,"kind":"image","asset":"layer-3-294.webp","alt":{"zh":"分体式耳机与充电盒参考","en":"Earbuds and charging case reference"}},
  {"at":[48,2359,291,195],"z":19,"kind":"image","asset":"layer-3-295.webp","alt":{"zh":"VISOO 的双摄像模块","en":"The two VISOO camera modules"}},
  {"at":[106,2662,214,28],"z":23,"kind":"text","leading":15,"runs":[{"zh":"两个摄像模块通过磁吸连接于镜框两侧","en":"Two cameras attach magnetically","size":10,"weight":400,"color":"#646866"}]},
  {"at":[48,2682,291,291],"z":21,"kind":"film","asset":"layer-3-298.webp"},
  {"at":[48,3068,291,298],"z":24,"kind":"image","asset":"layer-3-306.webp","alt":{"zh":"镜架斜视渲染","en":"Three-quarter view of the frame"}},
  {"at":[48,3389,291,291],"z":25,"kind":"image","asset":"layer-3-304.webp","alt":{"zh":"透明镜腿和镜框连接特写","en":"Clear temple and frame joint close-up"}},
  {"at":[48,3699,291,114],"z":26,"kind":"text","leading":15,"center":true,"runs":[{"zh":"我希望它有一点未来感,但不那么有攻击性。我尝试了几种镜框轮廓,也考虑了它们戴在人脸上的效果。最后我选了更柔和的线条和透明镜腿,因为我希望它看起来更轻盈,也更有趣。","en":"I tried several frame shapes and considered how they looked on a face. Softer lines and translucent temples give the design a light, slightly futuristic feel.","size":9,"weight":400,"color":"#646866"}]},
  {"at":[130,3868,143,143],"z":27,"kind":"image","asset":"layer-3-309.webp","alt":{"zh":"三脚架拍摄形态","en":"Tripod configuration"}},
  {"at":[-13,3868,139,143],"z":28,"kind":"image","asset":"layer-3-310.webp","alt":{"zh":"充电盒与模块","en":"Charging case and camera modules"}},
  {"at":[277,3868,139,143],"z":29,"kind":"image","asset":"layer-3-311.webp","alt":{"zh":"手持拍摄形态","en":"Handheld configuration"}},
  {"at":[48,4034,291,114],"z":30,"kind":"text","leading":15,"center":true,"runs":[{"zh":"我希望 VISOO 能够适应更多日常拍摄场景，因此在佩戴式记录之外，进一步探索了手持与固定拍摄的可能性","en":"I explored handheld and stationary use so VISOO could work in more everyday situations.","size":10,"weight":400,"color":"#646866"}]},
  {"at":[48,4198,73,30],"z":35,"kind":"text","leading":30,"runs":[{"zh":"渲染图展示","en":"Product renders","size":12,"weight":500,"color":"#000000"}]},
  {"at":[48,4231,291,291],"z":31,"kind":"image","asset":"layer-3-313.webp","alt":{"zh":"镜腿与摄像模块的磁吸连接","en":"Magnetic joint between camera and temple"}},
  {"at":[48,4544,291,292],"z":34,"kind":"image","asset":"layer-3-316.webp","alt":{"zh":"浅色模特头部佩戴 VISOO","en":"VISOO on a light mannequin head"}},
  {"at":[53,4907,282,228],"z":33,"kind":"image","asset":"layer-3-315.webp","alt":{"zh":"VISOO 镜架与模块设计草图","en":"VISOO frame and module sketches"}},
  {"at":[48,5201,290,218],"z":32,"kind":"image","asset":"layer-3-314.webp","alt":{"zh":"VISOO 完整系统","en":"Complete VISOO system"}},
  {"at":[48,5426,407,28],"z":40,"kind":"text","leading":15,"runs":[{"zh":"以更灵活的方式记录日常生活","en":"A more flexible way to record everyday life","size":12,"weight":400,"color":"#191b1a"}]},
  {"at":[49,5496,290,158],"z":38,"kind":"text","leading":15,"runs":[{"zh":"VISOO 始于一个很简单的念头：如果记录日常生活可以变得更自然、更轻松一点呢？在这个过程中，我尝试了不同的可能性，也不断重新审视自己的设计决定，慢慢找到了一个自己喜欢的方向。虽然还有很多值得继续探索和完善的地方，但我很享受把一个最初的想法逐渐变成具体设计的过程。\n有意思的是后面，我们公司恰好迎来了光帆耳机的项目。虽然是两种不同的产品，但在某些设计思考上却有着微妙的联系。从一次自由的概念探索，到后来有机会参与（打个酱油）一个真正走向市场的可穿戴产品，这种巧合也让我觉得挺有意思的。","en":"VISOO began with a simple question. What if recording daily life felt more natural? Trying different approaches helped me revisit my decisions and turn a small idea into a design.\n\nSoon after, we took on the Halo earbuds project at work. Some of the design questions carried over, and I got to contribute to a wearable that would go to market.","size":9,"weight":400,"color":"#6b6b6b"}]},
  {"at":[0,5671,390,213],"z":36,"kind":"fill","color":"#ededed"},
  {"at":[36,5671,312,175],"z":37,"kind":"image","asset":"layer-3-318.webp","alt":{"zh":"VISOO 眼镜俯视图","en":"VISOO eyewear, overhead view"}},
  {"at":[149,5859,87,15],"z":39,"kind":"text","leading":15,"footer":true,"runs":[{"zh":"2026 YUSON. 个人展示","en":"2026 YUSON. Portfolio","size":8,"weight":400,"color":"#646866"}]},
] };
