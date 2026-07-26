# Visual Direction

## Thesis

一条由玩家姓名签署、持续向远方生长的合成地平线。

## Original Baseline

固定上游 revision `8d840044b3e14ffb65b39f56527b86b320b7e392` 的 demo 1：白色天空和雾、粉紫地形调色板、Perlin 高度、动态道路中心与宽度、`Upgrade / Version 5.5` 字形入场。`?baseline=1` 只展示该基线。

## Product Composition

玩家用户名位于上方安全区并沿用原作逐字入场。三枚空心圆信标沿一条宽松 S 形路线落在画面外缘，避开远景消失点。底部说明与重置保持在安全区内。

## System

- 色彩：由原作 `pallete5.png` 驱动；HUD 使用白、`#95DC77`、`#F3EB8A`、`#F9B97F`。
- 字体：系统 grotesk 与 CJK fallback，不请求外部字体。
- 形状：信标统一使用圆环、十字刻度与纯 CSS 线段；无 emoji。
- 控件：触控目标最小 44×44px，画布 `touch-action:none`。
- 动效：地形完全来自原 shader；信标锁定 180ms，文字逐字 40ms 延迟。

## Personalization

默认用户名顺序为 `?user_name=` → Aigram 当前玩家 `data.name` → 平台外品牌名 `AlterU`。`data.user_name` 仅兼容旧数据。长用户名最多显示 2 行并按长度缩放；基线始终保留 `Upgrade / Version 5.5`。

## Anti-patterns

不加入倒计时、赛车 HUD、通用粒子、玻璃卡片、固定插画、照片或近似 Canvas 山脉；不把 demo 2/3 混成主题轮播。

## Acceptance

两档手机尺寸都必须看到原版移动地形和天空；拖动实时改变道路；三枚信标按序锁定；长用户名不遮挡消失点；完成与重置可达；基线无产品 HUD。

## Startup Continuity

首字节后以内联深青背景、程序山形和项目标题承接平台点击。原黑色定时 overlay 改为第一帧握手：地形、天空和调色板确实绘制后才与启动桥同步淡出，避免固定 1.4 秒结束时底层仍为空。
